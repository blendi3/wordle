# Wordle

A private, no-pressure Wordle: unlimited words, three difficulty levels, and skipping never hurts your stats.

- `npm install`: first time, and whenever packages change
- `npm run dev`: play on this computer
- `npm run phone`: try it on your phone (same Wi-Fi, open the "Network" link)
- `npx vercel --prod`: put the latest version online

Once online, open the link on your phone and add it to your home screen. It works offline after that.

The words it can pick are in `src/data/answers.ts`, the difficulty rules in `src/lib/difficulty.ts`, and the meanings in `src/data/meanings.json`.
