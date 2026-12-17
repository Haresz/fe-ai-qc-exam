# ai-qc-exam frontend

Frontend React + TypeScript untuk ai-qc-exam (guru memeriksa ujian dengan bantuan AI).

## Setup

```bash
npm install
cp .env.example .env
```

Isi `.env`:

- `VITE_API_URL` — URL Go API (contoh `http://localhost:8080`)
- `VITE_SUPABASE_URL` — URL project Supabase
- `VITE_SUPABASE_ANON_KEY` — **Supabase Publishable key** (aman untuk browser; jangan pakai secret/service key)

## Jalankan

```bash
npm run dev
```

Alur utama: masuk (email/kata sandi Supabase) -> daftar ujian -> kunci jawaban -> pengaturan nilai -> lembar jawaban -> tinjau & simpan nilai akhir.

## Perintah cek

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run e2e        # butuh playwright + browser terpasang
```

## Kontrak API / tipe

```bash
npm run gen:api
```

Men-generate `src/types/api.generated.ts` dari `../backend/openapi.yaml`. Jangan ubah tipe API manual; regenerate dari kontrak.

## Catatan

- Frontend hanya memakai Supabase untuk auth (session/token). Semua data lewat Go API (`Authorization: Bearer <access_token>`).
- Kunci AI tidak pernah ada di frontend.
- Unggah foto: minta signed upload URL ke API, lalu `PUT` langsung ke Storage, lalu panggil endpoint proses.
- Tampilan pratinjau foto lembar/kunci jawaban disembunyikan sampai backend menyediakan signed-read URL (path disimpan).
