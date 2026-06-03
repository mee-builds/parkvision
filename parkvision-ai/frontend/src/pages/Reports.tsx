import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { FileDown, FileText, Table2, CheckCircle2, ArrowDownToLine } from "lucide-react";

export default function Reports() {
  const { data: history = [] } = useQuery({
    queryKey: ["history"],
    queryFn: async () => (await api.get("/history")).data,
  });

  const reportsWithDetection = history.filter((h: any) => h.detection);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
          Export Reports
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Download aggregated data or individual PDF reports for each detection session.
        </p>
      </div>

      {/* Bulk Export Card */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-white shadow-xl shadow-indigo-500/20">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 80% 20%, white 0%, transparent 60%)" }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Table2 size={20} className="text-indigo-200" />
              <span className="text-sm font-semibold text-indigo-200 uppercase tracking-wider">Bulk Export</span>
            </div>
            <h2 className="text-2xl font-black mb-1">Download All as CSV</h2>
            <p className="text-indigo-100 text-sm max-w-sm">
              Export all detection sessions with occupancy stats, timestamps, and file references in a single spreadsheet.
            </p>
            <div className="flex items-center gap-4 mt-4 text-xs text-indigo-200">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} /> {reportsWithDetection.length} sessions available
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} /> CSV format
              </span>
            </div>
          </div>
          <a
            href="/api/reports/csv"
            className="flex items-center gap-2.5 bg-white text-indigo-700 font-bold text-sm px-6 py-3 rounded-xl hover:bg-indigo-50 transition shadow-md shrink-0"
          >
            <FileDown size={18} />
            Download CSV
          </a>
        </div>
      </div>

      {/* Per-Session PDF Reports */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <FileText size={18} className="text-indigo-500" />
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Individual PDF Reports</h2>
          <span className="ml-auto text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
            {reportsWithDetection.length} reports
          </span>
        </div>

        {reportsWithDetection.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <FileText size={40} className="text-slate-200 dark:text-slate-700" />
            <p className="font-semibold text-slate-500">No reports yet</p>
            <p className="text-sm">Run a detection first to generate PDF reports.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {reportsWithDetection.map((h: any) => {
              const rate = h.detection?.occupancy_rate ?? 0;
              return (
                <li
                  key={h.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center shrink-0">
                    <FileText size={18} className="text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-semibold text-slate-700 dark:text-slate-200 truncate text-sm"
                      title={h.filename}
                    >
                      {h.filename}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400">
                      <span>{new Date(h.upload_time).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="capitalize">{h.file_type}</span>
                      <span>•</span>
                      <span
                        className={`font-semibold ${
                          rate >= 80 ? "text-red-500" : rate >= 50 ? "text-amber-500" : "text-emerald-500"
                        }`}
                      >
                        {rate}% occupancy
                      </span>
                    </div>
                  </div>
                  <a
                    href={`/api/reports/pdf/${h.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 px-3 py-2 rounded-xl transition opacity-70 group-hover:opacity-100"
                  >
                    <ArrowDownToLine size={14} />
                    PDF
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
