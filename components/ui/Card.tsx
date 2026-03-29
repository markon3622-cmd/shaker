import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "glass-dark" | "white";
  padding?: "sm" | "md" | "lg";
}

export function Card({
  className,
  variant = "white",
  padding = "md",
  children,
  ...props
}: CardProps) {
  const variants = {
    default: "bg-white/80 border border-white/60 shadow-glass",
    glass: "glass shadow-glass",
    "glass-dark": "glass-dark border border-brand-200/30 shadow-glass",
    white: "bg-white border border-slate-100 shadow-glass",
  };
  const paddings = {
    sm: "p-4",
    md: "p-5 md:p-6",
    lg: "p-6 md:p-8",
  };
  return (
    <div
      className={cn("rounded-2xl", variants[variant], paddings[padding], className)}
      {...props}
    >
      {children}
    </div>
  );
}
