import { Link } from "react-router-dom";
import { ArrowRight, Shield, Zap, BarChart3, Camera } from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "YOLOv8 Detection",
    desc: "State-of-the-art object detection identifies vehicles in images and video with high accuracy across resolutions.",
    color: "from-indigo-500 to-purple-600",
    bg: "from-indigo-50 dark:from-indigo-950/40",
  },
  {
    icon: Zap,
    title: "Real-time Analysis",
    desc: "Upload any parking lot photo or video clip and get occupancy stats — occupied vs. vacant — in seconds.",
    color: "from-amber-500 to-orange-500",
    bg: "from-amber-50 dark:from-amber-950/40",
  },
  {
    icon: BarChart3,
    title: "Detailed Reports",
    desc: "Export PDF and CSV reports with historical occupancy trends across all your detection sessions.",
    color: "from-emerald-500 to-teal-600",
    bg: "from-emerald-50 dark:from-emerald-950/40",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    desc: "Your data stays local. JWT-authenticated sessions ensure only you can access your parking data.",
    color: "from-cyan-500 to-blue-600",
    bg: "from-cyan-50 dark:from-cyan-950/40",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-indigo-700/20 blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full bg-purple-700/20 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 w-[400px] h-[400px] rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* Top Nav */}
        <header className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
          <div className="text-2xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <span>🅿️</span>
            <span>ParkVision AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-xl hover:bg-white/10 transition"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-5 py-2 rounded-xl shadow-lg shadow-indigo-700/30 transition"
            >
              Get started free
            </Link>
          </div>
        </header>

        {/* Hero */}
        <section className="text-center px-6 py-24 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-950/60 border border-indigo-800/60 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-300 mb-8">
            <Zap size={12} className="text-indigo-400" />
            Powered by YOLOv8
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
            Smart Parking
            <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Occupancy AI
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            Upload any parking lot image or video. Get instant AI-powered analysis of occupied and vacant spaces, complete with visual overlays and exportable reports.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-base px-8 py-4 rounded-2xl shadow-2xl shadow-indigo-700/40 transition-all duration-200 hover:scale-105"
            >
              Start for free
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-semibold text-base px-8 py-4 rounded-2xl transition-all duration-200"
            >
              Sign in to dashboard
            </Link>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="max-w-6xl mx-auto px-6 pb-24">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group relative rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-6 flex flex-col gap-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                >
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shadow-md`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1.5">{f.title}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                  {/* Hover glow */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.bg} to-transparent opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`} />
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800 px-8 py-6 max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-600">
          <span>© 2025 ParkVision AI</span>
          <span>Built with YOLOv8 + FastAPI + React</span>
        </footer>
      </div>
    </div>
  );
}
