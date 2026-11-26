# LeakGuard 🛡️

> AI agent that hunts hidden fees, dead subscriptions, silent price hikes, and duplicate services in your bank statement — then writes the cancellation/dispute letter for you.

**Hackathon project · FinTech + AI Agent track**

---

## Features

- 📂 **CSV upload** — works with exports from any bank (Chase, BofA, HDFC, Mint, YNAB, etc.)
- 🤖 **AI Agent pipeline** — Gemini 1.5 Flash analyses transactions in a structured 4-step pipeline
- 💸 **Leak detection** — recurring charges, price hikes (+%), duplicates, zombie subs, dark patterns
- 📋 **Dispute letter generator** — one-click formal cancellation/refund letter with your transaction data
- 🔒 **Privacy-first** — your bank data is processed server-side only during the API call, never stored
- ⚡ **Demo mode** — try instantly with a realistic sample statement (no API key needed for demo)

## Quick Start

```bash
npm install
echo "GEMINI_API_KEY=your_key_here" > .env.local
npm run dev
```

Open http://localhost:3000

Get a free Gemini API key at https://aistudio.google.com/app/apikey

## Stack

- Frontend: Next.js 15 App Router + TypeScript
- Styling: Tailwind CSS (custom financial terminal design system)
- AI Agent: Gemini 1.5 Flash via @google/generative-ai
- CSV Parsing: PapaParse
- Deployment: Vercel

## Deploy

```bash
npx vercel --prod
```

Add GEMINI_API_KEY as an environment variable in Vercel dashboard.

## License

MIT
