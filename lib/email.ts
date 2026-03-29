import nodemailer from "nodemailer";

// ─── Types (inline — avoids dependency on bookings.ts file store) ─────────────

interface BookingForEmail {
  id: string;
  sessionType: string;
  sessionLabel: string;
  country: string;
  preferredTime: string;
  whatsapp: string;
  email: string;
  notes: string;
  timestamp: string;
  status: string;
}

const SESSION_LABELS: Record<string, { label: string; icon: string }> = {
  call:     { label: "مكالمة صوتية", icon: "📞" },
  video:    { label: "فيديو كول",    icon: "🎥" },
  inperson: { label: "حضوري",        icon: "🏥" },
};

const TIME_LABELS: Record<string, string> = {
  morning: "🌅 صباحاً (9-12)",
  noon:    "☀️ ظهراً (12-4)",
  evening: "🌆 مساءً (4-8)",
  night:   "🌙 ليلاً (8-11)",
};

// ─── Transporter ──────────────────────────────────────────────────────────────
// Reads from env vars — see .env.local.example
// Works with Gmail (use App Password), Outlook, or any SMTP provider.

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: false, // STARTTLS
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ─── Booking notification email ───────────────────────────────────────────────

export async function sendBookingEmail(booking: BookingForEmail): Promise<void> {
  const to = process.env.ADMIN_EMAIL;
  if (!to || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    // Email not configured — log to console in dev, skip silently in prod
    console.log("[Email] Not configured. Booking data:", booking);
    return;
  }

  const session = SESSION_LABELS[booking.sessionType];
  const timeLabel = TIME_LABELS[booking.preferredTime] ?? booking.preferredTime;
  const dateStr = new Date(booking.timestamp).toLocaleString("ar-EG", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"د. محمد شاكر - نظام الحجز" <${process.env.SMTP_USER}>`,
    to,
    subject: `📅 حجز جديد — ${session.icon} ${session.label} من ${booking.country}`,
    html: buildEmailHtml({ booking, session, timeLabel, dateStr }),
    text: buildEmailText({ booking, session, timeLabel, dateStr }),
  });
}

// ─── HTML template ────────────────────────────────────────────────────────────

function buildEmailHtml({
  booking,
  session,
  timeLabel,
  dateStr,
}: {
  booking: Booking;
  session: { label: string; icon: string };
  timeLabel: string;
  dateStr: string;
}) {
  const contact =
    booking.whatsapp
      ? `<a href="https://wa.me/${booking.whatsapp.replace(/[^0-9]/g, "")}" style="color:#7c3aed">📱 واتساب: ${booking.whatsapp}</a>`
      : booking.email
      ? `<a href="mailto:${booking.email}" style="color:#7c3aed">📧 إيميل: ${booking.email}</a>`
      : "—";

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f3ff;font-family:Arial,sans-serif;direction:rtl">
  <div style="max-width:560px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(124,58,237,0.1)">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:28px 32px;text-align:center">
      <p style="margin:0;font-size:32px">${session.icon}</p>
      <h1 style="margin:8px 0 4px;color:#fff;font-size:20px;font-weight:700">طلب حجز جديد</h1>
      <p style="margin:0;color:rgba(255,255,255,0.8);font-size:13px">د. محمد شاكر — نظام الحجز</p>
    </div>

    <!-- Body -->
    <div style="padding:28px 32px">
      
      <!-- Alert -->
      <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:10px;padding:14px 16px;margin-bottom:20px">
        <p style="margin:0;font-size:13px;color:#6d28d9;font-weight:600">
          ⚡ طلب جديد بيستنى ردك — تواصل مع العميل لتأكيد الموعد والسعر
        </p>
      </div>

      <!-- Details table -->
      <table style="width:100%;border-collapse:collapse">
        ${row("نوع الجلسة", `${session.icon} ${session.label}`)}
        ${row("الدولة", `📍 ${booking.country}`)}
        ${row("الوقت المفضل", timeLabel)}
        ${row("بيانات التواصل", contact)}
        ${booking.notes ? row("ملاحظات", booking.notes) : ""}
        ${row("تاريخ الطلب", dateStr)}
        ${row("رقم الحجز", `<code style="font-family:monospace;font-size:11px;color:#888">${booking.id}</code>`)}
      </table>

      <!-- CTA -->
      <div style="margin-top:24px;text-align:center">
        ${booking.whatsapp
          ? `<a href="https://wa.me/${booking.whatsapp.replace(/[^0-9]/g, "")}" style="display:inline-block;background:linear-gradient(135deg,#25d366,#128c7e);color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:700">💬 تواصل على واتساب</a>`
          : booking.email
          ? `<a href="mailto:${booking.email}" style="display:inline-block;background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:700">📧 رد بالإيميل</a>`
          : ""
        }
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#fafafa;border-top:1px solid #f0f0f0;padding:16px 32px;text-align:center">
      <p style="margin:0;font-size:11px;color:#999">
        هذا الإيميل مُرسَل تلقائياً من منصة د. محمد شاكر
      </p>
    </div>
  </div>
</body>
</html>`;
}

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #f5f5f5;color:#888;font-size:13px;width:35%;vertical-align:top">${label}</td>
      <td style="padding:10px 0 10px 12px;border-bottom:1px solid #f5f5f5;color:#111;font-size:13px;font-weight:600">${value}</td>
    </tr>`;
}

function buildEmailText({
  booking,
  session,
  timeLabel,
  dateStr,
}: {
  booking: Booking;
  session: { label: string; icon: string };
  timeLabel: string;
  dateStr: string;
}) {
  return `
طلب حجز جديد — د. محمد شاكر
==============================

نوع الجلسة: ${session.label}
الدولة: ${booking.country}
الوقت المفضل: ${timeLabel}
واتساب: ${booking.whatsapp || "—"}
إيميل: ${booking.email || "—"}
${booking.notes ? `ملاحظات: ${booking.notes}` : ""}
تاريخ الطلب: ${dateStr}
رقم الحجز: ${booking.id}

تواصل مع العميل لتأكيد الموعد والسعر.
`.trim();
}
