# Ollama Chat UI

Antarmuka chat React untuk model lokal melalui Ollama. UI dan API dijalankan dengan Docker Compose; chat disimpan di penyimpanan browser.

## Jalankan

Persyaratan: Docker Compose v2. Dari folder proyek:

```powershell
docker compose up --build -d
```

Buka [http://localhost:3000](http://localhost:3000). Ollama tersedia di port `11434`.

Saat container Ollama mulai, ia menunggu server siap lalu memastikan model berikut tersedia:

- `qwen3:1.7b` (model awal)
- `deepseek-r1:1.5b`
- `gemma3:1b`
- `llama3.2:1b`
- `smollm2:1.7b`

Proses pull pertama dapat memerlukan waktu dan ruang disk sesuai ukuran model. Pull hanya mengunduh model ke penyimpanan; Ollama memuat model ke memori saat model dipilih dan digunakan. Maksimal satu model dimuat sekaligus sesuai konfigurasi `OLLAMA_MAX_LOADED_MODELS`.

Data, model, riwayat internal Ollama, dan kunci lokal berada di `ollama_data/`, dipetakan ke `/root/.ollama`, dan dikecualikan dari Git.

## Model lain

Model yang tersedia di Ollama akan muncul otomatis di pemilih model UI. Untuk menambahkan model di luar daftar startup:

```powershell
docker compose exec ollama ollama pull <nama-model>
```

Contoh:

```powershell
docker compose exec ollama ollama pull qwen3:4b
```

Lihat katalog model di [ollama.com/library](https://ollama.com/library). Model tambahan disimpan di `ollama_data/` dan tetap persisten setelah container dibuat ulang.

## Pengembangan UI

```powershell
cd web
npm ci
npm run dev
```

Vite meneruskan `/ollama/*` ke `http://localhost:11434`. Untuk cek produksi dan aturan lint:

```powershell
npm run build
npm run lint
```

## Nginx dan streaming

Image UI menggunakan `web/nginx.conf`. Nginx meneruskan `/ollama/*` ke service `ollama:11434`, menonaktifkan buffering request/response, dan memberi timeout panjang supaya respons streaming tidak terputus.

## Pengaturan GPU

Compose meminta perangkat GPU NVIDIA. Jika Docker host tidak memiliki NVIDIA Container Toolkit/GPU NVIDIA, hapus bagian `deploy.resources.reservations.devices` dari service `ollama` sebelum menjalankan stack.
