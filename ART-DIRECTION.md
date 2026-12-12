# Sutaji — satu lintasan sinyal

Revisi desktop setelah evaluasi preview port 8424. Checkpoint sebelum perubahan ada di `checkpoints/before-cinematic-rebuild.zip`.

## Evaluasi versi sebelumnya

Model ruangan dan cara membongkarnya masih terlalu mirip dengan baseline. Journey dan studi kasus datang sebagai blok visual terpisah. Panggung 3D kembali belakangan, sehingga perubahan warna membantu keterbacaan tetapi kamera tidak menghubungkan keseluruhan pengalaman. Revisi ini mempertahankan cerita Sutaji dan bukti proyek. Home memakai instalasi hardware baru, dengan konduktor yang bisa diikuti dari perangkat ke server.

## Keputusan visual dan motion

| Referensi | Observasi | Adaptasi di Sutaji |
|---|---|---|
| Meter | Perangkat terbaca ketika posisi port, sekrup, dan rel konsisten. Perubahan skala membuka bagian dalam lalu rak. | Sasis bevel, material logam, konektor dan pin, silkscreen PCB, komponen relay, serta rak dengan bay yang menempati rel sendiri. Kamera bergerak dari sasis utuh ke chip lalu ke jaringan. |
| Quai homepage | Pindah skala berlangsung dalam dunia yang sama. Judul mengosongkan panggung sebelum gerak besar, sementara bentuk dan cahaya memandu arah kamera. | Canvas menetap. Kamera menyusuri satu kabel, beralih dari makro ke lorong, melalui rak ke telemetry lalu naik ke overview. Selang tanpa judul memakai jalur yang masih tampak. Atmosfer, cahaya, dan FOV ikut berubah pada timeline yang sama. |
| Merodev | Objek merupakan tujuan interaksi dan pengguna kembali dengan orientasi yang sama. | Pilih perangkat 3D atau tautan bab untuk membuka bukti proyek. Dialog menutup ke posisi dan framing yang sama. Rel bawah menampilkan bab dan perubahan progress. |
| Sutaji original | Atelier dan tema sensor sampai server membedakan portofolio. | Atelier kini berupa instalasi editorial hardware. Tetap memakai proyek, bukti, data personal, dan halaman About yang sudah ada. GLB Blender lama dipertahankan di arsip dan About. |

Palet malam nila, aluminium dingin, ungu PCB, dan aksen biru es memberi perbedaan antara permukaan, volume, serta sinyal. Space Grotesk mengatur judul dan isi. IBM Plex Mono dipakai untuk fase yang berurutan dan penandaan perangkat. Sasis memakai roughness dan metalness berbeda, tekstur garis halus, reflection probe, contact shadows, bayangan PCF, fog, partikel, serta bloom lembut di atas material emisif.

## Peta kontinuitas

| Dari → ke | Pegangan visual | Perubahan |
|---|---|---|
| Atelier → Sinyal | Papan pengendali yang sudah ada di meja | Kamera mendekat dan menunduk. Tutup terangkat sambil komponen tetap terpasang. Judul awal keluar sebelum makro stabil. |
| Sinyal → Jaringan | Kabel berinti cahaya yang keluar dari sasis | Bidang pandang melebar dan sudut turun. Kamera melewati kabel di lantai, lalu membingkai rel dan port. |
| Jaringan → Telemetri | Kabel keluar dari sisi rak dan rak lanjutan mulai terlihat dari kejauhan | Sasis masuk rel, rack ditinggalkan di belakang, jalur naik ke monitor. Cahaya beralih ke layar heartbeat. |
| Telemetri → Engineering Journey | Monitor dan kabel tetap berada di instalasi | Kamera naik untuk membaca sistem dalam skala lebih luas. Kartu bukti muncul di atas panggung. |
| Engineering Journey → Tentang | Kabel dan koil terbaca di latar kartu | Kamera turun ke stasiun akhir, kartu dilepas, dan cahaya masih menyambung dari stasiun awal. |

