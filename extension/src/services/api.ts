const API_BASE_URL = "http://127.0.0.1:8000";

// Check backend connection
export async function checkBackendHealth() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/health`
    );

    if (!response.ok) {
      throw new Error("Backend request failed");
    }

    return await response.json();

  } catch (error) {
    console.error("Backend error:", error);
    return null;
  }
}

// Start a new meeting
export async function startMeeting(title: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/start`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    }
  );

  if (!response.ok) {
    throw new Error("Could not start meeting");
  }

  return await response.json();
}

// Stop an existing meeting
export async function stopMeeting(meetingId: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/${meetingId}/stop`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error("Could not stop meeting");
  }

  return await response.json();
}

export async function getMeetingTranscript(meetingId: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/${meetingId}/transcript`
  );

  if (!response.ok) {
    throw new Error("Could not retrieve meeting transcript");
  }

  return await response.json();
}
// Get all previous meetings
export async function getMeetings() {
  const response = await fetch(`${API_BASE_URL}/api/meetings/`);

  if (!response.ok) {
    throw new Error("Could not retrieve meetings");
  }

  return await response.json();
}
export async function generateMeetingMinutes(meetingId: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/${meetingId}/minutes`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error("Could not generate meeting minutes");
  }

  return await response.json();
}
export async function getSavedMinutes(meetingId: string) {
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/${meetingId}/minutes`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Could not retrieve saved meeting minutes");
  }

  return await response.json();
}