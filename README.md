# VocalsGone

Production-quality MVP for AI vocal removal and real-time mixing — similar to [VocalRemover.org](https://vocalremover.org).

Upload audio or video, separate vocals and instrumentals with **Demucs**, then mix levels in the browser with the **Web Audio API** and export a custom WAV via **FFmpeg**.

## Project structure

```
VocalsGone/
├── frontend/          # React + Vite + TailwindCSS
├── backend/           # Express + TypeScript + Demucs + FFmpeg
├── docker-compose.yml
└── README.md
```

## Features

- Drag-and-drop upload (audio & video)
- FFmpeg audio extraction from video
- Demucs 4-stem separation (vocals + instrumental mix)
- Job status polling every 3 seconds
- Real-time mixer: separate gain for vocals and music
- Waveform visualization (WaveSurfer.js)
- Export custom mix with user volume levels

## Prerequisites (local development)

| Tool | Purpose |
|------|---------|
| Node.js 20+ | Frontend & backend |
| FFmpeg | Video → audio, stem mixing, export |
| Python 3.9+ | Demucs |
| Demucs | AI stem separation |

### Install Demucs

```bash
pip install demucs
```

Verify:

```bash
demucs --help
ffmpeg -version
```

On Windows, ensure `demucs` and `ffmpeg` are on your `PATH`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `MAX_FILE_SIZE_MB` | `100` | Upload limit |
| `UPLOAD_DIR` | `uploads` | Incoming files |
| `OUTPUT_DIR` | `outputs` | Separated stems & exports |
| `TEMP_DIR` | `temp` | Processing scratch space |
| `DEMUCS_MODEL` | `htdemucs` | Demucs model name |
| `PUBLIC_BASE_URL` | *(empty)* | Optional absolute URL prefix for media links. Leave empty to use relative `/media/...` paths (recommended with Vite/nginx proxy). |

Copy the example file:

```bash
cp backend/.env.example backend/.env
```

### Frontend (`frontend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | *(empty)* | API base URL. Empty uses same-origin `/api` (Vite dev proxy or nginx). |

```bash
cp frontend/.env.example frontend/.env
```

## Running locally

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Server: `http://localhost:3001`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` (proxies `/api` and `/media` to the backend)

## API

### `POST /api/upload`

`multipart/form-data` with field `file`.

**Response**

```json
{ "jobId": "uuid" }
```

### `GET /api/jobs/:jobId`

**Processing**

```json
{ "status": "processing" }
```

**Completed**

```json
{
  "status": "completed",
  "vocalsUrl": "/media/{jobId}/vocals.wav",
  "instrumentalUrl": "/media/{jobId}/instrumental.wav"
}
```

**Failed**

```json
{ "status": "failed", "error": "..." }
```

### `POST /api/export`

```json
{
  "jobId": "uuid",
  "vocalsVolume": 0.4,
  "musicVolume": 1.0
}
```

Volumes are `0.0`–`2.0` (frontend sends slider values ÷ 100).

**Response**

```json
{ "downloadUrl": "/media/{jobId}/exports/{id}.wav" }
```

### `GET /media/*`

Static files from `outputs/`.

## Docker

Build and run both services:

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |

The backend image installs Python, FFmpeg, and Demucs (CPU PyTorch). First build may take several minutes.

Volumes persist `uploads`, `outputs`, and `temp`.

## Deployment guide

1. **Backend** — Deploy the Node container (or VM) with FFmpeg, Python, and Demucs. Mount persistent volumes for `uploads`, `outputs`, and `temp`. Set `PUBLIC_BASE_URL` to your public API origin if the frontend is on another domain.

2. **Frontend** — Build with `VITE_API_BASE_URL` pointing to your API, or serve behind nginx and proxy `/api` and `/media` to the backend (see `frontend/nginx.conf`).

3. **Scaling** — Demucs is CPU/GPU intensive; run workers with a queue (Redis/Bull) for production. This MVP processes jobs in-process asynchronously.

4. **HTTPS** — Terminate TLS at your load balancer or reverse proxy.

5. **Limits** — Tune `MAX_FILE_SIZE_MB` and add rate limiting for public deployments.

## Tech stack

**Frontend:** React, TypeScript, Vite, TailwindCSS, React Query, Axios, WaveSurfer.js, Web Audio API

**Backend:** Node.js, Express, TypeScript, Multer, FFmpeg, child_process, Demucs

## License

MIT — use and modify freely for your projects.
