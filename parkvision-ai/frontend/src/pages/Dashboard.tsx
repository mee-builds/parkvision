import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { BarChart3, Car, ParkingSquare, TrendingUp, Activity, Clock } from "lucide-react";

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => (await api.get("/dashboard/stats")).data,
  });
  const { data: history = [] } = useQuery({
    queryKey: ["history"],
    queryFn: async () => (await api.get("/history")).data,
  });

  const cards = [
    {
      label: "Total Uploads",
      value: stats?.total_uploads ?? 0,
      icon: BarChart3,
      gradient: "from-indigo-500 to-purple-600",
      bg: "from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40",
      border: "border-indigo-200 dark:border-indigo-800/40",
    },
    {
      label: "Images Processed",
      value: stats?.total_images ?? 0,
      icon: ParkingSquare,
      gradient: "from-cyan-500 to-blue-600",
      bg: "from-cyan-50 to-blue-50 dark:from-cyan-950/40 dark:to-blue-950/40",
      border: "border-cyan-200 dark:border-cyan-800/40",
    },
    {
      label: "Videos Processed",
      value: stats?.total_videos ?? 0,
      icon: Activity,
      gradient: "from-violet-500 to-pink-600",
      bg: "from-violet-50 to-pink-50 dark:from-violet-950/40 dark:to-pink-950/40",
      border: "border-violet-200 dark:border-violet-800/40",
    },
    {
      label: "Avg Occupancy",
      value: `${stats?.average_occupancy ?? 0}%`,
      icon: TrendingUp,
      gradient: "from-amber-500 to-orange-600",
      bg: "from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40",
      border: "border-amber-200 dark:border-amber-800/40",
    },
    {
      label: "Vacant Detected",
      value: stats?.vacant_detected ?? 0,
      icon: Car,
      gradient: "from-emerald-500 to-teal-600",
      bg: "from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40",
      border: "border-emerald-200 dark:border-emerald-800/40",
    },
  ];

  const recent = history.slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 p-8 text-white shadow-2xl shadow-indigo-500/20">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 70% 50%, white 0%, transparent 60%)" }}
        />
        <div className="relative z-10">
          <p className="text-indigo-200 text-sm font-semibold uppercase tracking-widest mb-1">Welcome back</p>
          <h1 className="text-3xl md:text-4xl font-black mb-2">ParkVision AI Dashboard</h1>
          <p className="text-indigo-100 text-sm max-w-lg">
            Monitor real-time parking occupancy, review detection history, and export detailed reports — all from one place.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`relative rounded-2xl bg-gradient-to-br ${c.bg} border ${c.border} p-5 flex flex-col gap-3 overflow-hidden group hover:shadow-lg transition-all duration-300`}
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center text-white shadow-md`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-800 dark:text-white">{c.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{c.label}</p>
              </div>
              {/* Decorative circle */}
              <div className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br ${c.gradient} opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />
            </div>
          );
        })}
      </div>

      {/* Recent Detections Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Clock size={18} className="text-indigo-500" />
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Recent Detections</h2>
          <span className="ml-auto text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
            Last {recent.length} records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3 text-left">File</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Time</th>
                <th className="px-4 py-3 text-center">Occupied</th>
                <th className="px-4 py-3 text-center">Vacant</th>
                <th className="px-4 py-3 text-center">Occupancy</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recent.map((h: any) => {
                const rate = h.detection?.occupancy_rate ?? 0;
                const rateColor =
                  rate >= 80
                    ? "text-red-500 bg-red-50 dark:bg-red-950/30"
                    : rate >= 50
                    ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30"
                    : "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30";
                return (
                  <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[160px]" title={h.filename}>
                        {h.filename}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        h.file_type === "image"
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                          : "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400"
                      }`}>
                        {h.file_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(h.upload_time).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-red-500">
                      {h.detection?.occupied_count ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-emerald-500">
                      {h.detection?.vacant_count ?? "–"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {h.detection ? (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${rateColor}`}>
                          {rate}%
                        </span>
                      ) : "–"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                        h.detection
                          ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
                          : "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${h.detection ? "bg-emerald-500" : "bg-amber-500"}`} />
                        {h.detection ? "Done" : "Processing"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <BarChart3 size={40} className="text-slate-200 dark:text-slate-700" />
                      <p className="font-semibold">No detections yet</p>
                      <p className="text-sm">Upload an image or video to get started.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
