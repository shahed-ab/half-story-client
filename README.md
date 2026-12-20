# Half Story — Web

The frontend for **Half Story**, an anonymous 1-on-1 real-time chat app where strangers are paired instantly for ephemeral conversations. No sign-up, no usernames, and no stored message history.
<img width="1911" height="993" alt="Screenshot 2026-12-20 125709" src="https://github.com/user-attachments/assets/72a567ee-30b4-41c4-852a-0e31d0704da5" />
<img width="1755" height="976" alt="Screenshot 2026-12-20 125822" src="https://github.com/user-attachments/assets/d52e8371-1804-49c1-9712-8f8b49933b3b" />

## Highlights

- **Zero-friction flow:** Land, click **Start Chatting**, and immediately enter the matchmaking queue.
- **Complete real-time state machine:** Handles `waiting`, `chatting`, and `ended` states with clean teardown on `Cancel`, `Leave`, `Next stranger`, and unmount.
- **Live typing indicators:** Debounced `typing` events (`true` on input, `false` after 1.5s idle, empty input, send, `next`, `leave`, or `partner_left`).
- **Responsive, design-faithful UI:** Warm editorial palette (cream canvas, deep indigo, coral accents), `Lora` display serif paired with `Geist`, mobile-safe `h-dvh` chat layout, and a centered desktop chat column (`max-w-[740px]`).
- **Thin socket abstraction:** `lib/socket.ts` isolates `socket.io-client` behind a minimal `AppSocket` interface (`on`, `emit`, `disconnect`).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19, TypeScript, Tailwind CSS v4
- **Real-time:** `socket.io-client` v4
- **Typography:** `next/font/google` (`Lora`, `Geist`, `Geist Mono`)

## Project Structure

```text
.
├── app/
│   ├── layout.tsx        # Root layout, Geist fonts, metadata
│   ├── globals.css       # Tailwind CSS v4 entry
│   ├── page.tsx          # Landing page (/)
│   └── chat/
│       └── page.tsx      # Real-time chat experience (/chat)
├── lib/
│   └── socket.ts         # Socket.IO client wrapper (createSocket)
├── next.config.ts
├── tsconfig.json
└── package.json
```

## Socket Events

Communicates with the companion Half Story Socket.IO backend via `NEXT_PUBLIC_SOCKET_URL`:

| Direction | Event | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| Emit | `find_partner` | — | Enter the matchmaking queue on mount |
| Emit | `message` | `string` | Send a trimmed text message to the matched partner |
| Emit | `typing` | `boolean` | Broadcast typing state (`true`/`false`) |
| Emit | `next` | — | Leave current chat and immediately search for a new partner |
| Emit | `leave` | — | Exit queue or active chat room |
| Listen | `waiting` | — | Switch UI to the waiting screen |
| Listen | `matched` | — | Clear previous transcript and enter active chat |
| Listen | `message` | `string` | Append incoming message bubble and auto-scroll |
| Listen | `partner_typing` | `boolean` | Toggle the "Stranger is typing..." indicator |
| Listen | `partner_left` | — | Dim transcript, disable composer, show ended card |

## Getting Started

### Prerequisites

- Node.js 20+
- Running instance of the Half Story backend server (defaults to `http://localhost:4000`)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local`:

   ```env
   NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in **two browser tabs** to test real-time pairing, typing indicators, messaging, and disconnect handling.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server with Turbopack |
| `npm run build` | Build production bundle (fetches Google Fonts via `next/font`) |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Deployment (Vercel)

1. Import this repository into Vercel.
2. Add the environment variable:

   ```env
   NEXT_PUBLIC_SOCKET_URL=https://<your-backend-url>
   ```

3. Deploy. Make sure your backend's `CORS_ORIGIN` includes the deployed Vercel URL.

> **Note:** The backend must be hosted on a platform that supports persistent WebSockets and a long-running Node.js process (e.g. Railway, Render, or Fly.io) rather than serverless functions.

## Future Improvements

- Show subtle connection / reconnecting status banners when the socket drops.
- Optional conversation starters or collaborative story prompts.
- Accessibility polish (keyboard shortcuts, live-region announcements for new messages).
- End-to-end tests covering two-client pairing and disconnect flows.
