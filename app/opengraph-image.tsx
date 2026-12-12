import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PieceIcon } from "@/components/PieceIcon";

// Gambar pratinjau saat link dibagikan (WhatsApp, Telegram, dll.), dibuat sekali saat build
export const alt = "Catur Pusaka (Chess RPG): catur dengan skill untuk tiap bidak";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [marcellus, figtree] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Marcellus-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Figtree-SemiBold.ttf")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1e110b", padding: 36 }}>
        {/* Bingkai ukir: garis emas ganda (dua div; renderer OG tidak mendukung inset box-shadow) */}
        <div style={{ flex: 1, display: "flex", border: "5px solid #c99a2e", background: "#2b1810", padding: 8 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#3a2418",
            border: "2px solid #9c6b30",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <PieceIcon type="king" color="white" size={120} />
            <PieceIcon type="king" color="black" size={120} />
          </div>
          <div style={{ fontFamily: "Marcellus", fontSize: 128, color: "#f1e6cf", marginTop: 8 }}>Catur Pusaka</div>
          <div style={{ fontFamily: "Figtree", fontSize: 38, color: "#d8c7a8", marginTop: 4 }}>
            Chess RPG · catur penuh, ditambah satu skill untuk tiap bidak.
          </div>
          {/* Deretan pencon bonang: tanda energi di dalam game */}
          <div style={{ display: "flex", gap: 14, marginTop: 40 }}>
            {Array.from({ length: 10 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  background: i < 6 ? "#c99a2e" : "#4a3022",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ width: 14, height: 14, borderRadius: 999, background: i < 6 ? "#fbe7b0" : "#5a3a28" }} />
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Marcellus", data: marcellus, style: "normal", weight: 400 },
        { name: "Figtree", data: figtree, style: "normal", weight: 600 },
      ],
    },
  );
}
