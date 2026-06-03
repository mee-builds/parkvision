import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/client";
import { useState } from "react";
import { toast } from "sonner";
import { Search, Trash2, FileText, Clock, ImageIcon, Film, ChevronDown, ChevronUp } from "lucide-react";

export default function History() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: async () => (await api.get("/history")).data,
  });
  const [q, setQ] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const del = useMutation({
    mutationFn: (id: number) => api.delete(`/history/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["history"] });
      toast.success("Record deleted");
    },
  });

  const rows = data
    .filter((h: any) => h.filename.toLowerCase().includes(q.toLowerCase()))
    .sort((a: any, b: any) =>
      sortDir === "desc"
        ? new Date(b.upload_time).getTime() - new Date(a.upload_time).getTime()
        : new Date(a.upload_time).getTime() - new Date(b.upload_time).getTime()
    );

  const getRateColor = (rate: number) =>
    rate >= 80
      ? "text-red-500 bg-red-50 dark:bg-red-950/30"
      : rate >= 50
      ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30"
      : "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Detection History
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Browse all past uploads and their analysis results.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
            {rows.length} records
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by filename…"
          className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/60">
            <tr className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="px-6 py-3 text-left">File</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th
                className="px-4 py-3 text-left cursor-pointer select-none hover:text-slate-700 dark:hover:text-slate-200 transition"
                onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
              >
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  Date
                  {sortDir === "desc" ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
                </span>
              </th>
              <th className="px-4 py-3 text-center">Occupied</th>
              <th className="px-4 py-3 text-center">Vacant</th>
              <th className="px-4 py-3 text-center">Rate</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j} className="px-4 py-4">
                      <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <Clock size={40} className="text-slate-200 dark:text-slate-700" />
                    <p className="font-semibold text-slate-500">No records found</p>
                    <p className="text-sm">
                      {q ? `No matches for "${q}"` : "Upload and run detection to build your history."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((h: any) => {
                const rate = h.detection?.occupancy_rate ?? 0;
                return (
                  <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {h.file_type === "image" ? (
                          <ImageIcon size={15} className="text-blue-400 shrink-0" />
                        ) : (
                          <Film size={15} className="text-violet-400 shrink-0" />
                        )}
                        <span
                          className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[180px]"
                          title={h.filename}
                        >
                          {h.filename}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          h.file_type === "image"
                            ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                            : "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400"
                        }`}
                      >
                        {h.file_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">
                      {new Date(h.upload_time).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-red-500">
                      {h.detection?.occupied_count ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-emerald-500">
                      {h.detection?.vacant_count ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {h.detection ? (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getRateColor(rate)}`}>
                          {rate}%
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">–</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <a
                          href={`/api/reports/pdf/${h.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 px-2 py-1.5 rounded-lg transition"
                          title="Download PDF report"
                        >
                          <FileText size={13} />
                          PDF
                        </a>
                        <button
                          onClick={() => del.mutate(h.id)}
                          disabled={del.isPending}
                          className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 px-2 py-1.5 rounded-lg transition disabled:opacity-40"
                          title="Delete record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
