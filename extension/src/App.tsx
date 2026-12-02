import { useState, useEffect } from "react";
import { checkBackendHealth } from "./services/api";
import {
  Mic,
  Square,
  Clock,
  FileText,
  CheckCircle2,
  Settings,
  Sparkles,
  CircleDot,
} from "lucide-react";

function App() {
  const [isRecording, setIsRecording] = useState(false);

  const handleStart = () => {
    setIsRecording(true);
  };

  const handleStop = () => {
    setIsRecording(false);
  };
  const [backendStatus, setBackendStatus] = useState("Checking...");

useEffect(() => {
  checkBackendHealth().then((data) => {
    if (data) {
      setBackendStatus("Connected");
    } else {
      setBackendStatus("Disconnected");
    }
  });
}, []);
  return (
    <div className="min-h-screen bg-slate-50 p-4">

      {/* Header */}
      <header className="flex items-center justify-between mb-6">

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

      <div className="mb-4 text-xs text-slate-500">
            Backend: {backendStatus}
        </div>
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

        <p className="text-xs text-slate-500 mb-4">
          {isRecording
            ? "MeetMind is ready for meeting capture."
            : "Start your assistant when you join a meeting."}
        </p>

        {!isRecording ? (
          <button
            onClick={handleStart}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
          >
            <Mic size={18} />
            Start Meeting
          </button>
        ) : (
          <button
            onClick={handleStop}
            className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-medium"
          >
            <Square size={16} />
            Stop Meeting
          </button>
        )}

      </section>

      {/* Live Transcript */}
      <section className="mt-5">

        <div className="flex items-center gap-2 mb-3">
          <FileText size={18} className="text-indigo-600" />

          <h2 className="font-semibold text-sm">
            Live Transcript
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 min-h-28">

          <p className="text-sm text-slate-400">
            Your meeting transcript will appear here...
          </p>

        </div>

      </section>

      {/* Key Points */}
      <section className="mt-5">

        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={18} className="text-indigo-600" />

          <h2 className="font-semibold text-sm">
            Key Discussion Points
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">

          <p className="text-sm text-slate-400">
            Important discussion points will appear here.
          </p>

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

          <p className="text-sm text-slate-400">
            Tasks and deadlines will appear here.
          </p>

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
