import { clsx } from "clsx";

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  withGradient?: boolean;
  fullHeight?: boolean;
}

export function PageWrapper({
  children,
  className,
  withGradient = false,
  fullHeight = false,
}: PageWrapperProps) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden",
        withGradient && "gradient-primary",
        fullHeight && "min-h-screen",
        className
      )}
    >
      {withGradient && (
        <>
          <div className="pointer-events-none absolute inset-0 opacity-20">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
            <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute left-1/3 top-1/2 h-48 w-48 rounded-full bg-brand-teal/30 blur-3xl" />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(255,255,255,0.08)_0%,transparent_70%)]" />
        </>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
