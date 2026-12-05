from app.database import SessionLocal
from app.models.transcript import TranscriptSegment


def save_transcript_segment(meeting_id: str, text: str):

    db = SessionLocal()

    try:
        segment = TranscriptSegment(
            meeting_id=meeting_id,
            text=text
        )

        db.add(segment)
        db.commit()
        db.refresh(segment)

        return segment.id

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
