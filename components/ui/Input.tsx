"use client";
import { cn } from "@/lib/utils";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-sm font-semibold text-slate-700">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder:text-slate-400",
            "font-cairo text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:border-brand-400",
            "transition-all duration-200 backdrop-blur-sm",
            icon && "pr-10",
            error && "border-red-400 focus:ring-red-300/40",
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, ...props }, ref) => (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-sm font-semibold text-slate-700">{label}</label>
      )}
      <textarea
        ref={ref}
        className={cn(
          "w-full bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 placeholder:text-slate-400",
          "font-cairo text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:border-brand-400",
          "transition-all duration-200 resize-none backdrop-blur-sm",
          error && "border-red-400 focus:ring-red-300/40",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Textarea.displayName = "Textarea";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, ...props }, ref) => (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-sm font-semibold text-slate-700">{label}</label>
      )}
      <select
        ref={ref}
        className={cn(
          "w-full bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-slate-800",
          "font-cairo text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:border-brand-400",
          "transition-all duration-200 appearance-none cursor-pointer backdrop-blur-sm",
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
);
Select.displayName = "Select";
