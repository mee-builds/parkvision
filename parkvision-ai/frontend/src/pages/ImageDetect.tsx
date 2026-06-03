import { useState, useRef } from "react";
import api from "@/api/client";
import { toast } from "sonner";
import { Upload, ImageIcon, CheckCircle2, XCircle, Loader2, ChevronRight, Car, ParkingSquare } from "lucide-react";

export default function ImageDetect() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (f: File | null) => {
    setFile(f);
    setResult(null);
    if (f) setPreview(URL.createObjectURL(f));
    else setPreview(null);
  };

  const submit = async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setBusy(true);
    try {
      const r = await api.post("/detect/image", fd);
      setResult(r.data);
      toast.success("Detection complete!");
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
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
          Image Detection
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Upload a parking lot image to run AI-powered occupancy analysis.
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
              if (f && f.type.startsWith("image/")) handleFileChange(f);
            }}
            className="relative cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-800/30 hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-all duration-200 group p-8 flex flex-col items-center justify-center text-center min-h-[220px]"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
            {preview ? (
              <img src={preview} alt="preview" className="max-h-48 rounded-xl object-contain shadow-md" />
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Upload size={26} className="text-indigo-500" />
                </div>
                <p className="font-bold text-slate-700 dark:text-slate-200">Drop image here or click to browse</p>
                <p className="text-sm text-slate-400 mt-1">Supports JPG, PNG</p>
              </>
            )}
          </div>

          {/* File Info & Action */}
          {file && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <ImageIcon size={20} className="text-indigo-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button
                disabled={busy}
                onClick={submit}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-indigo-500/20 disabled:opacity-60 transition-all duration-200"
              >
                {busy ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Analyzing…</span>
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
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/40 bg-indigo-50 dark:bg-indigo-950/20 p-4 flex items-center gap-3 text-indigo-600 dark:text-indigo-400 text-sm">
              <Loader2 size={18} className="animate-spin shrink-0" />
              <span>AI is analyzing your image… this may take a moment for high-resolution files.</span>
            </div>
          )}
        </div>

        {/* Right: Results Panel */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Occupied", value: occupied, color: "text-red-500", bg: "from-red-50 dark:from-red-950/30", border: "border-red-200 dark:border-red-900/30", icon: XCircle },
                  { label: "Vacant", value: vacant, color: "text-emerald-500", bg: "from-emerald-50 dark:from-emerald-950/30", border: "border-emerald-200 dark:border-emerald-900/30", icon: CheckCircle2 },
                  { label: "Total", value: total, color: "text-indigo-500", bg: "from-indigo-50 dark:from-indigo-950/30", border: "border-indigo-200 dark:border-indigo-900/30", icon: Car },
                ].map((s) => (
                  <div key={s.label} className={`p-4 rounded-xl bg-gradient-to-b ${s.bg} to-white dark:to-slate-900 border ${s.border} text-center`}>
                    <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Occupancy Bar */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ParkingSquare size={16} className="text-indigo-500" />
                    <span className="text-slate-700 dark:text-slate-200">Occupancy Rate</span>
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
                <p className="text-xs text-slate-400 mt-1">
                  {rate >= 80 ? "🔴 Nearly full" : rate >= 50 ? "🟡 Moderately occupied" : "🟢 Plenty of spaces available"}
                </p>
              </div>

              {/* Processed Image */}
              {outUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md">
                  <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Processed Output
                  </div>
                  <img src={outUrl} alt="processed" className="w-full object-contain max-h-64" />
                </div>
              )}
            </>
          ) : (
            <div className="h-full min-h-[300px] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-slate-400 gap-3 p-8">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <ParkingSquare size={32} className="text-slate-300 dark:text-slate-600" />
              </div>
              <p className="font-semibold text-slate-500">Results will appear here</p>
              <p className="text-sm text-center max-w-xs">Upload an image and click <b>Run Detection</b> to analyze parking occupancy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
