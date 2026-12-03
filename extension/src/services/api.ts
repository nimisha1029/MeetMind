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
