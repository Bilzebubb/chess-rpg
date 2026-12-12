import { SKILLS } from "@/lib/constants";
import { PIECE_NAME_ID } from "@/utils/actions";
import type { PieceType } from "@/types";

/** Panduan singkat aturan Chess RPG, dibungkus <details> agar bisa dibuka-tutup. */
export const HowToPlay = () => (
  <details className="bg-teak border-2 border-teak-3 open:border-bronze">
    <summary className="min-h-11 px-4 flex items-center cursor-pointer font-bold text-ivory">Cara main</summary>
    <div className="px-4 pb-4 text-sm text-ivory-2 space-y-3">
      <ul className="list-disc pl-5 space-y-1">
        <li>Semua aturan catur berlaku: skak, skakmat, rokade, en passant, promosi.</li>
        <li>Tiap pemain mulai dengan 3 energi, dapat +1 di awal gilirannya, maksimal 10.</li>
        <li>Dalam satu giliran kamu menjalankan satu langkah <strong className="text-ivory">atau</strong> satu skill.</li>
        <li>Pilih bidakmu, lalu tekan tombol skill di panel. Setelah dipakai, skill bidak itu menunggu cooldown.</li>
        <li>Skill penghancur hanya bisa mengenai bidak kecil (pion, kuda, gajah). Raja tidak bisa dihancurkan skill.</li>
        <li>Bidak kebal tidak bisa dimakan atau dijadikan sasaran skill. Kebalnya hilang begitu bidak itu bergerak.</li>
        <li>Skill yang membuat rajamu sendiri terkena skak tidak boleh dipakai.</li>
        <li>
          Seri jika: tidak ada langkah sah (stalemate), bidak tidak cukup untuk skakmat, posisi yang sama terulang 3 kali, 50
          langkah tanpa makan atau gerak pion, atau disepakati.
        </li>
        <li>Waktu habis berarti kalah, kecuali lawan tidak punya bidak yang cukup untuk skakmat (seri).</li>
      </ul>
      <table className="w-full text-left">
        <caption className="sr-only">Daftar skill</caption>
        <thead className="text-ivory">
          <tr>
            <th className="py-1 pr-2">Bidak</th>
            <th className="py-1 pr-2">Skill</th>
            <th className="py-1 pr-2 tabular-nums">Energi / Cooldown</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(SKILLS) as PieceType[]).map((t) => (
            <tr key={t} className="border-t border-teak-3 align-top">
              <td className="py-1.5 pr-2 text-ivory">{PIECE_NAME_ID[t]}</td>
              <td className="py-1.5 pr-2">
                <span className="font-semibold text-prada">{SKILLS[t].name}</span>
                <span className="block">{SKILLS[t].description}</span>
              </td>
              <td className="py-1.5 pr-2 tabular-nums whitespace-nowrap">
                {SKILLS[t].cost} / {SKILLS[t].cooldown}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);
