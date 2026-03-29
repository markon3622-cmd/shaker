import { cn } from "@/lib/utils";

interface TrustBadgeProps {
  icon: string;
  label: string;
  className?: string;
  variant?: "glass" | "light";
}

export function TrustBadge({ icon, label, className, variant = "glass" }: TrustBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold",
        variant === "glass"
          ? "glass text-white/90 border border-white/30"
          : "bg-brand-50 text-brand-700 border border-brand-100",
        className
      )}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </span>
  );
}
-e 
export default TrustBadge;
