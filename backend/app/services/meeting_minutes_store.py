from app.database import SessionLocal
from app.models.meeting_minutes import MeetingMinutes


def save_meeting_minutes(meeting_id: str, minutes: dict):
    db = SessionLocal()

    try:
        record = MeetingMinutes(
            meeting_id=meeting_id,
            summary=minutes["summary"],
            key_points=minutes["key_points"],
            decisions=minutes["decisions"],
            action_items=minutes["action_items"]
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return record

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

def get_meeting_minutes(meeting_id: str):
    db = SessionLocal()

    try:
        record = db.query(MeetingMinutes).filter(
            MeetingMinutes.meeting_id == meeting_id
        ).first()

        if record is None:
            return None

        return {
            "summary": record.summary,
            "key_points": record.key_points,
            "decisions": record.decisions,
            "action_items": record.action_items
        }

    finally:
        db.close()