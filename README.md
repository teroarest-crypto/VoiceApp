# Business Voice AI

A mobile app (Expo / React Native) for placing AI-powered voice calls to businesses — either reading a **scripted** message or having the AI handle the conversation **autonomously**. Built on LiveKit for real-time audio, with a Node token server and a Python voice agent.

## Structure

```
BusinessVoiceApp/
├── App.tsx                    # Navigation root
├── src/
│   ├── utils/registerGlobals.ts
│   └── screens/
│       ├── HomeScreen.tsx     # Pick mode, business name, script
│       └── CallScreen.tsx     # Live call UI (LiveKit room)
├── server/                    # Express token server
│   ├── index.ts
│   └── package.json
├── agent.py                   # Python LiveKit voice agent (STT/LLM/TTS pipeline)
├── requirements.txt
└── package.json
```

## 1. Mobile app

```bash
npm install
npx expo prebuild   # needed since this uses native modules (LiveKit/WebRTC)
npx expo run:ios    # or: npx expo run:android
```

This app can't run in plain Expo Go because `@livekit/react-native` requires native modules — use a dev client or `expo run:ios` / `expo run:android`.

In `src/screens/CallScreen.tsx`, set:
- `API_BASE` → your deployed token server URL
- `LIVEKIT_URL` → your LiveKit Cloud/self-hosted `wss://` URL

## 2. Token server

```bash
cd server
npm install
LIVEKIT_API_KEY=xxx LIVEKIT_API_SECRET=yyy npm run dev
```

Runs on `:3000` by default, exposes `GET /api/token?room=<name>&identity=<id>`.

## 3. Voice agent (Python)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export LIVEKIT_URL=wss://YOUR_LIVEKIT_INSTANCE.livekit.cloud
export LIVEKIT_API_KEY=xxx
export LIVEKIT_API_SECRET=yyy
export DEEPGRAM_API_KEY=xxx
export OPENAI_API_KEY=xxx
export ELEVEN_API_KEY=xxx
python agent.py dev
```

The agent joins any room automatically and reads `mode` / `script` / `businessName` from room metadata to decide whether to deliver a fixed script or run a free-form conversation.

## Notes / next steps

- Replace the placeholder `YOUR_LIVEKIT_INSTANCE`, API keys, and `localhost:3000` with real values before shipping.
- The token server has no auth — add an API key or session check before exposing it publicly.
- Live transcripts in `CallScreen.tsx` are wired up but empty by default — pipe agent transcription events (via LiveKit data channels) into that state to populate them.
- Consider swapping ElevenLabs/OpenAI for cheaper providers if you're running high call volume.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Business Voice AI"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```
