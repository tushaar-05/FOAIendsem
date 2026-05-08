# Orbital Intel Dashboard

A Neo-Minimal real-time ISS and World News API command dashboard built with React, Vite, Leaflet, Recharts, Framer Motion, and Vercel serverless functions.

## Features

- ISS location refresh every 15 seconds
- Haversine speed calculation from previous and current ISS coordinates
- Last 15 ISS positions rendered as a glowing Leaflet trajectory
- Reverse-geocoded nearest place label
- People in space roster
- World News API search, categories, source sorting, retry states, and 15-minute localStorage cache
- Floating dashboard-scoped AI chatbot using Hugging Face Mistral on Vercel
- Last 30 chat messages and last 30 speed samples persisted locally
- Light and dark mode with localStorage persistence
- Responsive glassmorphism UI with charts and skeleton loading states

## Local Development

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

For local World News API fallback, create `.env.local`:

```bash
VITE_WORLD_NEWS_API_KEY=your_worldnewsapi_key_here
VITE_AI_TOKEN=your_huggingface_token_here
```

The Vite dev server does not run Vercel serverless functions by itself. For full `/api/news` and `/api/chat` behavior locally, run with Vercel CLI or deploy to Vercel.

## Vercel Environment Variables

Set these in Vercel project settings:

```bash
WORLD_NEWS_API_KEY=your_worldnewsapi_key_here
HF_TOKEN=your_huggingface_token_here
```

`VITE_WORLD_NEWS_API_KEY` and `VITE_AI_TOKEN` are included in `.env.example` for local browser fallback, but `WORLD_NEWS_API_KEY` and `HF_TOKEN` are preferred for secure serverless deployment.

## Quality Checks

```bash
npm run lint
npm run build
```
