import { useState, useRef, useEffect } from "react";
import api from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Plus, Sparkles, RefreshCw } from "lucide-react";

export default function SlotAnnotator() {
  const qc = useQueryClient();
  const [imgUrl, setImgUrl] = useState<string|null>(null);
  const [poly, setPoly] = useState<number[][]>([]);
  const [name, setName] = useState("Slot 1");
  const [imageLoaded, setImageLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { data: slots=[] } = useQuery({ 
    queryKey: ["slots"], 
    queryFn: async () => (await api.get("/slots")).data 
  });

  const add = useMutation({ 
    mutationFn: (b: any) => api.post("/slots", b), 
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["slots"] }); 
      toast.success("Slot saved successfully"); 
      setPoly([]);
      // Auto-increment slot number for convenience
      const nextNum = slots.length + 2;
      setName(`Slot ${nextNum}`);
    } 
  });

  const del = useMutation({ 
    mutationFn: (id: number) => api.delete(`/slots/${id}`), 
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["slots"] });
      toast.success("Slot deleted");
    }
  });

  useEffect(() => {
    const c = canvasRef.current, img = imgRef.current;
    if (!c || !img || !imgUrl || !imageLoaded) return;
    const ctx = c.getContext("2d")!;
    c.width = img.clientWidth; 
    c.height = img.clientHeight;
    ctx.clearRect(0, 0, c.width, c.height);

    const scaleX = img.clientWidth / img.naturalWidth;
    const scaleY = img.clientHeight / img.naturalHeight;

    // Draw existing slots in semi-transparent purple/indigo
    slots.forEach((s: any) => {
      const pts = s.coordinates.map(([x, y]: [number, number]) => [x * scaleX, y * scaleY]);
      if (pts.length) {
        ctx.strokeStyle = "rgba(99, 102, 241, 0.7)";
        ctx.fillStyle = "rgba(99, 102, 241, 0.15)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        pts.slice(1).forEach((p: any) => ctx.lineTo(p[0], p[1]));
        ctx.closePath();
        ctx.stroke();
        ctx.fill();

        // Draw name label with background box
        const text = s.slot_name;
        ctx.font = "bold 11px Inter, sans-serif";
        const textWidth = ctx.measureText(text).width;
        ctx.fillStyle = "rgba(99, 102, 241, 0.85)";
        ctx.fillRect(pts[0][0] - 2, pts[0][1] - 15, textWidth + 8, 14);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(text, pts[0][0] + 2, pts[0][1] - 4);
      }
    });

    // Draw active polygon in bright cyan
    if (poly.length) {
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      poly.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.stroke();

      ctx.fillStyle = "#00f0ff";
      poly.forEach(p => {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 4, 0, 2 * Math.PI);
        ctx.fill();
      });
    }
  }, [poly, slots, imgUrl, imageLoaded]);

  const handleSave = () => {
    const img = imgRef.current;
    if (!img || poly.length < 3) return;
    const scaleX = img.naturalWidth / img.clientWidth;
    const scaleY = img.naturalHeight / img.clientHeight;
    const scaledPoly = poly.map(([x, y]) => [x * scaleX, y * scaleY]);
    add.mutate({ 
      slot_name: name, 
      coordinates: scaledPoly 
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Annotate Parking Slots
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Draw custom slot polygons to analyze specific spaces instead of general vehicle counts.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Upload Area */}
          <div className="bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 transition hover:border-indigo-500">
            <input 
              type="file" 
              accept="image/*" 
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950/40 dark:file:text-indigo-400 file:cursor-pointer hover:file:opacity-90"
              onChange={e => {
                const f = e.target.files?.[0]; 
                if (!f) return;
                setImgUrl(URL.createObjectURL(f)); 
                setPoly([]);
                setImageLoaded(false);
              }}
            />
          </div>

          {/* Canvas Board */}
          {imgUrl ? (
            <div className="relative bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex justify-center items-center">
              <div className="relative inline-block max-w-full">
                <img 
                  ref={imgRef} 
                  src={imgUrl} 
                  onLoad={() => setImageLoaded(true)}
                  className="max-w-full block select-none h-auto"
                  alt="parking lot source"
                />
                <canvas 
                  ref={canvasRef} 
                  className="absolute inset-0 cursor-crosshair"
                  onClick={e => {
                    const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
                    setPoly(p => [...p, [e.clientX - r.left, e.clientY - r.top]]);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-8 text-center text-slate-400">
              <Sparkles size={48} className="text-slate-300 dark:text-slate-700 mb-4 animate-pulse" />
              <p className="font-semibold text-lg text-slate-600 dark:text-slate-300">No Image Uploaded</p>
              <p className="text-sm mt-1 max-w-xs">Upload an image of your parking layout to start defining space polygons.</p>
            </div>
          )}
        </div>

        {/* Info & Side List */}
        <div className="space-y-6">
          {/* Drawer Tools */}
          {imgUrl && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500"></span> Tool Belt
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Slot Name</label>
                  <input 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="e.g. Slot A1"
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setPoly([])} 
                    className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-sm font-semibold transition"
                  >
                    Clear points
                  </button>
                  <button 
                    disabled={poly.length < 3 || add.isPending} 
                    onClick={handleSave} 
                    className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <Plus size={16} /> Save Slot
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <span className="font-bold text-slate-600 dark:text-slate-400">Directions:</span> Click 3 or more points around a parking slot in order to close the polygon shape, then click <b>Save Slot</b>.
              </div>
            </div>
          )}

          {/* List of existing slots */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
                Defined Slots
              </h3>
              <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold px-2 py-0.5 rounded-full">
                {slots.length} Total
              </span>
            </div>
            
            <div className="max-h-[300px] overflow-y-auto pr-1">
              <ul className="space-y-2">
                {slots.map((s: any) => (
                  <li 
                    key={s.id} 
                    className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700 transition"
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{s.slot_name}</span>
                      <span className="text-xs text-slate-400">{s.coordinates.length} vertices</span>
                    </div>
                    <button 
                      onClick={() => del.mutate(s.id)} 
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 p-2 rounded-lg transition"
                      title="Delete slot"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
                {slots.length === 0 && (
                  <li className="text-slate-400 dark:text-slate-500 text-sm text-center py-8">
                    No custom slots defined yet. Detection will estimate overall vehicle counts.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
