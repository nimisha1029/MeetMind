
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func

from app.database import Base


class MeetingMinutes(Base):
    __tablename__ = "meeting_minutes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    meeting_id = Column(
        String,
        ForeignKey("meetings.id"),
        nullable=False,
        unique=True,
        index=True
    )

    summary = Column(Text, nullable=False)

    key_points = Column(JSON, nullable=False, default=list)

    decisions = Column(JSON, nullable=False, default=list)

    action_items = Column(JSON, nullable=False, default=list)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
