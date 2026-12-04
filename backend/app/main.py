from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="MeetMind API",
    description="Backend for the MeetMind AI Meeting Assistant",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.meetings import router as meetings_router
app.include_router(meetings_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MeetMind API"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "MeetMind"
    }


@app.websocket("/ws/audio")
async def receive_audio(websocket: WebSocket):
    await websocket.accept()

    print("MeetMind: Audio WebSocket connected!")

    try:
        while True:
            audio_chunk = await websocket.receive_bytes()

            print(
                f"MeetMind: Received audio chunk: {len(audio_chunk)} bytes"
            )

    except WebSocketDisconnect:
        print("MeetMind: Audio WebSocket disconnected!")