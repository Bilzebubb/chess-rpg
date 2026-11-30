# Chess RPG

Catur penuh dengan aturan standar, ditambah satu skill untuk setiap jenis bidak. Skill dibayar dengan energi, jadi setiap giliran kamu memilih: langkah catur biasa, atau skill.

Main **berdua** di satu perangkat, **lawan Bot**, atau **online** dengan teman lewat kode room.

## Cara main

- Aturan catur lengkap berlaku: skak, skakmat, stalemate, rokade, en passant, promosi.
- Tiap pemain mulai dengan 3 energi dan mendapat +1 energi setiap giliran (maksimal 10). Energi tampil sebagai deretan pencon bonang.
- Memakai skill menghabiskan giliranmu dan memulai jeda (cooldown) pada bidak itu.
- Waktu 10 menit per pemain.

| Bidak | Skill | Energi | Jeda | Efek |
|---|---|---|---|---|
| Pion | Charge | 2 | 3 | Maju 2 kotak ke depan secara instan. |
| Kuda | Leap Strike | 4 | 5 | Menghancurkan 1 bidak kecil musuh di pola L tanpa berpindah. |
| Gajah | Holy Beam | 4 | 5 | Menembak diagonal maks. 3 kotak, menghancurkan bidak kecil musuh pertama. |
| Benteng | Fortress | 4 | 5 | Kebal 2 giliran lawan; hilang jika benteng bergerak. |
| Ratu | Royal Fury | 7 | 8 | Menghancurkan semua bidak kecil musuh di sekeliling ratu. |
| Raja | Blessing | 3 | 5 | 1 bidak teman (bukan raja) kebal 1 giliran lawan; hilang jika bidak itu bergerak. |

Aturan keseimbangan: skill penghancur hanya bisa mengenai **bidak kecil** (pion, kuda, gajah), bidak kebal tidak bisa jadi target, dan skill tidak boleh membiarkan raja sendiri dalam skak.

## Mode online

Online berjalan peer-to-peer (WebRTC) lewat server publik gratis [PeerJS](https://peerjs.com/), yang hanya dipakai untuk mempertemukan kedua pemain. Pembuat room memilih warnanya (Putih, Hitam, atau Acak), dan teman yang bergabung mendapat warna sebaliknya. Papan selalu ditampilkan dari sisimu: bidakmu di bawah. Seri, main lagi, dan undo harus disetujui lawan; menyerah cukup dikonfirmasi sendiri. Tombol Riwayat menampilkan posisi-posisi sebelumnya tanpa mengubah laga. Di sebagian jaringan (misalnya seluler atau kantor yang ketat) koneksi bisa gagal karena tidak ada server TURN.

## Pengembangan

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run build        # build produksi, sekaligus cek tipe
npx tsx scripts/selfcheck.ts   # cek aturan inti dan Bot
```

Dibuat dengan Next.js 16, React 19, TypeScript, dan Tailwind CSS v4. Hasil build sepenuhnya statis, jadi bisa di-hosting gratis, misalnya di Vercel. Di hosting selain Vercel, isi variabel `SITE_URL` (alamat situsmu) saat build agar gambar pratinjau link memakai alamat yang benar.

Dokumen proyek: [PRODUCT.md](PRODUCT.md) (tujuan dan batasan produk), [DESIGN.md](DESIGN.md) (sistem desain "Rancakan Gamelan"), [CLAUDE.md](CLAUDE.md) (panduan arsitektur).

## Kredit

- Font [Marcellus](https://fonts.google.com/specimen/Marcellus) dan [Figtree](https://fonts.google.com/specimen/Figtree), lisensi SIL Open Font License 1.1.
- Bidak catur digambar khusus untuk proyek ini (SVG).
