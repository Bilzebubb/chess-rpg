import type { PieceType, PlayerColor } from "@/types";

// Set bidak SVG buatan sendiri (viewBox 45x45), dua tinta: gading & eboni.
// Sama di semua OS, tidak bergantung font simbol sistem.
const BASE = "M9 39h27v-3.5c0-1.2-1-2-2.2-2H11.2c-1.2 0-2.2.8-2.2 2z";

const SHAPES: Record<PieceType, string[]> = {
  pawn: [BASE, "M14 33.5c.5-4 3.4-6.6 5.4-7.6-1.8-1.3-2.9-3.2-2.9-5.3 0-3.6 2.9-6.4 6-6.4s6 2.8 6 6.4c0 2.1-1.1 4-2.9 5.3 2 1 4.9 3.6 5.4 7.6z"],
  rook: [
    BASE,
    "M12.5 33.5l1.5-4h17l1.5 4z",
    "M15 29.5l1.2-12h12.6l1.2 12z",
    "M13 17.5V10h4v3h3v-3h5v3h3v-3h4v7.5z",
  ],
  bishop: [
    BASE,
    "M13 33.5c1-3 3.5-4.5 6-5h7c2.5.5 5 2 6 5z",
    "M22.5 28.5c-4.6 0-7.5-3.4-7.5-7.6 0-4.4 4-8.4 7.5-11 3.5 2.6 7.5 6.6 7.5 11 0 4.2-2.9 7.6-7.5 7.6z",
    "M22.5 9.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z",
  ],
  knight: [
    BASE,
    "M13 33.5c.2-5.8 3.6-8.6 6.4-11.6-2.4.4-4.6 1.6-6.4 3.4-1.3-1-2-2.6-1.4-4.4 1.8-4.6 5.6-9 9.2-11.4l.6-3.5 2.4 2.6c6.8 1.4 10.7 7.6 10.7 15.4v9.5z",
  ],
  queen: [
    BASE,
    "M12 33.5l-2.5-17 6.5 6.5 2.2-10.5 4.3 9.5 4.3-9.5 2.2 10.5 6.5-6.5-2.5 17z",
    "M9.5 16.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.2 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM26.8 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM35.5 16.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  ],
  king: [
    BASE,
    "M12 33.5c-1.2-3.4-3-7-3-10.4C9 19.6 11.6 17 15 17c3.2 0 5.6 2.2 7.5 5.4C24.4 19.2 26.8 17 30 17c3.4 0 6 2.6 6 6.1 0 3.4-1.8 7-3 10.4z",
    "M21 17.5V12h-3V9h3V5.5h3V9h3v3h-3v5.5z",
  ],
};

// Detail dalam: pembeda bentuk yang tetap terbaca di ukuran kecil
const DETAIL: Partial<Record<PieceType, string>> = {
  rook: "M15.8 21.5h13.4",
  bishop: "M20 19.5l5-4.5",
  knight: "M26 15.2a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z",
  queen: "M13 29.5h19",
  king: "M13 29.5h19",
};

export const PieceIcon = ({
  type,
  color,
  className = "",
  size,
}: {
  type: PieceType;
  color: PlayerColor;
  className?: string;
  size?: number; // ukuran tetap dalam px (dipakai gambar Open Graph, yang tidak membaca className)
}) => {
  const fill = color === "white" ? "#FFF8EA" : "#1A0F0A";
  const ink = color === "white" ? "#2B1810" : "#E6C58E";
  return (
    <svg viewBox="0 0 45 45" width={size} height={size} className={className} aria-hidden focusable="false">
      <g fill={fill} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
        {SHAPES[type].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {DETAIL[type] && (
        <path d={DETAIL[type]} fill={type === "knight" ? ink : "none"} stroke={ink} strokeWidth={1.5} strokeLinecap="round" />
      )}
    </svg>
  );
};
