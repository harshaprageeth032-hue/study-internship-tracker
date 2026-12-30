# 🚀 Study & Internship Tracker

A modern, cyber-themed **full-stack productivity dashboard** built with **Next.js (App Router)**, **React**, **Tailwind CSS**, and **Next.js Route Handlers**. Designed to help students and developers manage university coursework, exam readiness, and internship/mentorship applications in one place.

---

## ✨ Key Features

- **Command Center (Overview):** At-a-glance metrics for tracked roles, active applications (`Applied` / `Interview`), pending study tasks, and an auto-updating **Exam Readiness** progress bar.
- **Internship Pipeline:** Track organizations, roles, stages (`Saved`, `Applied`, `Interview`, `Rejected`), and real-time deadline countdowns with search and status filtering.
- **Study Task Board (Kanban):** Organize university modules between `In Queue` and `Cleared` with priority tagging (`High`, `Medium`, `Low`).
- **Full-Stack API Persistence:** Backed by a Next.js Route Handler (`/api/tracker`) supporting `GET` and `POST` requests to read and persist data in `tracker-data.json`.
- **Interactive Cyber/AI UI:** Dark glassmorphic design with glowing neon accents and a live HTML5 Canvas neural-network background (`CyberBackground.tsx`).

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router + Route Handlers)
- **Frontend:** React, TypeScript, Tailwind CSS
- **Graphics:** HTML5 Canvas (`requestAnimationFrame`)
- **Backend / Storage:** Next.js API Routes (`/api/tracker`) with JSON file storage

---

## 📂 Project Structure

```text
study-internship-tracker/
├── app/
│   ├── api/
│   │   └── tracker/
│   │       └── route.ts          # Backend API (GET & POST)
│   ├── CyberBackground.tsx       # Interactive Canvas neural-network animation
│   ├── globals.css
│   ├── layout.tsx                # Root layout & fonts
│   └── page.tsx                  # Main dashboard UI
├── tracker-data.json             # Auto-generated JSON data store
├── package.json
└── tsconfig.json
