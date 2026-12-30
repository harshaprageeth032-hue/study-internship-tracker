"use client";

import React, { useState, useEffect } from "react";
import CyberBackground from "./CyberBackground";

type InternshipStatus = "Saved" | "Applied" | "Interview" | "Rejected";

interface Internship {
  id: number;
  company: string;
  role: string;
  deadline: string;
  status: InternshipStatus;
}

interface StudyTask {
  id: number;
  module: string;
  task: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
}

const DEFAULT_INTERNSHIPS: Internship[] = [
  {
    id: 1,
    company: "Google Summer of Code (OWASP)",
    role: "AI Security Contributor",
    deadline: "2027-04-02",
    status: "Saved",
  },
  {
    id: 2,
    company: "Linux Foundation (LFX)",
    role: "Cloud Native Security Mentee",
    deadline: "2027-02-15",
    status: "Applied",
  },
];

const DEFAULT_TASKS: StudyTask[] = [
  {
    id: 1,
    module: "PUSL2098",
    task: "Review Least Squares & Normal Equations",
    priority: "High",
    done: false,
  },
  {
    id: 2,
    module: "Next.js",
    task: "Build Cyber-Themed Tracker UI",
    priority: "High",
    done: true,
  },
];

function getDaysLeft(dateStr: string, today: Date | null) {
  if (!dateStr || dateStr === "TBD" || !today) return null;
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function Home() {
  const [today, setToday] = useState<Date | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<"overview" | "internships" | "study">("overview");
  const [showAddModal, setShowAddModal] = useState<"internship" | "task" | null>(null);

  const [internships, setInternships] = useState<Internship[]>(DEFAULT_INTERNSHIPS);
  const [tasks, setTasks] = useState<StudyTask[]>(DEFAULT_TASKS);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<InternshipStatus>("Saved");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | InternshipStatus>("All");

  const [moduleName, setModuleName] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">("Medium");

  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    setToday(now);

    // Load data from Backend API Route
    fetch("/api/tracker")
      .then((res) => res.json())
      .then((data) => {
        if (data.internships) setInternships(data.internships);
        if (data.tasks) setTasks(data.tasks);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internships, tasks }),
    }).catch((err) => console.error("Save error:", err));
  }, [internships, tasks, loaded]);

  const addInternship = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    setInternships([
      {
        id: Date.now(),
        company: company.trim(),
        role: role.trim(),
        deadline: deadline || "TBD",
        status,
      },
      ...internships,
    ]);
    setCompany("");
    setRole("");
    setDeadline("");
    setStatus("Saved");
    setShowAddModal(null);
  };

  const updateStatus = (id: number, newStatus: InternshipStatus) => {
    setInternships(
      internships.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const deleteInternship = (id: number) => {
    setInternships(internships.filter((item) => item.id !== id));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleName.trim() || !taskTitle.trim()) return;
    setTasks([
      {
        id: Date.now(),
        module: moduleName.trim(),
        task: taskTitle.trim(),
        priority,
        done: false,
      },
      ...tasks,
    ]);
    setModuleName("");
    setTaskTitle("");
    setPriority("Medium");
    setShowAddModal(null);
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const pendingTasks = tasks.filter((t) => !t.done);
  const completedTasks = tasks.filter((t) => t.done);
  const progressPercent =
    tasks.length === 0 ? 0 : Math.round((completedTasks.length / tasks.length) * 100);

  const filteredInternships = internships.filter((item) => {
    const matchesSearch =
      item.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const statusPill = (s: InternshipStatus) => {
    switch (s) {
      case "Applied":
        return "bg-cyan-500/10 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.15)]";
      case "Interview":
        return "bg-emerald-500/10 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.15)]";
      case "Rejected":
        return "bg-rose-500/10 text-rose-300 border border-rose-500/40";
      default:
        return "bg-purple-500/10 text-purple-300 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.15)]";
    }
  };

  const priorityPill = (p: "High" | "Medium" | "Low") => {
    switch (p) {
      case "High":
        return "bg-pink-500/10 text-pink-300 border border-pink-500/40";
      case "Medium":
        return "bg-purple-500/10 text-purple-300 border border-purple-500/40";
      default:
        return "bg-cyan-500/10 text-cyan-300 border border-cyan-500/30";
    }
  };

  return (
    <div
      className="min-h-screen bg-[#04070f] text-slate-100 flex flex-col md:flex-row relative overflow-x-hidden"
      style={{
        backgroundImage:
          "radial-gradient(rgba(56,189,248,0.12) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      {/* Live Animated Neural-Network Canvas Background */}
      <CyberBackground />

      {/* Ambient Neon Glows matching banner.svg */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-cyan-500/12 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[520px] h-[520px] rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute top-1/2 right-1/4 w-[320px] h-[320px] rounded-full bg-pink-500/10 blur-[110px]" />
      </div>

      {/* Left Sidebar */}
      <aside className="relative z-10 w-full md:w-64 bg-[#070b16]/85 backdrop-blur-xl border-b md:border-b-0 md:border-r border-cyan-500/15 flex flex-col justify-between p-5 pb-20 shrink-0">
        <div className="space-y-8">
          {/* Brand Pill */}
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-full border border-cyan-400/50 bg-[#0b1324] flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            </div>
            <div>
              <h1 className="font-semibold text-sm tracking-wide text-white">
                Harsha<span className="text-cyan-400">.dev</span>
              </h1>
              <p className="text-[11px] font-mono text-slate-400">
                tracker_v2.0
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex md:flex-col gap-1.5">
            {[
              { id: "overview", label: "Command Center", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
              { id: "internships", label: "Internships", count: internships.length, icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
              { id: "study", label: "Study Board", count: pendingTasks.length, icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
            ].map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as "overview" | "internships" | "study")}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
                    active
                      ? "bg-gradient-to-r from-cyan-500/15 to-purple-500/10 text-cyan-200 border-cyan-500/40 shadow-[0_0_18px_rgba(6,182,212,0.12)]"
                      : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${active ? "bg-cyan-500/20 text-cyan-300" : "bg-white/5 text-slate-400"}`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Progress Card (raised above Next.js N badge) */}
        <div className="hidden md:block p-[1px] rounded-2xl bg-gradient-to-br from-cyan-500/40 via-purple-500/30 to-pink-500/40">
          <div className="bg-[#070b16] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Exam Readiness</span>
              <span className="font-mono text-cyan-400 font-bold">{progressPercent}%</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] font-mono text-slate-500 mt-2">
              {completedTasks.length}/{tasks.length} modules cleared
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-10 flex-1 p-6 md:p-10 max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SYSTEM ONLINE • STUDY &amp; CAREER
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-purple-200 bg-clip-text text-transparent">
              {view === "overview" && "Command Center"}
              {view === "internships" && "Internship Pipeline"}
              {view === "study" && "Study Task Board"}
            </h2>
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={() => setShowAddModal("task")}
              className="px-4 py-2 rounded-xl text-xs font-mono bg-[#0b1222] border border-purple-500/40 text-purple-200 hover:bg-purple-500/15 hover:shadow-[0_0_16px_rgba(168,85,247,0.25)] transition cursor-pointer"
            >
              + NEW_TASK
            </button>
            <button
              onClick={() => setShowAddModal("internship")}
              className="px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:opacity-90 transition cursor-pointer"
            >
              + ADD_ROLE
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {view === "overview" && (
          <div className="space-y-6">
            {/* Hero Stat Cards with Gradient Borders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="p-[1px] rounded-2xl bg-gradient-to-br from-cyan-500/50 to-transparent">
                <div className="bg-[#080d1a]/90 backdrop-blur-xl rounded-2xl p-5 h-full">
                  <p className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest">
                    Tracked Roles
                  </p>
                  <p className="text-4xl font-bold mt-2 text-white">{internships.length}</p>
                  <p className="text-xs text-slate-400 mt-1">Across all stages</p>
                </div>
              </div>

              <div className="p-[1px] rounded-2xl bg-gradient-to-br from-purple-500/50 to-transparent">
                <div className="bg-[#080d1a]/90 backdrop-blur-xl rounded-2xl p-5 h-full">
                  <p className="text-[11px] font-mono text-purple-400 uppercase tracking-widest">
                    Active Pipeline
                  </p>
                  <p className="text-4xl font-bold mt-2 text-white">
                    {internships.filter((i) => i.status === "Applied" || i.status === "Interview").length}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Applied / Interview</p>
                </div>
              </div>

              <div className="p-[1px] rounded-2xl bg-gradient-to-br from-pink-500/50 to-transparent">
                <div className="bg-[#080d1a]/90 backdrop-blur-xl rounded-2xl p-5 h-full">
                  <p className="text-[11px] font-mono text-pink-400 uppercase tracking-widest">
                    Pending Tasks
                  </p>
                  <p className="text-4xl font-bold mt-2 text-white">{pendingTasks.length}</p>
                  <p className="text-xs text-slate-400 mt-1">{completedTasks.length} completed</p>
                </div>
              </div>
            </div>

            {/* Split Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upcoming Deadlines */}
              <div className="bg-[#080d1a]/85 backdrop-blur-xl border border-cyan-500/20 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                    Upcoming Deadlines
                  </h3>
                  <button
                    onClick={() => setView("internships")}
                    className="text-xs font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    view_all →
                  </button>
                </div>
                <div className="space-y-3">
                  {internships.slice(0, 4).map((item) => {
                    const days = getDaysLeft(item.deadline, today);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-cyan-500/30 transition"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{item.company}</p>
                          <p className="text-xs text-slate-400">{item.role}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <span className={`inline-block text-[11px] font-mono px-2.5 py-0.5 rounded-full ${statusPill(item.status)}`}>
                            {item.status}
                          </span>
                          {days !== null && (
                            <p className="text-[11px] font-mono text-slate-400">
                              {days < 0 ? "closed" : `${days}d left`}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Priority Study Tasks */}
              <div className="bg-[#080d1a]/85 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]" />
                    Priority Study Queue
                  </h3>
                  <button
                    onClick={() => setView("study")}
                    className="text-xs font-mono text-purple-400 hover:text-purple-300 cursor-pointer"
                  >
                    open_board →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {pendingTasks.length === 0 ? (
                    <p className="text-sm font-mono text-slate-500 py-6 text-center">
                      // all tasks cleared
                    </p>
                  ) : (
                    pendingTasks.slice(0, 4).map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-purple-500/30 transition"
                      >
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={() => toggleTask(t.id)}
                          className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white">{t.task}</p>
                          <p className="text-[11px] font-mono text-slate-400">{t.module}</p>
                        </div>
                        <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full ${priorityPill(t.priority)}`}>
                          {t.priority}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* INTERNSHIPS VIEW */}
        {view === "internships" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(["All", "Saved", "Applied", "Interview", "Rejected"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-3 py-1 rounded-full text-xs font-mono transition cursor-pointer border ${
                      statusFilter === f
                        ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/60"
                        : "bg-[#080d1a] border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="search org or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="sm:w-64 bg-[#080d1a] border border-cyan-500/25 rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="bg-[#080d1a]/85 backdrop-blur-xl border border-cyan-500/20 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-slate-400 border-b border-white/10 text-[11px] font-mono uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-5">Organization</th>
                      <th className="py-3.5 px-5">Role</th>
                      <th className="py-3.5 px-5">Deadline</th>
                      <th className="py-3.5 px-5">Stage</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredInternships.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center font-mono text-xs text-slate-500">
                          // no matching records
                        </td>
                      </tr>
                    ) : (
                      filteredInternships.map((item) => {
                        const days = getDaysLeft(item.deadline, today);
                        return (
                          <tr key={item.id} className="hover:bg-white/[0.03] transition">
                            <td className="py-4 px-5 font-medium text-white">{item.company}</td>
                            <td className="py-4 px-5 text-slate-300">{item.role}</td>
                            <td className="py-4 px-5 font-mono text-xs">
                              <span className="text-slate-300">{item.deadline}</span>
                              {days !== null && (
                                <span className={`ml-2 px-2 py-0.5 rounded-full ${days <= 7 && days >= 0 ? "bg-pink-500/15 text-pink-300 border border-pink-500/30" : "bg-white/5 text-slate-400"}`}>
                                  {days < 0 ? "closed" : `${days}d`}
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-5">
                              <select
                                value={item.status}
                                onChange={(e) => updateStatus(item.id, e.target.value as InternshipStatus)}
                                className={`text-xs font-mono px-2.5 py-1 rounded-full cursor-pointer focus:outline-none ${statusPill(item.status)}`}
                              >
                                <option value="Saved" className="bg-[#070b16] text-white">Saved</option>
                                <option value="Applied" className="bg-[#070b16] text-white">Applied</option>
                                <option value="Interview" className="bg-[#070b16] text-white">Interview</option>
                                <option value="Rejected" className="bg-[#070b16] text-white">Rejected</option>
                              </select>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                onClick={() => deleteInternship(item.id)}
                                className="text-xs font-mono text-slate-500 hover:text-rose-400 cursor-pointer"
                              >
                                delete
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* STUDY KANBAN BOARD */}
        {view === "study" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#080d1a]/80 border border-purple-500/20 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-mono uppercase tracking-widest text-purple-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]" />
                  In Queue
                </h3>
                <span className="text-[11px] font-mono text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-full">
                  {pendingTasks.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {pendingTasks.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white/[0.03] border border-white/10 hover:border-purple-500/40 rounded-xl p-4 space-y-3 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-white">{t.task}</p>
                      <button
                        onClick={() => deleteTask(t.id)}
                        className="text-xs text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono bg-white/5 text-slate-300 px-2 py-0.5 rounded-md border border-white/10">
                          {t.module}
                        </span>
                        <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${priorityPill(t.priority)}`}>
                          {t.priority}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleTask(t.id)}
                        className="text-xs font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        complete ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#080d1a]/80 border border-emerald-500/20 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-mono uppercase tracking-widest text-emerald-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  Cleared
                </h3>
                <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                  {completedTasks.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {completedTasks.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white/[0.02] border border-white/5 rounded-xl p-4 space-y-3 opacity-75"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-400 line-through">{t.task}</p>
                      <button
                        onClick={() => deleteTask(t.id)}
                        className="text-xs text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono bg-white/5 text-slate-500 px-2 py-0.5 rounded-md">
                        {t.module}
                      </span>
                      <button
                        onClick={() => toggleTask(t.id)}
                        className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                      >
                        reopen ↺
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* POPUP MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="p-[1px] rounded-2xl bg-gradient-to-br from-cyan-500/60 via-purple-500/50 to-pink-500/60 w-full max-w-md shadow-2xl">
            <div className="bg-[#070b16] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base font-mono text-cyan-300">
                  {showAddModal === "internship" ? "// NEW_APPLICATION" : "// NEW_STUDY_TASK"}
                </h3>
                <button
                  onClick={() => setShowAddModal(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {showAddModal === "internship" ? (
                <form onSubmit={addInternship} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Company / University"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Role title"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    required
                  />
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                  />
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as InternshipStatus)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Saved">Saved</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 text-white rounded-xl py-2.5 text-xs font-mono font-semibold hover:opacity-90 transition cursor-pointer"
                  >
                    SAVE_APPLICATION
                  </button>
                </form>
              ) : (
                <form onSubmit={addTask} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Module (e.g. PUSL2098)"
                    value={moduleName}
                    onChange={(e) => setModuleName(e.target.value)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Task description"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                    required
                  />
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as "High" | "Medium" | "Low")}
                    className="w-full bg-[#0b1222] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-400"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl py-2.5 text-xs font-mono font-semibold hover:opacity-90 transition cursor-pointer"
                  >
                    SAVE_STUDY_TASK
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}