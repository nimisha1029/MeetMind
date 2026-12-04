import os

from dotenv import load_dotenv
from deepgram import AsyncDeepgramClient
from deepgram.core.events import EventType

load_dotenv()

api_key = os.getenv("DEEPGRAM_API_KEY")

if not api_key:
    raise RuntimeError("DEEPGRAM_API_KEY is missing from .env")

client = AsyncDeepgramClient(api_key=api_key)


async def connect_to_deepgram():
    """
    Opens a live transcription connection with Deepgram.
    """

    connection = client.listen.v1.connect(
        model="nova-3",
        encoding="opus",
        container="webm",
        interim_results=True,
        smart_format=True,
        punctuate=True,
    )

    return connection