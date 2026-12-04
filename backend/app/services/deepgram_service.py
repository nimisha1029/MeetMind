import os
import certifi

from dotenv import load_dotenv
from deepgram import AsyncDeepgramClient


load_dotenv()

# Tell Python where to find trusted SSL certificates
os.environ["SSL_CERT_FILE"] = certifi.where()


def get_deepgram_client():

    api_key = os.getenv("DEEPGRAM_API_KEY")

    if not api_key:
        raise RuntimeError("DEEPGRAM_API_KEY is missing from .env")

    return AsyncDeepgramClient(api_key=api_key)