from fastapi import APIRouter, HTTPException
from app.services.transcript_store import get_transcript_segments
from app.database import SessionLocal
from app.models.meeting import Meeting
from app.services.transcript_store import get_transcript_segments
from app.services.ollama_service import generate_meeting_minutes
from app.services.meeting_minutes_store import (
    save_meeting_minutes,
    get_meeting_minutes
)

from app.schemas.meetings import (
    MeetingCreate,
    MeetingResponse
)

from app.services.meeting_store import (
    create_meeting,
    stop_meeting,
    get_all_meetings
)

router = APIRouter(
    prefix="/api/meetings",
    tags=["Meetings"]
)


@router.post("/start", response_model=MeetingResponse)
def start_meeting(data: MeetingCreate):

    meeting = create_meeting(
        data.title or "Untitled Meeting"
    )

    return meeting


@router.post("/{meeting_id}/stop", response_model=MeetingResponse)
def end_meeting(meeting_id: str):

    meeting = stop_meeting(meeting_id)

    if meeting is None:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found"
        )

    return meeting


@router.get("/{meeting_id}/transcript")
def get_meeting_transcript(meeting_id: str):

    db = SessionLocal()

    try:
        meeting = db.query(Meeting).filter(
            Meeting.id == meeting_id
        ).first()

        if meeting is None:
            raise HTTPException(
                status_code=404,
                detail="Meeting not found"
            )

    finally:
        db.close()

    segments = get_transcript_segments(meeting_id)

    return {
        "meeting_id": meeting_id,
        "segments": segments
    }
@router.get("/")
def get_meetings_history():
    meetings = get_all_meetings()
    return {"meetings": meetings}

@router.post("/{meeting_id}/minutes")
async def generate_minutes(meeting_id: str):
    # Retrieve transcript from PostgreSQL
    segments = get_transcript_segments(meeting_id)

    if not segments:
        raise HTTPException(
            status_code=404,
            detail="No transcript found for this meeting"
        )

    # Combine transcript segments into one string
    transcript = " ".join(
        segment["text"] for segment in segments
    )

    # Generate minutes using Ollama
    minutes = await generate_meeting_minutes(transcript)

    # Save generated minutes in PostgreSQL
    save_meeting_minutes(meeting_id, minutes)

    return {
        "meeting_id": meeting_id,
        "minutes": minutes
    }
@router.get("/{meeting_id}/minutes")
def get_saved_minutes(meeting_id: str):

    minutes = get_meeting_minutes(meeting_id)

    if minutes is None:
        raise HTTPException(
            status_code=404,
            detail="Meeting minutes not found"
        )

    return {
        "meeting_id": meeting_id,
        "minutes": minutes
    }