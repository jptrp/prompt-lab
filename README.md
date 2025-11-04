# 🧪 Prompt Lab (Next.js + OpenAI)

Practice prompt engineering with a clean UI and history.

## Quickstart
```bash
cp .env.local.example .env.local   # add your OPENAI_API_KEY
npm install
npm run dev
```

Visit http://localhost:3000 and open **Practice**.

## Tech
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- OpenAI SDK

## Notes
- Sessions are stored locally in your browser (`localStorage`).
- Change the default model via `.env.local` (`OPENAI_MODEL`) or in the Practice page model input.
