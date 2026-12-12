# Portofolio Fadli Sutaji Muidita

Portofolio desktop interaktif untuk proyek IoT, jaringan, dan infrastruktur. Source Home ada di `react-source/` dan source About di `react-source/about/`. Keduanya dibangun oleh satu build Vite.

Bangun Home dan About dengan:

```powershell
Set-Location react-source
node build.mjs
```

Jalankan preview dari root workspace:

```powershell
python -m http.server 8424 --bind 127.0.0.1
```

Buka http://127.0.0.1:8424/. Lihat ART-DIRECTION.md untuk alur visual dan evidence/cinematic untuk bukti QA.

