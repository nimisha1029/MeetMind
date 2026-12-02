# MeetMind - AI Meeting Assistant

MeetMind is a Chrome extension designed to simplify meeting documentation through AI-powered transcription, summarisation and personalised Minutes of Meeting (MoM) generation.

## Project Overview

MeetMind aims to help users focus on conversations instead of manually taking notes.

### Planned Features

- Live meeting transcription
- AI-powered meeting summarisation
- Automatic identification of key discussion points
- Action item and deadline extraction
- Personalised MoM generation
- Editable meeting notes
- Meeting history and export

## Technology Stack

### Frontend
- React.js
- TypeScript
- Tailwind CSS
- Chrome Extension Manifest V3
- Vite

### Backend
- Python
- FastAPI

### Planned AI Integration
- Deepgram / Speech-to-Text API
- OpenAI API

### Planned Database
- PostgreSQL

## Project Structure

```text
meetmind/
├── extension/
├── backend/
└── docs/
```

## Current Progress

- [x] React + TypeScript frontend setup
- [x] Chrome extension configuration
- [x] Initial MeetMind side panel UI
- [x] FastAPI backend setup
- [x] Frontend-backend connectivity
- [ ] Meeting lifecycle management
- [ ] Audio capture
- [ ] Live transcription
- [ ] AI-powered MoM generation
- [ ] Personalisation engine

## Running Locally

### Frontend

```bash
cd extension
npm install
npm run dev
```

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend documentation:

http://127.0.0.1:8000/docs

## Status

Currently under active development.
