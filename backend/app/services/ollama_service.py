import httpx
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_CHAT_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "qwen3.5:4b"


async def generate_response(prompt: str):
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }

    async with httpx.AsyncClient(
    timeout=httpx.Timeout(
        connect=10.0,
        read=600.0,
        write=30.0,
        pool=30.0
        )
    ) as client:
        response = await client.post(
            OLLAMA_URL,
            json=payload
        )

        response.raise_for_status()
        data = response.json()

        return data["response"]



async def generate_meeting_minutes(transcript: str):
    prompt = f"""
    Create accurate meeting minutes from this transcript.

    Rules:
    - Only use information from the transcript.
    - Never invent decisions, tasks, owners, or deadlines.
    - Use null for unknown owners and deadlines.
    - Keep the summary concise.
    - Return valid JSON only.

    Required structure:
    {{
        "summary": "Meeting summary",
        "key_points": ["Discussion point"],
        "decisions": ["Decision made"],
        "action_items": [
            {{
                "task": "Task description",
                "owner": null,
                "deadline": null
            }}
        ]
    }}

    Transcript:
    {transcript}
    """

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "think": False,
        "format": "json",
        "stream": False,
        "options": {
            "num_predict": 1024,
            "temperature": 0.2
        }
    }

    async with httpx.AsyncClient(
        timeout=httpx.Timeout(
            connect=10.0,
            read=600.0,
            write=30.0,
            pool=30.0
        )
    ) as client:

        response = await client.post(
            OLLAMA_CHAT_URL,
            json=payload
        )

        response.raise_for_status()

        data = response.json()

        raw_response = data["message"]["content"]

        if not raw_response.strip():
            raise ValueError("Ollama returned an empty response.")

        return json.loads(raw_response)
