"use client";

import { clsx } from "clsx";

interface ProgressStepsProps {
  total: number;
  current: number;
  labels?: string[];
}

export function ProgressSteps({ total, current, labels }: ProgressStepsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        {Array.from({ length: total }).map((_, i) => {
          const isDone = i < current - 1;
          const isActive = i === current - 1;
          return (
            <div key={i} className="flex flex-1 items-center gap-2">
              <div className="relative flex flex-1 items-center">
                <div
                  className={clsx(
                    "step-progress h-1.5 w-full rounded-full",
                    isDone && "gradient-mint",
                    isActive && "gradient-bubble",
                    !isDone && !isActive && "bg-gray-200"
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>
      {labels && (
        <p className="text-center text-xs text-gray-400">
          خطوة {current} من {total}
          {labels[current - 1] && (
            <span className="mx-1 font-medium text-brand-purple">
              · {labels[current - 1]}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
