FROM node:22-bookworm-slim AS base

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN pip3 install --no-cache-dir --break-system-packages demucs torch torchaudio --index-url https://download.pytorch.org/whl/cpu

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

RUN mkdir -p uploads outputs temp

ENV PORT=3001
ENV HOST=0.0.0.0
ENV PUBLIC_BASE_URL=http://localhost:3001

EXPOSE 3001

CMD ["npm", "start"]
