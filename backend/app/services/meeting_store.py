
from uuid import uuid4

from app.database import SessionLocal
from app.models.meeting import Meeting


def create_meeting(title: str):

    db = SessionLocal()

    try:
        meeting = Meeting(
            id=str(uuid4()),
            title=title,
            status="in_progress"
        )

        db.add(meeting)
        db.commit()
        db.refresh(meeting)

        return {
            "id": meeting.id,
            "title": meeting.title,
            "status": meeting.status,
            "started_at": meeting.started_at.isoformat(),
            "ended_at": None
        }

    finally:
        db.close()


def stop_meeting(meeting_id: str):

    db = SessionLocal()

    try:
        meeting = db.query(Meeting).filter(
            Meeting.id == meeting_id
        ).first()

        if meeting is None:
            return None

        if meeting.status == "completed":
            return {
                "id": meeting.id,
                "title": meeting.title,
                "status": meeting.status,
                "started_at": meeting.started_at.isoformat(),
                "ended_at": meeting.ended_at.isoformat()
            }

        from datetime import datetime, timezone

        meeting.status = "completed"
        meeting.ended_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(meeting)

        return {
            "id": meeting.id,
            "title": meeting.title,
            "status": meeting.status,
            "started_at": meeting.started_at.isoformat(),
            "ended_at": meeting.ended_at.isoformat()
        }

    finally:
        db.close()

def get_all_meetings():
    db = SessionLocal()

    try:
        meetings = db.query(Meeting).order_by(
            Meeting.started_at.desc()
        ).all()

        return [
            {
                "id": meeting.id,
                "title": meeting.title,
                "status": meeting.status,
                "started_at": meeting.started_at.isoformat(),
                "ended_at": (
                    meeting.ended_at.isoformat()
                    if meeting.ended_at else None
                )
            }
            for meeting in meetings
        ]

    finally:
        db.close()