from pydantic import BaseModel
from typing import Optional


class MeetingCreate(BaseModel):
    title: Optional[str] = "Untitled Meeting"


class MeetingResponse(BaseModel):
    id: str
    title: str
    status: str
    started_at: str
    ended_at: Optional[str] = None