Satu nilai waktu scroll menggerakkan posisi kamera, target, FOV, transform hardware, atmosfer, pencahayaan, judul, dan rel bab. Posisi kamera dan target memakai kurva Hermite dengan turunan kontinu pada titik kontrol. Scroll balik mengevaluasi fungsi yang sama. Partikel dan pulsa tetap bergerak pelan ketika pengguna berhenti. Mode reduced motion menggunakan framing yang menetap per bab.

Aset hardware dibuat dari geometri prosedural di source. Ilustrasi studi kasus berasal dari aset yang sudah ada pada portofolio. Diagram simulasi menjelaskan perilaku secara ilustratif. 

## Revisi 11 chapter — dari meja kerja ke belakang panggung

Alur Home: Personal Introduction → About Me → Education → Technical Skills → IoT Engineering (WeldGuard) → Network Engineering (IT Infrastructure Lab) → Network Monitoring (NetPulse) → Certifications & Credentials → Organizational & Event Experiences → Engineering Journey → Contact & Cinematic Closing.

Scene pendidikan dan profil mendekatkan pandangan ke meja tanpa melepas pusat perhatian dari Atelier. Technical Skills memuat kelompok keahlian yang dapat dipilih dan tautan ke contoh proyek. Bab sertifikasi mencantumkan kredensial dari data profil yang sudah ada dan menghadap jalur menuju patch bay. Jaringan pencahayaan dari ruang event menandai tujuan kamera dari kejauhan.

### Satu venue, tujuh konfigurasi

| Event | Yang berubah di venue |
|---|---|
| ICD November 2026 | Featured. Meja FOH, objek simbolisasi, dan susunan piksel LED dari studi Pixel Pathways. Galeri memuat concept board dan pratinjau closing. |
| GMSC Desember 2026 | Framing rendah melalui barikade, penanda rute audiens, rig speaker, dan meter audio ilustratif. |
| ICD Mei–Juni 2026 | Empat kepingan puzzle bergerak ke susunan simbolisasi di atas panggung. |
| Vocational Career Day SV UGM | Perspektif tinggi memperlihatkan booth berpasangan, lorong expo, dan workstation. |
| ICD Creative 2025 | Bingkai cahaya gantung membentuk instalasi yang bisa dilihat hingga ke dalam. |
| Tech Enthusiast Day | Kamera meninjau loading bay, rak road case, penanda lantai, dan troli. |
| UGMFC 2025 | Podium, jalur prosesi, lampu hangat, dan layout GOR sebagai gambar kerja di galeri. |

Rangka venue, alas, jalur kabel, dan pemilih fisik tetap dapat dikenali. Perubahan preset memengaruhi kamera, set, peralatan, cahaya, dan motion. Ketika keluar, bobot pilihan meluruh ke framing dasar supaya shot Journey konsisten. Kamera melewati atas rig dan turun lagi setelah layar LED untuk membingkai kembali chip penutup.

Galeri membedakan gambar kerja, aset produksi, concept board, dan pratinjau motion. Environment adalah ilustrasi dan tidak diklaim sebagai rekaman event. Scroll menggerakkan sebelas bab, sementara memilih event tidak mengubah posisi scroll. Deep link serta Back/Forward mengarah ke anchor bab yang benar. Rencana dan catatan review tersimpan di docs/superpowers/plans.

## Home + About — material dan ritme

Home memperhalus respons material lewat grain lantai dan aluminium, melengkapi struktur di kejauhan dan detail tujuh event. Panggung seremonial, palet logistik, instalasi bingkai, booth, puzzle, LED wall, serta speaker konser mendapat tambahan geometri yang relevan. Kabel patch dan camera aim mengarahkan gerak dari sertifikasi menuju venue; kamera naik sebelum keluar menuju Journey dan chip penutup.

About sekarang adalah jurnal personal yang dibangun dalam pipeline Vite dan memakai tipografi, chrome, bahasa material serta transisi dokumen dari Home. Lima bab membawa kamera melalui buku catatan, maket kampus ilustratif, rak perangkat, arsip kredensial, dan meja produksi. Informasi studi, proyek, badge, dan pengalaman diambil dari modul profil serta dokumen event yang sudah diperiksa. Nama fragmen publik Pendidikan, Keahlian dan Kredensial dipertahankan. Scene mengikuti scroll; kontrol bab dan daftar konten tetap tersedia saat WebGL gagal.
