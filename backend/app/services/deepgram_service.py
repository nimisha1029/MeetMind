import os

from dotenv import load_dotenv
from deepgram import AsyncDeepgramClient

# Load the API key from backend/.env
load_dotenv()


def get_deepgram_client():
    api_key = os.getenv("DEEPGRAM_API_KEY")

    if not api_key:
        raise RuntimeError("DEEPGRAM_API_KEY is missing from .env")

    return AsyncDeepgramClient(api_key=api_key)