"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/",        label: "الرئيسية" },
  { href: "/chat",    label: "محادثة مجهولة" },
  { href: "/message", label: "رسالة مجهولة" },
  { href: "/booking", label: "احجز جلسة" },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="fixed top-0 inset-x-0 z-50 px-4 py-3">
      <div className="max-w-5xl mx-auto glass-white rounded-2xl px-5 py-3 flex items-center justify-between shadow-glass">
        <Link href="/" className="font-cairo font-bold text-base bg-card-gradient bg-clip-text text-transparent">
          د. محمد شاكر
        </Link>
        <ul className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200",
                  pathname === l.href
                    ? "bg-card-gradient text-white shadow-sm"
                    : "text-slate-600 hover:text-brand-600 hover:bg-brand-50"
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        {/* Mobile: just booking CTA */}
        <Link
          href="/booking"
          className="md:hidden text-xs font-bold bg-card-gradient text-white px-3 py-2 rounded-xl shadow-brand"
        >
          احجز الآن
        </Link>
      </div>
    </nav>
  );
}
-e 
export default Navbar;
