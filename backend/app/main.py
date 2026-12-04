import asyncio

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from deepgram.core.events import EventType
from deepgram.listen.v1.types import ListenV1Results

from app.api.meetings import router as meetings_router
from app.services.deepgram_service import get_deepgram_client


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
async def receive_audio(websocket: WebSocket):

    await websocket.accept()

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