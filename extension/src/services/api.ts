
const API_BASE_URL = "http://localhost:8000";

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
    console.error("MeetMind backend error:", error);

    return null;
  }
}
