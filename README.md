# د. محمد شاكر — منصة الدعم النفسي السري

A premium Arabic RTL mental health platform built with **Next.js 14 App Router**, **Tailwind CSS**, and **TypeScript**.

## ✨ Features

- 🔒 100% anonymous — no registration required  
- 🌐 Full Arabic RTL support  
- 💬 Real-time-style anonymous chat (UI demo)  
- ✉️ Anonymous message form with optional reply  
- 📅 Multi-step booking flow (4 steps, no pricing shown)  
- 📱 Mobile-first responsive design  
- ✨ Smooth CSS animations  
- 🎨 Glassmorphism + gradient design system  

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
shakir-platform/
├── app/
│   ├── layout.tsx          # Root layout (RTL, font, metadata)
│   ├── globals.css         # Tailwind + global styles
│   ├── page.tsx            # 🏠 Home page
│   ├── chat/
│   │   └── page.tsx        # 💬 Anonymous chat page
│   ├── message/
│   │   └── page.tsx        # ✉️ Anonymous message page
│   └── booking/
│       └── page.tsx        # 📅 Multi-step booking page
│
├── components/
│   ├── ui/
│   │   ├── Button.tsx      # All button variants (primary/ghost/mint/outline)
│   │   ├── Input.tsx       # Input, Textarea, Select components
│   │   ├── Card.tsx        # Solid and glass card variants
│   │   ├── TrustBadge.tsx  # Pill badge for trust signals
│   │   └── ProgressSteps.tsx  # Step progress bar for booking
│   └── layout/
│       ├── PageWrapper.tsx # Gradient background wrapper
│       └── Navbar.tsx      # Top navigation bar (gradient/white variants)
│
├── tailwind.config.ts      # Custom colors, animations, font
├── next.config.mjs
└── tsconfig.json
```

---

## 🎨 Design System

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| `brand-purple` | `#667eea` | Primary / buttons |
| `brand-violet` | `#764ba2` | Gradient end |
| `brand-mint` | `#43e97b` | CTA / success |
| `brand-teal` | `#38f9d7` | Accent |

### Gradients
- `.gradient-primary` — Hero background (purple → violet → sky)
- `.gradient-bubble` — Chat bubbles + buttons (purple → violet)
- `.gradient-mint` — Booking CTA (mint → teal)
- `.glass` — Glassmorphism card (white/15 + blur)

### Components
All components accept `className` for overriding styles.

```tsx
<Button variant="primary" | "ghost" | "mint" | "outline" | "danger" />
<Input label="..." error="..." icon={<Icon />} />
<Textarea label="..." rows={5} />
<Select options={[{value, label}]} />
<Card variant="solid" | "glass" | "glass-dark" />
<ProgressSteps total={4} current={2} labels={[...]} />
```

---

## 📌 Pages

| Route | Page |
|-------|------|
| `/` | Home — hero, CTAs, how it works |
| `/chat` | Anonymous chat with demo replies |
| `/message` | Anonymous message with optional reply fields |
| `/booking` | 4-step booking form (no pricing) |

---

## 🔧 Extending

### Add real backend
- Replace mock `setTimeout` in `/chat` with WebSocket or SSE
- Replace mock `setTimeout` in `/message` and `/booking` with API calls to your backend

### Add database
Recommended: **Supabase** (anonymous sessions) or **PlanetScale**

### Add notifications
Use **Resend** (email) or **Twilio** (WhatsApp) for booking confirmation

---

## 📄 License

Private project — all rights reserved, د. محمد شاكر © 2024
