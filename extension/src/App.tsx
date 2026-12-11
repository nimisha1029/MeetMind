import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Square,
  Clock,
  FileText,
  CheckCircle2,
  Settings,
  Sparkles,
  CircleDot,
  Video,
} from "lucide-react";

import {
  checkBackendHealth,
  startMeeting,
  stopMeeting,
  getMeetingTranscript,
  getMeetings,
  generateMeetingMinutes,
  getSavedMinutes,
} from "./services/api";

type MeetStatus = {
  detected: boolean;
  inMeeting: boolean;
  url: string;
  tabId: number | null;
};
function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [meetingTitle, setMeetingTitle] = useState("Untitled Meeting");

  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Google Meet detection states
  const [meetDetected, setMeetDetected] = useState(false);
  const [meetUrl, setMeetUrl] = useState("");
  const [inMeeting, setInMeeting] =useState(false);
  const [meetTabId, setMeetTabId] = useState<number | null>(null);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Audio capture states
  const [isAudioCapturing, setIsAudioCapturing] = useState(false);
  const [audioError, setAudioError] = useState("");
  // Live transcript states
const [finalTranscript, setFinalTranscript] = useState("");
const [interimTranscript, setInterimTranscript] = useState("");
const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
// Generated meeting minutes
const [minutesData, setMinutesData] = useState<any>(null);
const [minutesLoading, setMinutesLoading] = useState(false);
const [minutesError, setMinutesError] = useState("");

  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);

  // Check backend connection
  useEffect(() => {
    checkBackendHealth().then((data) => {
      setBackendStatus(data ? "Connected" : "Disconnected");
    });
  }, []);

  // Read Google Meet detection status from Chrome storage
  
// Read Google Meet detection status from Chrome storage
useEffect(() => {
  chrome.storage.local.get(["meetStatus"], (result) => {
    const status = result.meetStatus as MeetStatus | undefined;

    setMeetDetected(status?.detected ?? false);
    setInMeeting(status?.inMeeting ?? false);
    setMeetUrl(status?.url ?? "");
    setMeetTabId(status?.tabId ?? null);
  });

  // Listen for changes in Chrome storage
  const handleStorageChange = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === "local" && changes.meetStatus) {
      const status = changes.meetStatus.newValue as MeetStatus | undefined;

      setMeetDetected(status?.detected ?? false);
      setInMeeting(status?.inMeeting ?? false);
      setMeetUrl(status?.url ?? "");
      setMeetTabId(status?.tabId ?? null);
    }
  };

  chrome.storage.onChanged.addListener(handleStorageChange);
  
  return () => {
    chrome.storage.onChanged.removeListener(handleStorageChange);
  };
}, []);

// Clean up audio resources when the component unmounts
useEffect(() => {
  return () => {
    audioStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    if (
      audioContextRef.current &&
      audioContextRef.current.state !== "closed"
    ) {
      void audioContextRef.current.close();
    }
  };
}, []);
  // Stop audio capture
const handleStopAudioCapture = () => {
  if (mediaRecorderRef.current) {
  if (mediaRecorderRef.current.state !== "inactive") {
    mediaRecorderRef.current.stop();
  }

  mediaRecorderRef.current = null;
}
  // Stop all audio tracks
  if (audioStreamRef.current) {
    audioStreamRef.current.getTracks().forEach((track) => {
      track.stop();
    });

    audioStreamRef.current = null;
  }

  // Close AudioContext
  if (audioContextRef.current) {
    if (audioContextRef.current.state !== "closed") {
      void audioContextRef.current.close();
    }

    audioContextRef.current = null;
  }

  setIsAudioCapturing(false);
};



