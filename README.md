## EaseMeet
## AI-Powered Meeting Intelligence Platform

**Turn conversations into clarity.**

EaseMeet is aimed to be an AI-powered Chrome extension designed to simplify meeting documentation. It captures meeting audio, converts conversations into structured transcripts, and transforms them into actionable Minutes of Meeting (MoM) using AI.

By automating the documentation process, EaseMeet helps users stay focused on conversations while ensuring that important discussions, decisions and action items are captured and organised.

---

## Overview

Meetings often contain valuable information that gets lost in lengthy discussions or fragmented notes. Manually documenting conversations is time-consuming and makes it difficult to track decisions and follow-up tasks.

EaseMeet addresses this problem through an integrated workflow for meeting transcription, summarisation and intelligent documentation.

The platform aims to provide a centralised workspace where users can revisit conversations, retrieve meeting records and manage the outcomes of their discussions.

## Core Capabilities

### Live Meeting Transcription
Capture meeting audio and convert spoken conversations into text in real time.

### AI-Powered Meeting Summarisation
Generate concise summaries that preserve the essential context and outcomes of a discussion.

### Intelligent Information Extraction
Identify and organise:
- Key discussion points
- Important decisions
- Action items
- Assigned owners and deadlines, when explicitly mentioned

### Personalised Minutes of Meeting
Transform meeting transcripts into structured, readable MoM tailored to different documentation needs.

### Meeting History and Retrieval
Maintain persistent meeting records, allowing users to revisit previous transcripts and generated minutes.

### Planned Productivity Features
- Editable meeting documentation
- Action-item tracking
- Meeting notes export
- Personalised summarisation preferences
- Secure, user-specific meeting workspaces

## System Architecture

EaseMeet follows a modular client-server architecture, separating the browser extension, backend services, AI processing and persistent data storage.

| Layer | Technologies |
|---|---|
| Browser Extension | React, TypeScript, Tailwind CSS, Chrome Extension Manifest V3 |
| Build Tooling | Vite |
| Backend Services | Python, FastAPI |
| Speech Recognition | Deepgram |
| AI Processing | Ollama (Qwen 3.5 4B)|
| Database | PostgreSQL |

## Architecture Overview

```text
┌──────────────────────────────┐
│       Chrome Extension       │
│                              │
│  React · TypeScript · Vite   │
│                              │
│  Meeting Capture & UI        │
└──────────────┬───────────────┘
               │
          REST / WebSocket
               │
┌──────────────▼───────────────┐
│       FastAPI Backend        │
│                              │
│  Meeting Management          │
│  Audio Processing            │
│  Transcript Management       │
│  AI Minutes Generation       │
└───────┬──────────────┬───────┘
        │              │
┌───────▼───────┐  ┌───▼────────────┐
│  Deepgram     │  │    Ollama      │
│  Speech-to-   │  │    AI          │
│  Text         │  │  Processing    │
└───────────────┘  └───────────────┘
        │
┌───────▼──────────────────────┐
│       PostgreSQL             │
│                              │
│  Meetings                    │
│  Transcript Segments         │
│  Generated Meeting Minutes   │
└──────────────────────────────┘
```

## Development Progress

EaseMeet is currently under active development.

**Implemented**
- React and TypeScript-based Chrome extension
- Chrome Extension Manifest V3 configuration
- FastAPI backend and frontend connectivity
- Meeting lifecycle management
- Browser tab audio capture
- Live speech-to-text transcription
- Persistent meeting and transcript storage
- AI-powered MoM generation
- Structured meeting minutes storage
- Retrieval of previously generated minutes
- Meeting history and transcript viewing

**In Development / Planned**
- User authentication and account management
- User-level data isolation and access control
- Editable meeting minutes
- Personalisation engine
- Action-item management
- Meeting notes export
- Production deployment and scalable infrastructure

## Local Development Setup

### Prerequisites
- Node.js and npm
- Python 3
- PostgreSQL
- Ollama
- A Deepgram API key

### 1. Clone the repository

```bash
git clone <rhttps://github.com/nimisha1029/EaseMeet.git>
cd easemeet
```

### 2. Set up the backend

```bash
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

Configure the required environment variables in `backend/.env`:

```env
DEEPGRAM_API_KEY=your_deepgram_api_key
DATABASE_URL=your_postgresql_connection_string
```

### 3. Start the backend

```bash
uvicorn app.main:app --reload --port 8000
```

The FastAPI service will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 4. Set up the Chrome extension

Open a new terminal:

```bash
cd extension

npm install
npm run build
```

Load the generated extension:

1. Open `chrome://extensions`.
2. Enable Developer Mode.
3. Select **Load unpacked**.
4. Select the extension's generated `dist` directory.

### 5. Configure AI processing

Install and start Ollama, then pull the Qwen 3.5 4B model:

```bash
ollama pull qwen3.5:4b

The extension communicates with the local backend, which handles speech processing, database operations and AI-powered meeting documentation.

## Project Structure

```text
easemeet/
│
├── extension/
│   ├── public/
│   ├── src/
│   │   ├── background/
│   │   ├── content/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── docs/
├── .gitignore
└── README.md
```

## Product Direction

EaseMeet is being developed with a focus on three principles:

- **Clarity:** Convert lengthy conversations into structured, meaningful information.
- **Productivity:** Reduce the effort involved in documenting meetings and tracking outcomes.
- **Privacy:** Build secure, user-specific workspaces with strict data isolation.

The long-term vision is to evolve EaseMeet into a reliable meeting intelligence platform that makes conversations searchable, decisions traceable and follow-up actions easier to manage.

---

**EaseMeet — Make every conversation count.**