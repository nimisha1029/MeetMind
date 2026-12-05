from fastapi import APIRouter, HTTPException
from app.services.transcript_store import get_transcript_segments
from app.database import SessionLocal
from app.models.meeting import Meeting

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