// Start audio capture
const handleStartAudioCapture = async () => {
  setAudioError("");
  
  const tabs = await chrome.tabs.query({
  active: true,
  lastFocusedWindow: true,
});

console.log(
  "MeetMind diagnostic:",
  JSON.stringify({
    activeTabId: tabs[0]?.id,
    activeTabUrl: tabs[0]?.url,
    detectedMeetTabId: meetTabId,
    meetUrl: meetUrl,
  }, null, 2)
);
  if (!meetDetected || !inMeeting || meetTabId === null) {
    setAudioError("Please join a Google Meet before capturing audio.");
    return;
  }

  if (!meetingId) {
  setAudioError("Please start a MeetMind meeting before capturing audio.");
  return;
  }

const activeMeetingId = meetingId;
  let audioContext: AudioContext | null = null;

  try {
    // Create an audio context
    audioContext = new AudioContext();
    audioContextRef.current = audioContext;

    // Request a stream ID from Chrome
    const streamId = await new Promise<string>((resolve, reject) => {
  chrome.tabCapture.getMediaStreamId(
    {},
    (id) => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      } else if (!id) {
        reject(new Error("Could not obtain audio stream ID."));
      } else {
        resolve(id);
      }
    }
  );
});

    // Obtain the actual audio stream
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: "tab",
          chromeMediaSourceId: streamId,
        },
      } as unknown as MediaTrackConstraints,
      video: false,
    });
    /// Save the captured stream
audioStreamRef.current = stream;

// Connect to the FastAPI WebSocket
  const websocket = new WebSocket(
    `ws://127.0.0.1:8000/ws/audio?meeting_id=${encodeURIComponent(activeMeetingId)}`
  );

websocketRef.current = websocket;

// Wait until the WebSocket connection is established
await new Promise<void>((resolve, reject) => {
  websocket.onopen = () => {
    console.log("MeetMind: WebSocket connected!");
    resolve();
  };

  websocket.onerror = () => {
    reject(new Error("Could not connect to the MeetMind audio server."));
  };
});
// Receive transcription messages from FastAPI
websocket.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);

    if (data.type === "transcript") {
      const text = data.text;

      if (!text) return;

      if (data.is_final) {
        // Save confirmed transcript
        setFinalTranscript((previous) =>
          previous ? previous + " " + text : text
        );

        // Clear the previous interim transcript
        setInterimTranscript("");
      } else {
        // Update the incomplete transcript
        setInterimTranscript(text);
      }

      console.log("MeetMind: Transcript received:", text);
    }

    if (data.type === "error") {
      console.error("MeetMind transcription error:", data.message);
      setAudioError(data.message);
    }
  } catch (error) {
    console.error("MeetMind: Could not process server message:", error);
  }
};

// Create a MediaRecorder for the captured audio
const mimeType = "audio/webm;codecs=opus";

const recorder = new MediaRecorder(stream, {
  mimeType: mimeType,
});

