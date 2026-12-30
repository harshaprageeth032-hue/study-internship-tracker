import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "tracker-data.json");

const DEFAULT_DATA = {
  internships: [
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
  ],
  tasks: [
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
  ],
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), "utf-8");
    return DEFAULT_DATA;
  }
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function writeData(data: unknown) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// GET: Read all data
export async function GET() {
  try {
    const data = readData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Failed to read data" }, { status: 500 });
  }
}

// POST: Save updated internships & tasks
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const current = readData();
    const updated = {
      internships: body.internships ?? current.internships,
      tasks: body.tasks ?? current.tasks,
    };
    writeData(updated);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to save data" }, { status: 500 });
  }
}