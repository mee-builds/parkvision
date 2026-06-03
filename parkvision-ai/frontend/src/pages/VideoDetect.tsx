import { useState, useRef } from "react";
import api from "@/api/client";
import { toast } from "sonner";
import { Upload, Video, Loader2, ChevronRight, CheckCircle2, XCircle, Car, ParkingSquare, Film } from "lucide-react";

export default function VideoDetect() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (f: File | null) => {
    setFile(f);
    setResult(null);
  };

  const submit = async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setBusy(true);
    try {
      const r = await api.post("/detect/video", fd);
      setResult(r.data);
      toast.success("Video analysis complete!");
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || "Detection failed");
    } finally {
      setBusy(false);
    }
  };

  const outUrl = result?.processed_file_path
    ? `/outputs/${result.processed_file_path.split(/[\\\/]/).pop()}`
    : null;

  const rate = result?.occupancy_rate ?? 0;
  const occupied = result?.occupied_count ?? 0;
  const vacant = result?.vacant_count ?? 0;
  const total = occupied + vacant;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-500 to-pink-600 bg-clip-text text-transparent">
          Video Detection
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Upload a parking lot video — the AI will sample frames and calculate average occupancy.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Upload Panel */}
        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f && f.type.startsWith("video/")) handleFileChange(f);
            }}
            className="relative cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800/30 hover:border-violet-500 hover:bg-violet-50/40 dark:hover:bg-violet-950/20 transition-all duration-200 group p-8 flex flex-col items-center justify-center text-center min-h-[220px]"
          >
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/avi,video/quicktime"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
            <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <Upload size={26} className="text-violet-500" />
            </div>
            {file ? (
              <div className="flex flex-col items-center gap-1">
                <Film size={32} className="text-violet-400 mb-1" />
                <p className="font-bold text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{file.name}</p>
                <p className="text-sm text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <p className="text-xs text-violet-500 mt-1 font-medium">Click to change file</p>
              </div>
            ) : (
              <>
                <p className="font-bold text-slate-700 dark:text-slate-200">Drop video here or click to browse</p>
                <p className="text-sm text-slate-400 mt-1">Supports MP4, AVI, MOV</p>
              </>
            )}
          </div>

          {/* File Info & Action */}
          {file && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <Video size={20} className="text-violet-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button
                disabled={busy}
                onClick={submit}
                className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-violet-500/20 disabled:opacity-60 transition-all duration-200"
              >
                {busy ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Processing…</span>
                  </>
                ) : (
                  <>
                    <span>Run Detection</span>
                    <ChevronRight size={16} />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Busy State */}
          {busy && (
            <div className="rounded-xl border border-violet-200 dark:border-violet-800/40 bg-violet-50 dark:bg-violet-950/20 p-4 space-y-3">
              <div className="flex items-center gap-3 text-violet-600 dark:text-violet-400 text-sm">
                <Loader2 size={18} className="animate-spin shrink-0" />
                <span className="font-medium">AI is analyzing your video…</span>
              </div>
              <div className="h-1.5 w-full bg-violet-100 dark:bg-violet-900/30 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
              <p className="text-xs text-slate-400">Large video files may take several minutes. Please keep this page open.</p>
            </div>
          )}

          {/* Info card */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 text-xs text-amber-700 dark:text-amber-400 space-y-1">
            <p className="font-bold">💡 How it works</p>
            <p>The AI samples every 5th frame, detects vehicles, compares against annotated slots, and returns the average occupancy across the full video.</p>
          </div>
        </div>

        {/* Right: Results Panel */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Avg Occupied", value: occupied, color: "text-red-500", bg: "from-red-50 dark:from-red-950/30", border: "border-red-200 dark:border-red-900/30", icon: XCircle },
                  { label: "Avg Vacant", value: vacant, color: "text-emerald-500", bg: "from-emerald-50 dark:from-emerald-950/30", border: "border-emerald-200 dark:border-emerald-900/30", icon: CheckCircle2 },
                  { label: "Total Slots", value: total, color: "text-violet-500", bg: "from-violet-50 dark:from-violet-950/30", border: "border-violet-200 dark:border-violet-900/30", icon: Car },
                ].map((s) => (
                  <div key={s.label} className={`p-4 rounded-xl bg-gradient-to-b ${s.bg} to-white dark:to-slate-900 border ${s.border} text-center`}>
                    <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Frames info */}
              {result.frames_processed > 0 && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium">
                  <Film size={14} />
                  <span>{result.frames_processed} frames processed</span>
                </div>
              )}

              {/* Occupancy Bar */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ParkingSquare size={16} className="text-violet-500" />
                    <span className="text-slate-700 dark:text-slate-200">Avg Occupancy Rate</span>
                  </span>
                  <span className={rate >= 80 ? "text-red-500" : rate >= 50 ? "text-amber-500" : "text-emerald-500"}>
                    {rate}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      rate >= 80
                        ? "bg-gradient-to-r from-red-500 to-rose-600"
                        : rate >= 50
                        ? "bg-gradient-to-r from-amber-400 to-orange-500"
                        : "bg-gradient-to-r from-emerald-400 to-teal-500"
                    }`}
                    style={{ width: `${rate}%` }}
                  />
                </div>
              </div>

              {/* Processed Video */}
              {outUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md">
                  <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Processed Video
                  </div>
                  <video src={outUrl} controls className="w-full max-h-72 bg-black" />
                </div>
              )}
            </>
          ) : (
            <div className="h-full min-h-[300px] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-slate-400 gap-3 p-8">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Film size={32} className="text-slate-300 dark:text-slate-600" />
              </div>
              <p className="font-semibold text-slate-500">Results will appear here</p>
              <p className="text-sm text-center max-w-xs">Upload a video and click <b>Run Detection</b> to analyze parking occupancy across frames.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