// Send each audio chunk to FastAPI
recorder.ondataavailable = (event) => {
  if (event.data.size > 0) {
    console.log(
      "MeetMind: Audio chunk received!",
      event.data.size,
      "bytes"
    );

    if (websocket.readyState === WebSocket.OPEN) {
      websocket.send(event.data);

      console.log("MeetMind: Audio chunk sent to backend!");
    } else {
      console.warn("MeetMind: WebSocket is not open. Chunk not sent.");
    }
  }
};

      // Close WebSocket after the recorder delivers its final chunk
      recorder.onstop = () => {
        if (websocket.readyState === WebSocket.OPEN) {
          websocket.close();
        }

        websocketRef.current = null;
        console.log("MeetMind: Audio WebSocket closed!");
      };

      // Log recorder errors
      recorder.onerror = (event) => {
        console.error("MeetMind: MediaRecorder error:", event);
      };

      // Generate audio chunks every 1000 ms
      recorder.start(1000);

      mediaRecorderRef.current = recorder;

      console.log("MeetMind: MediaRecorder started!");

          audioStreamRef.current = stream;

    // Route captured audio back to speakers
    const source = audioContext.createMediaStreamSource(stream);

    source.connect(audioContext.destination);

    await audioContext.resume();

    setIsAudioCapturing(true);

    console.log("MeetMind: Audio capture started!");
    console.log("Audio tracks:", stream.getAudioTracks());
  } catch (err) {
    console.error("Audio capture error:", err);
    // Close WebSocket if something goes wrong
      if (websocketRef.current) {
        websocketRef.current.close();
        websocketRef.current = null;
}
    // Clean up if something goes wrong
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }

    if (audioContext && audioContext.state !== "closed") {
      await audioContext.close();
    }

    audioContextRef.current = null;

    setIsAudioCapturing(false);
    setAudioError(
      err instanceof Error ? err.message : "Unable to capture audio."
    );
  }
};

  // Start meeting
  const handleStart = async () => {
    setLoading(true);
    setError("");

    try {
      const meeting = await startMeeting(meetingTitle);

        setFinalTranscript("");
        setInterimTranscript("");
        setMeetingId(meeting.id);
        setIsRecording(true);
    } catch (err) {
      console.error(err);
      setError("Unable to start meeting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Stop meeting
  const handleStop = async () => {
    if (!meetingId) return;

    setLoading(true);
    setError("");

    try {
      await stopMeeting(meetingId);

      setIsRecording(false);
      setMeetingId(null);
    } catch (err) {
      console.error(err);
      setError("Unable to stop meeting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Load a previously saved meeting transcript
    const handleLoadTranscript = async (id: string) => {
      setTranscriptLoading(true);
      setError("");

  try {
    const data = await getMeetingTranscript(id);

    const transcript = data.segments
      .map((segment: { text: string }) => segment.text)
      .join(" ");

    setFinalTranscript(transcript);
    setInterimTranscript("");

  } catch (err) {
    console.error("Transcript retrieval error:", err);
    setError("Unable to load the saved transcript.");
  } finally {
    setTranscriptLoading(false);
  }
};

const handleLoadMeetingHistory = async () => {
  setHistoryLoading(true);
  setError("");

  try {
    const data = await getMeetings();
    setMeetings(data.meetings);
  } catch (err) {
    console.error("Meeting history error:", err);
    setError("Unable to load meeting history.");
  } finally {
    setHistoryLoading(false);
  }
};

// Generate AI meeting minutes
const handleGenerateMinutes = async () => {
  if (!selectedMeetingId) return;

  setMinutesLoading(true);
  setMinutesError("");
  setMinutesData(null);

  try {
    const data = await generateMeetingMinutes(selectedMeetingId);

    setMinutesData(data.minutes);

  } catch (err) {
    console.error("Meeting minutes generation error:", err);
    setMinutesError(
      err instanceof Error
        ? err.message
        : "Unable to generate meeting minutes."
    );
  } finally {
    setMinutesLoading(false);
  }
};
const handleViewSavedMinutes = async () => {
  if (!selectedMeetingId) return;

  setMinutesLoading(true);
  setMinutesError("");
  setMinutesData(null);

  try {
    const data = await getSavedMinutes(selectedMeetingId);

    if (data === null) {
      setMinutesError("No saved minutes found for this meeting. Generate them first.");
      return;
    }

    setMinutesData(data.minutes);
  } catch (error) {
    console.error("Error loading saved minutes:", error);
    setMinutesError("Could not load saved meeting minutes.");
  } finally {
    setMinutesLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-slate-50 p-4">

      {/* Header */}
      <header className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            MeetMind
          </h1>

          <p className="text-xs text-slate-500">
            Your AI meeting assistant
          </p>
        </div>

        <button className="p-2 rounded-lg hover:bg-slate-200">
          <Settings size={20} />
        </button>
      </header>

      {/* Backend Status */}
      <div className="mb-4 text-xs text-slate-500">
        Backend:{" "}
        <span
          className={
            backendStatus === "Connected"
              ? "text-green-600 font-medium"
              : "text-red-500 font-medium"
          }
        >
          {backendStatus}
        </span>
      </div>
      
    {/* Google Meet Detection */}
    <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-4">

  <div className="flex items-center gap-2 mb-3">
    <Video
      size={19}
      className={inMeeting ? "text-green-600" : "text-slate-400"}
    />

    <h2 className="font-semibold text-sm">
      Google Meet Detection
    </h2>
  </div>

  {!meetDetected ? (
    <p className="text-sm text-slate-500">
      No Google Meet page detected.
    </p>
  ) : (
    <>
      <div className="flex items-center gap-2">
        <CircleDot
          size={15}
          className={inMeeting ? "text-green-500" : "text-yellow-500"}
        />

        <span className="text-sm font-medium">
          {inMeeting
            ? "Active meeting detected"
            : "Waiting to join"}
        </span>
      </div>

      <div className="mt-3 p-2 bg-slate-50 rounded-lg">
        <p className="text-xs text-slate-500 mb-1">
          Detected page URL
        </p>

        <p className="text-xs text-indigo-600 break-all">
          {meetUrl}
        </p>
      </div>
    </>
  )}

  <p className="text-xs text-slate-400 mt-3">
    {inMeeting
      ? "You appear to have joined a Google Meet call."
      : meetDetected
        ? "Open the meeting and join to activate this status."
        : "Open Google Meet to get started."}
  </p>

</section>
      {/* Audio Capture */}
<section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-4">

  <div className="flex items-center gap-2 mb-3">
    <Mic
      size={18}
      className={isAudioCapturing ? "text-green-600" : "text-slate-400"}
    />

    <h2 className="font-semibold text-sm">
      Audio Capture
    </h2>
  </div>

  <p className="text-sm text-slate-500 mb-3">
    {isAudioCapturing
      ? "MeetMind is capturing meeting audio."
      : "Capture audio from your active Google Meet tab."}
  </p>

  {!isAudioCapturing ? (
    <button
      onClick={handleStartAudioCapture}
      disabled={!inMeeting || !meetTabId}
      className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
    >
      <Mic size={18} />
      Start Audio Capture
    </button>
  ) : (
    <button
      onClick={handleStopAudioCapture}
      className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
    >
      <Square size={16} />
      Stop Audio Capture
    </button>
  )}

  {audioError && (
    <p className="text-red-500 text-xs mt-3">
      {audioError}
    </p>
  )}

</section>

      {/* Meeting Status */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">

        <div className="flex items-center gap-2 mb-3">
          <CircleDot
            size={18}
            className={isRecording ? "text-red-500" : "text-slate-400"}
          />

          <span className="font-semibold text-sm">
            {isRecording ? "Meeting in progress" : "Ready to start"}
          </span>
        </div>

        {!isRecording && (
          <input
            type="text"
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Enter meeting title"
            className="w-full border border-slate-200 rounded-lg p-2 text-sm mb-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        {isRecording && (
          <div className="mb-3 text-xs text-slate-500 break-all">
            Meeting ID: {meetingId}
          </div>
        )}

        <p className="text-xs text-slate-500 mb-4">
          {isRecording
            ? "Your meeting session is active."
            : "Start your assistant when you join a meeting."}
        </p>

        {!isRecording ? (
          <button
            onClick={handleStart}
            disabled={loading || backendStatus !== "Connected"}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
          >
            <Mic size={18} />
            {loading ? "Starting..." : "Start Meeting"}
          </button>
        ) : (
          <button
            onClick={handleStop}
            disabled={loading}
            className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
          >
            <Square size={16} />
            {loading ? "Stopping..." : "Stop Meeting"}
          </button>
        )}
      
        {error && (
          <p className="text-red-500 text-xs mt-3">
            {error}
          </p>
        )}

      </section>
        
      {/* Meeting History */}
      <section className="mt-5 bg-white rounded-2xl p-4 shadow-sm border border-slate-200">

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-sm">
              Meeting History
            </h2>
          </div>

          <button
            onClick={handleLoadMeetingHistory}
            disabled={historyLoading}
            className="text-xs text-indigo-600 font-medium hover:text-indigo-800 disabled:opacity-50"
          >
            {historyLoading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {meetings.length === 0 && !historyLoading ? (
          <p className="text-sm text-slate-400">
            No previous meetings found. Click Refresh to load your history.
          </p>
        ) : (
          <div className="space-y-2">
            {meetings.map((meeting) => (
              <button
                key={meeting.id}
                onClick={() => setSelectedMeetingId(meeting.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selectedMeetingId === meeting.id
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-800">
                    {meeting.title}
                  </span>

                  <span className={`text-xs ${
                    meeting.status === "completed"
                      ? "text-green-600"
                      : "text-amber-600"
                  }`}>
                    {meeting.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-1">
                  {new Date(meeting.started_at).toLocaleString()}
                </p>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => {
            if (selectedMeetingId) {
              handleLoadTranscript(selectedMeetingId);
            }
          }}
          disabled={!selectedMeetingId || transcriptLoading}
          className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl py-3 text-sm font-medium"
        >
          {transcriptLoading ? "Loading Transcript..." : "Load Selected Transcript"}
        </button>

      </section>
        <button
          onClick={handleGenerateMinutes}
          disabled={!selectedMeetingId || minutesLoading}
          className="w-full mt-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2"
        >
          <Sparkles size={16} />
          {minutesLoading ? "Generating Minutes..." : "Generate Meeting Minutes"}
        </button>

        {minutesError && (
          <p className="text-red-500 text-xs mt-2">
            {minutesError}
          </p>
        )}
      <button
      onClick={handleViewSavedMinutes}
      disabled={!selectedMeetingId || minutesLoading}
    >
      View Saved Minutes
    </button>
      {/* Live Transcript */}
        <section className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={18} className="text-indigo-600" />

            <h2 className="font-semibold text-sm">
              Live Transcript
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 min-h-28">

            {!finalTranscript && !interimTranscript ? (
              <p className="text-sm text-slate-400">
                Your meeting transcript will appear here...
              </p>
            ) : (
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {finalTranscript}{" "}
                <span className="text-slate-400 italic">
                  {interimTranscript}
                </span>
              </p>
            )}

          </div>
        </section>

      
{/* Meeting Summary */}
<section className="mt-5">
  <div className="flex items-center gap-2 mb-3">
    <Sparkles size={18} className="text-indigo-600" />
    <h2 className="font-semibold text-sm">
      Meeting Summary
    </h2>
  </div>

  <div className="bg-white border border-slate-200 rounded-xl p-4">
    <p className="text-sm text-slate-700 whitespace-pre-wrap">
      {minutesData?.summary ||
        "Your AI-generated meeting summary will appear here."}
    </p>
  </div>
</section>

{/* Key Discussion Points */}
<section className="mt-5">
  <div className="flex items-center gap-2 mb-3">
    <FileText size={18} className="text-indigo-600" />
    <h2 className="font-semibold text-sm">
      Key Discussion Points
    </h2>
  </div>

  <div className="bg-white border border-slate-200 rounded-xl p-4">
    {minutesData?.key_points?.length > 0 ? (
      <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
        {minutesData.key_points.map(
          (point: string, index: number) => (
            <li key={index}>{point}</li>
          )
        )}
      </ul>
    ) : (
      <p className="text-sm text-slate-400">
        Important discussion points will appear here.
      </p>
    )}
  </div>
</section>

{/* Decisions */}
<section className="mt-5">
  <div className="flex items-center gap-2 mb-3">
    <CheckCircle2 size={18} className="text-indigo-600" />
    <h2 className="font-semibold text-sm">
      Decisions Made
    </h2>
  </div>

  <div className="bg-white border border-slate-200 rounded-xl p-4">
    {minutesData?.decisions?.length > 0 ? (
      <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
        {minutesData.decisions.map(
          (decision: string, index: number) => (
            <li key={index}>{decision}</li>
          )
        )}
      </ul>
    ) : (
      <p className="text-sm text-slate-400">
        Decisions will appear here.
      </p>
    )}
  </div>
</section>

{/* Action Items */}
<section className="mt-5">
  <div className="flex items-center gap-2 mb-3">
    <CheckCircle2 size={18} className="text-indigo-600" />
    <h2 className="font-semibold text-sm">
      Action Items
    </h2>
  </div>

  <div className="bg-white border border-slate-200 rounded-xl p-4">
    {minutesData?.action_items?.length > 0 ? (
      <div className="space-y-3">
        {minutesData.action_items.map(
          (item: any, index: number) => (
            <div
              key={index}
              className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
            >
              <p className="text-sm font-medium text-slate-800">
                {item.task}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Owner: {item.owner || "Not specified"}
              </p>

              <p className="text-xs text-slate-500">
                Deadline: {item.deadline || "Not specified"}
              </p>
            </div>
          )
        )}
      </div>
    ) : (
      <p className="text-sm text-slate-400">
        Tasks and deadlines will appear here.
      </p>
    )}
  </div>
</section>


      {/* Footer */}
      <footer className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
        <Clock size={14} />
        Personalised meeting notes, made simple.
      </footer>

    </div>
  );
}

export default App;
