# CharacterChat — Talk to Fiction

Chat with any character from movies, books, TV shows, anime, video games, and more. Powered by Claude AI.

## Features

- 🎭 **Any Character** — type any character from any universe
- ⚡ **Quick Presets** — one-click famous characters (Sherlock, Daenerys, Walter White, etc.)
- 💬 **Full Conversations** — multi-turn chat that remembers context
- 🎨 **Cinematic UI** — immersive dark, film-noir aesthetic

## Deploy to Vercel

1. Push to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Add environment variable: `ANTHROPIC_API_KEY`
4. Deploy!

## Local Development (GitHub Codespaces or local)

```bash
cd character-chat
echo "ANTHROPIC_API_KEY=sk-ant-your-key-here" > .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)
