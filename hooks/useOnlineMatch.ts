import { useCallback, useEffect, useRef, useState } from "react";
import type { DataConnection, Peer as PeerType } from "peerjs";
import { Action, PromotionType } from "@/utils/actions";
import type { PlayerColor } from "@/types";

export type NetMessage =
  | Action
  | { t: "ready" } // tamu -> tuan rumah: koneksi tamu sudah siap menerima pesan
  | { t: "hello"; guestColor: PlayerColor } // tuan rumah -> tamu, sebagai balasan "ready": warna untuk tamu
  | { t: "promo"; type: PromotionType }
  | { t: "resign" }
  | { t: "req"; kind: RequestKind } // ajakan yang perlu persetujuan lawan
  | { t: "answer"; kind: RequestKind; ok: boolean };

export type RequestKind = "draw" | "restart" | "undo";

export type OnlineStatus = "idle" | "waiting" | "connecting" | "connected" | "error";

const PREFIX = "chess-rpg-skill-";
const makeCode = () =>
  Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

// Online lewat WebRTC peer-to-peer. Server PeerJS publik (gratis) hanya dipakai untuk saling menemukan.
export const useOnlineMatch = (
  onMessage: (msg: NetMessage) => void,
  onConnected: (isHost: boolean, send: (msg: NetMessage) => void) => void,
) => {
  const [status, setStatus] = useState<OnlineStatus>("idle");
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const peerRef = useRef<PeerType | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const handlers = useRef({ onMessage, onConnected });
  useEffect(() => {
    handlers.current = { onMessage, onConnected };
  });

  const leave = useCallback(() => {
    peerRef.current?.destroy();
    peerRef.current = connRef.current = null;
    setStatus("idle");
    setCode(null);
  }, []);

  useEffect(() => leave, [leave]);

  const fail = (msg: string) => {
    setError(msg);
    setStatus("error");
  };

  const wire = (conn: DataConnection, isHost: boolean) => {
    connRef.current = conn;
    conn.on("open", () => {
      setStatus("connected");
      setError(null);
      handlers.current.onConnected(isHost, (msg) => conn.send(msg));
    });
    conn.on("data", (data) => handlers.current.onMessage(data as NetMessage));
    conn.on("close", () => fail("Lawan terputus."));
  };

  const start = async (joinCode?: string) => {
    leave();
    setError(null);
    setStatus(joinCode ? "connecting" : "waiting");
    const { default: Peer } = await import("peerjs");
    const myCode = joinCode ? undefined : makeCode();
    const peer = myCode ? new Peer(PREFIX + myCode) : new Peer();
    peerRef.current = peer;
    peer.on("error", (e) =>
      fail(e.type === "peer-unavailable" ? "Room tidak ditemukan." : "Koneksi gagal. Coba lagi."),
    );
    peer.on("open", () => {
      if (myCode) setCode(myCode);
      else wire(peer.connect(PREFIX + joinCode!.toUpperCase(), { reliable: true }), false);
    });
    peer.on("connection", (conn) => {
      if (connRef.current) return conn.close(); // room sudah penuh
      wire(conn, true);
    });
  };

  const send = useCallback((msg: NetMessage) => {
    connRef.current?.send(msg);
  }, []);

  return { status, code, error, host: () => start(), join: (c: string) => start(c.trim()), leave, send };
};
