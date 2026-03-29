import fs from "fs";
import path from "path";
import crypto from "crypto";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AnonMessage {
  id: string;
  text: string;
  wantsReply: boolean;
  whatsapp?: string;
  email?: string;
  country?: string;
  ip?: string;
  timestamp: string; // ISO
  read: boolean;
}

// ─── Storage path ─────────────────────────────────────────────────────────────

const DATA_DIR = path.join(process.cwd(), "data");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, "[]", "utf-8");
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export function getAllMessages(): AnonMessage[] {
  ensureFile();
  const raw = fs.readFileSync(MESSAGES_FILE, "utf-8");
  return JSON.parse(raw) as AnonMessage[];
}

export function saveMessage(payload: Omit<AnonMessage, "id" | "timestamp" | "read">): AnonMessage {
  ensureFile();
  const messages = getAllMessages();
  const newMsg: AnonMessage = {
    ...payload,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    read: false,
  };
  messages.unshift(newMsg); // newest first
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), "utf-8");
  return newMsg;
}

export function markAsRead(id: string): void {
  ensureFile();
  const messages = getAllMessages();
  const idx = messages.findIndex((m) => m.id === id);
  if (idx !== -1) {
    messages[idx].read = true;
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), "utf-8");
  }
}

export function deleteMessage(id: string): void {
  ensureFile();
  const messages = getAllMessages().filter((m) => m.id !== id);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), "utf-8");
}
