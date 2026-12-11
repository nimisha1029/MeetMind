import asyncio

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from deepgram.core.events import EventType
from deepgram.listen.v1.types import ListenV1Results

from app.api.meetings import router as meetings_router
from app.services.deepgram_service import get_deepgram_client

from app.database import SessionLocal, Base, engine

from app.models.meeting import Meeting
from app.models.transcript import TranscriptSegment
from app.models.meeting_minutes import MeetingMinutes

from app.services.transcript_store import save_transcript_segment

# Create database tables if they don't already exist
Base.metadata.create_all(bind=engine)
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
async def receive_audio(websocket: WebSocket, meeting_id: str):

    await websocket.accept()
    # Verify that this meeting exists in PostgreSQL
    db = SessionLocal()

    try:
        meeting = db.query(Meeting).filter(
            Meeting.id == meeting_id
        ).first()
    finally:
        db.close()

    if meeting is None:
        await websocket.send_json({
            "type": "error",
            "message": "Meeting not found."
        })
        await websocket.close(code=1008)
        return

    print("MeetMind: Browser WebSocket connected!")

    try:
        client = get_deepgram_client()

        async with client.listen.v1.connect(
            model="nova-3",
            language="en-US",
            interim_results=True,
            smart_format=True,
            punctuate=True,
        ) as connection:

            print("MeetMind: Connected to Deepgram!")

            # Handle transcription responses from Deepgram
            def on_message(message):
                if isinstance(message, ListenV1Results):
                    if message.channel and message.channel.alternatives:
                        transcript = (
                            message.channel.alternatives[0].transcript
                        )
                if transcript:
                            is_final = getattr(message, "is_final", False)
                            print("Transcript:", transcript)
                            # Save only confirmed transcript segments
                            if is_final:
                                try:
                                    segment_id = save_transcript_segment(
                                        meeting_id,
                                        transcript
                                    )
                                    print("Transcript saved. Segment ID:", segment_id)
                                except Exception as error:
                                    print("Could not save transcript:", error)

                            # Send transcript to the extension
                            asyncio.create_task(
                                websocket.send_json({
                                    "type": "transcript",
                                    "text": transcript,
                                    "is_final": is_final
                                })
                            )

            connection.on(EventType.MESSAGE, on_message)

            # Start receiving Deepgram responses in the background
            listener_task = asyncio.create_task(
                connection.start_listening()
            )

            try:
                # Receive audio from Chrome and forward it to Deepgram
                while True:

                    audio_chunk = await websocket.receive_bytes()

                    await connection.send_media(audio_chunk)

            except WebSocketDisconnect:

                print("MeetMind: Browser disconnected!")

                # Tell Deepgram that the audio stream has ended
                await connection.send_finalize()

                # Allow final transcription results to arrive
                await asyncio.sleep(1)

            finally:

                listener_task.cancel()

                try:
                    await listener_task
                except asyncio.CancelledError:
                    pass

    except Exception as error:

        print("MeetMind Deepgram error:", error)

        try:
            await websocket.send_json({
                "type": "error",
                "message": "Deepgram transcription connection failed."
            })
        except Exception:
            pass

    finally:
        print("MeetMind: Audio session ended!")