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


def get_transcript_segments(meeting_id: str):

    db = SessionLocal()

    try:
        segments = db.query(TranscriptSegment).filter(
            TranscriptSegment.meeting_id == meeting_id
        ).order_by(
            TranscriptSegment.id.asc()
        ).all()

        return [
            {
                "id": segment.id,
                "meeting_id": segment.meeting_id,
                "text": segment.text,
                "created_at": segment.created_at.isoformat()
            }
            for segment in segments
        ]

    finally:
        db.close()

