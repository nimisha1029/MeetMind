from datetime import datetime, timezone
from uuid import uuid4


meetings = {}


def create_meeting(title: str):

    meeting_id = str(uuid4())

    meeting = {
        "id": meeting_id,
        "title": title,
        "status": "in_progress",
        "started_at": datetime.now(timezone.utc).isoformat(),
        "ended_at": None
    }

    meetings[meeting_id] = meeting

    return meeting


def stop_meeting(meeting_id: str):

    meeting = meetings.get(meeting_id)

    if meeting is None:
        return None

    if meeting["status"] == "completed":
        return meeting

    meeting["status"] = "completed"

    meeting["ended_at"] = datetime.now(
        timezone.utc
    ).isoformat()

    return meeting