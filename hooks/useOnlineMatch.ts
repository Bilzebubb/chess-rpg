import { useCallback, useEffect, useRef, useState } from "react";
import type { DataConnection, Peer as PeerType } from "peerjs";
import { Action, PromotionType } from "@/utils/actions";
import type { PlayerColor } from "@/types";
import type { SyncState } from "./useChessEngine";

export type NetMessage =
  | (Action & { clock?: number }) // clock = sisa waktu pelangkah, menyamakan jam kedua perangkat
  | { t: "ready" } // tamu -> tuan rumah: koneksi tamu sudah siap menerima pesan (juga setelah sambung ulang)
  // tuan rumah -> tamu, balasan "ready": warna tamu, batas waktu, dan state laga jika ini sambung ulang
  | { t: "hello"; guestColor: PlayerColor; time: number | null; state?: SyncState }
  | { t: "promo"; type: PromotionType }
  | { t: "resign" }
  | { t: "req"; kind: RequestKind } // ajakan yang perlu persetujuan lawan
  | { t: "answer"; kind: RequestKind; ok: boolean }
  | { t: "flag" } // jam pengirim habis; hanya perangkat pemilik jam yang mengirimnya
  | { t: "ping" };

export type RequestKind = "draw" | "restart" | "undo";

export type OnlineError = "lost" | "notFound" | "failed"; // diterjemahkan di UI (onlineError)
export type OnlineStatus = "idle" | "waiting" | "connecting" | "connected" | "reconnecting" | "error";

const PREFIX = "chess-rpg-skill-";
const RETRY_MS = 3000; // jeda antar percobaan sambung ulang tamu
const MAX_RETRY = 20; // ±1 menit, lalu menyerah
const PING_MS = 4000;
const DEAD_MS = 12000; // tanpa pesan selama ini = koneksi dianggap putus (WebRTC kadang putus tanpa event close)
const makeCode = () =>
  Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

// Online lewat WebRTC peer-to-peer. Server PeerJS publik (gratis) hanya dipakai untuk saling menemukan.
// Jika koneksi putus di tengah laga, tuan rumah menunggu dan tamu mencoba menyambung lagi ke kode room yang sama.
export const useOnlineMatch = (
  onMessage: (msg: NetMessage) => void,
  onConnected: (isHost: boolean, send: (msg: NetMessage) => void) => void,
) => {
  const [status, setStatus] = useState<OnlineStatus>("idle");
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<OnlineError | null>(null);
  const peerRef = useRef<PeerType | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const joinRef = useRef<string | null>(null); // kode room yang pernah tersambung (tamu), untuk sambung ulang
  const guestRef = useRef<string | null>(null); // id peer tamu pertama: hanya dia yang boleh menyambung lagi
  const liveRef = useRef(false); // laga pernah tersambung: gangguan berikutnya ditangani sambung ulang, bukan gagal
  const retryRef = useRef(0);
  const retryTimer = useRef<number | undefined>(undefined);
  const pingTimer = useRef<number | undefined>(undefined);
  const handlers = useRef({ onMessage, onConnected });
  useEffect(() => {
    handlers.current = { onMessage, onConnected };
  });

  const leave = useCallback(() => {
    clearTimeout(retryTimer.current);
    clearInterval(pingTimer.current);
    peerRef.current?.destroy();
    peerRef.current = connRef.current = joinRef.current = null;
    liveRef.current = false;
    guestRef.current = null;
    setStatus("idle");
    setCode(null);
  }, []);

  useEffect(() => leave, [leave]);

  const fail = (msg: OnlineError) => {
    clearTimeout(retryTimer.current);
    clearInterval(pingTimer.current);
    setError(msg);
    setStatus("error");
  };

  const reconnect = () => {
    if (retryRef.current++ >= MAX_RETRY) return fail("lost");
    setStatus("reconnecting");
    retryTimer.current = window.setTimeout(() => {
      const peer = peerRef.current;
      if (!peer || !joinRef.current) return;
      if (peer.disconnected) {
        try {
          peer.reconnect();
        } catch {
          /* masih menyambung ke server perantara */
        }
      }
      const conn = peer.connect(PREFIX + joinRef.current, { reliable: true });
      wire(conn, false);
      retryTimer.current = window.setTimeout(() => !conn.open && lost(conn, false), RETRY_MS * 2);
    }, RETRY_MS);
  };

  const lost = (conn: DataConnection, isHost: boolean) => {
    if (connRef.current !== conn) return; // koneksi lama yang sudah diganti
    connRef.current = null;
    clearInterval(pingTimer.current);
    conn.close();
    if (isHost) setStatus("reconnecting"); // tunggu tamu menyambung lagi
    else if (joinRef.current) reconnect();
    else fail("failed");
  };

  const wire = (conn: DataConnection, isHost: boolean) => {
    connRef.current = conn;
    let lastSeen = 0;
    conn.on("open", () => {
      if (connRef.current !== conn) return conn.close(); // sudah diganti percobaan lain
      liveRef.current = true;
      if (isHost) guestRef.current ??= conn.peer;
      lastSeen = Date.now();
      retryRef.current = 0;
      if (!isHost) joinRef.current = conn.peer.slice(PREFIX.length);
      setStatus("connected");
      setError(null);
      clearInterval(pingTimer.current);
      pingTimer.current = window.setInterval(() => {
        if (Date.now() - lastSeen > DEAD_MS) lost(conn, isHost);
        else conn.send({ t: "ping" });
      }, PING_MS);
      handlers.current.onConnected(isHost, (msg) => conn.send(msg));
    });
    conn.on("data", (data) => {
      lastSeen = Date.now();
      if ((data as NetMessage).t !== "ping") handlers.current.onMessage(data as NetMessage);
    });
    conn.on("close", () => lost(conn, isHost));
    conn.on("error", () => lost(conn, isHost));
  };

  const start = async (joinCode?: string) => {
    leave();
    setError(null);
    setStatus(joinCode ? "connecting" : "waiting");
    const { default: Peer } = await import("peerjs");
    const myCode = joinCode ? undefined : makeCode();
    const peer = myCode ? new Peer(PREFIX + myCode) : new Peer();
    peerRef.current = peer;
    peer.on("error", (e) => {
      if (!liveRef.current) return fail(e.type === "peer-unavailable" ? "notFound" : "failed");
      // Di tengah laga: room yang belum terjangkau berarti tamu mencoba lagi; gangguan lain ditangani "disconnected"
      const c = connRef.current;
      if (joinRef.current && c && !c.open) lost(c, false);
    });
    // Putus dari server perantara (mis. HP tidur): sambung lagi agar tamu tetap bisa menemukan room
    peer.on("disconnected", () => {
      window.setTimeout(() => {
        if (!peer.destroyed && peer.disconnected) {
          try {
            peer.reconnect();
          } catch {
            /* coba lagi pada event berikutnya */
          }
        }
      }, 2000);
    });
    peer.on("open", () => {
      if (myCode) setCode(myCode);
      else if (!connRef.current) wire(peer.connect(PREFIX + joinCode!.toUpperCase(), { reliable: true }), false);
    });
    peer.on("connection", (conn) => {
      // Room penuh, atau peer lain mencoba mengambil kursi tamu yang sedang terputus
      if (connRef.current?.open || (guestRef.current && conn.peer !== guestRef.current)) return conn.close();
      wire(conn, true);
    });
  };

  const send = useCallback((msg: NetMessage) => {
    if (connRef.current?.open) connRef.current.send(msg);
  }, []);

  return { status, code, error, host: () => start(), join: (c: string) => start(c.trim()), leave, send };
};
