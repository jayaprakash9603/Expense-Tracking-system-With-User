import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

function StepBadge({ stepNumber, isActive, isCompleted }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
        isCompleted && "border-primary bg-primary text-primary-foreground",
        isActive && "border-primary bg-primary/15 text-primary",
        !isCompleted && !isActive && "border-transparent bg-muted text-muted-foreground",
      )}
    >
      {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
    </span>
  );
}

function StepConnector({ isFilled }) {
  return (
    <span
      className={cn(
        "mt-[17px] h-0.5 w-10 shrink-0 rounded-full sm:w-14",
        isFilled ? "bg-primary" : "bg-muted",
      )}
    />
  );
}

export function AuthStepIndicator({ steps, currentStep }) {
  return (
    <ol className="flex items-start justify-center">
      {steps.map((label, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <li key={label} className="flex items-start">
            {index > 0 ? <StepConnector isFilled={isCompleted || isActive} /> : null}
            <div className="flex flex-col items-center gap-1.5">
              <StepBadge stepNumber={stepNumber} isActive={isActive} isCompleted={isCompleted} />
              <span
                className={cn(
                  "text-xs",
                  isActive || isCompleted ? "font-semibold text-primary" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default AuthStepIndicator;
