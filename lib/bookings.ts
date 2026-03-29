import fs from "fs";
import path from "path";
import crypto from "crypto";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SessionType = "call" | "video" | "inperson";

export interface Booking {
  id: string;
  sessionType: SessionType;
  sessionLabel: string;
  country: string;
  preferredTime: string;
  whatsapp: string;
  email: string;
  notes: string;
  timestamp: string;
  status: "pending" | "contacted" | "confirmed" | "cancelled";
}

// ─── Labels ───────────────────────────────────────────────────────────────────

export const SESSION_LABELS: Record<SessionType, { label: string; icon: string }> = {
  call: { label: "مكالمة صوتية", icon: "📞" },
  video: { label: "فيديو كول", icon: "🎥" },
  inperson: { label: "حضوري", icon: "🏥" },
};

export const TIME_LABELS: Record<string, string> = {
  morning: "🌅 صباحاً (9 - 12)",
  noon: "☀️ ظهراً (12 - 4)",
  evening: "🌆 مساءً (4 - 8)",
  night: "🌙 ليلاً (8 - 11)",
};

// ─── Storage ──────────────────────────────────────────────────────────────────

const DATA_DIR = path.join(process.cwd(), "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BOOKINGS_FILE)) fs.writeFileSync(BOOKINGS_FILE, "[]", "utf-8");
}

export function getAllBookings(): Booking[] {
  ensureFile();
  return JSON.parse(fs.readFileSync(BOOKINGS_FILE, "utf-8")) as Booking[];
}

export function saveBooking(payload: Omit<Booking, "id" | "timestamp" | "status">): Booking {
  ensureFile();
  const bookings = getAllBookings();
  const booking: Booking = {
    ...payload,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    status: "pending",
  };
  bookings.unshift(booking);
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf-8");
  return booking;
}

export function updateBookingStatus(id: string, status: Booking["status"]): void {
  ensureFile();
  const bookings = getAllBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx !== -1) {
    bookings[idx].status = status;
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf-8");
  }
}

export function deleteBooking(id: string): void {
  ensureFile();
  const bookings = getAllBookings().filter((b) => b.id !== id);
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf-8");
}
