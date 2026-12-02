from fastapi import APIRouter, HTTPException

from app.schemas.meetings import (
    MeetingCreate,
    MeetingResponse
)

from app.services.meeting_store import (
    create_meeting,
    stop_meeting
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