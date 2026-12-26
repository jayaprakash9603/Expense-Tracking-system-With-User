import React from "react";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  info: "border-sky-400/40 bg-sky-500/10 text-foreground [&>svg]:text-sky-500",
  warning: "border-amber-400/40 bg-amber-500/10 text-foreground [&>svg]:text-amber-500",
};

export function MfaNotice({ icon: Icon = AlertTriangle, title, tone = "info", children, className }) {
  return (
    <Alert className={cn("text-left", TONE_CLASSES[tone], className)}>
      <Icon className="h-4 w-4" />
      {title ? <AlertTitle className="text-sm font-semibold">{title}</AlertTitle> : null}
      <AlertDescription className="text-xs leading-relaxed">{children}</AlertDescription>
    </Alert>
  );
}

export default MfaNotice;
