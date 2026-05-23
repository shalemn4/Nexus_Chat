
# Nexus Chat | Real-Time Multiplayer Web Application

Nexus is a production-ready, full-stack real-time communication platform designed for modern collaboration. It features a butter-smooth UI, instant messaging, file sharing, and integrated AI assistance via Google Gemini.

## 🚀 Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS
- **State Management**: Zustand (Minimal, performant)
- **Animations**: Framer Motion
- **Communication**: Socket.io (Simulated in preview)
- **AI Integration**: Google Gemini 3 Flash
- **Backend (Proposed)**: Node.js, Express, MongoDB Atlas
- **DevOps**: Docker, Docker Compose, GitHub Actions

## 📂 Folder Structure

```text
nexus-chat/
├── client/                 # Frontend React Application
│   ├── components/         # Reusable UI Components
│   ├── store.ts            # Zustand Global State
│   ├── geminiService.ts    # AI Logic
│   └── App.tsx             # Root Application
├── server/                 # Backend Node.js Application (Included logic)
│   ├── index.ts            # Entry point
│   ├── socket.ts           # Real-time event handlers
│   └── models.ts           # Data schemas
├── Dockerfile              # Container definition
├── docker-compose.yml      # Local dev orchestration
└── README.md               # Documentation
```

## 🧠 Approach & Architecture

Nexus uses a **Unified Event Bus** architecture via Socket.io to ensure synchronization across all clients. The frontend is built with a **Mobile-First** approach, ensuring the interface scales elegantly from high-res monitors to mobile devices.

### Algorithm Flows

1.  **Real-Time Messaging**: Message payload is emitted -> Server validates and persists -> Server broadcasts to room -> Frontend stores in Zustand -> UI renders with Framer Motion.
2.  **Room Join**: Client requests join -> Server checks permissions -> Server emits room history -> Client hydration.
3.  **Typing Status**: Input event triggers throttled emit -> Server broadcasts transient status -> Clients update UI via Zustand.
4.  **AI Lab**: Messages in specific room trigger the Gemini API -> AI streams or generates response -> AI identity behaves like a standard user.

## 🛠 Deployment & CI/CD

The included `.github/workflows/main.yml` automates:
1.  **Linting & Testing**: Ensures code quality on every PR.
2.  **Docker Build**: Creates optimized images for both Client and Server.
3.  **Auto-Deploy**: Deploys to Vercel (Frontend) and Render (Backend) on `main` branch merges.

## 🔮 Future Enhancements
- **Voice/Video Calls**: Integration of WebRTC for low-latency peer-to-peer calling.
- **Rich Text Support**: Markdown rendering for technical discussions.
- **AI Moderation**: Automatic content filtering using Gemini's vision/text analysis.
- **Searchable History**: Elasticsearch integration for instant message retrieval.

---
*Created by [Your Name] - Portfolio Ready Project.*
