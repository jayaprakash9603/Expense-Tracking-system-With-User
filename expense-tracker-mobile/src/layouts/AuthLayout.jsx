import React from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AuthScene } from "./AuthScene";

function AuthBrandRow({ variant }) {
  const isDesktop = variant === "desktop";
  return (
    <div
      className={cn(
        "flex w-full max-w-full flex-row flex-nowrap items-center justify-center",
        isDesktop ? "gap-3 sm:gap-4 xl:gap-6" : "gap-3",
      )}
    >
      <div
        className={cn(
          "shrink-0 rounded-full bg-primary flex items-center justify-center shadow-[0_0_40px_hsl(var(--primary)/0.3)]",
          isDesktop
            ? "h-16 w-16 text-3xl sm:h-[4.5rem] sm:w-[4.5rem] sm:text-4xl xl:h-28 xl:w-28 xl:text-5xl 2xl:h-32 2xl:w-32 2xl:text-6xl"
            : "h-12 w-12 text-2xl",
        )}
      >
        <span className="font-black tracking-widest text-primary-foreground font-display leading-none">E</span>
      </div>
      <h1
        className={cn(
          "m-0 flex min-w-0 flex-nowrap items-baseline gap-x-1 whitespace-nowrap font-display leading-tight sm:gap-x-1.5",
          isDesktop
            ? "text-2xl sm:text-3xl xl:text-4xl 2xl:text-5xl"
            : "text-2xl",
        )}
      >
        <span className="shrink-0 font-extrabold tracking-tight text-foreground sm:tracking-wide">Expensio</span>
        <span className="shrink-0 font-bold tracking-tight text-primary sm:tracking-wide">Finance</span>
      </h1>
    </div>
  );
}

const authLightPalette = {
  "--background": "0 0% 100%",
  "--foreground": "222.2 84% 4.9%",
  "--card": "0 0% 100%",
  "--card-foreground": "222.2 84% 4.9%",
  "--popover": "0 0% 100%",
  "--popover-foreground": "222.2 84% 4.9%",
  "--primary": "174 60% 40%",
  "--primary-foreground": "210 40% 98%",
  "--secondary": "210 40% 96.1%",
  "--secondary-foreground": "222.2 47.4% 11.2%",
  "--muted": "210 40% 96.1%",
  "--muted-foreground": "215.4 16.3% 46.9%",
  "--accent": "210 40% 96.1%",
  "--accent-foreground": "222.2 47.4% 11.2%",
  "--border": "214.3 31.8% 91.4%",
  "--input": "214.3 31.8% 91.4%",
  "--ring": "174 60% 40%",
};

export function AuthLayout() {
  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-background text-foreground"
      style={authLightPalette}
    >
      <AuthScene />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          <AuthBrandRow variant="mobile" />
          <div className="w-full rounded-3xl border border-border bg-card/90 p-5 shadow-2xl backdrop-blur-md sm:p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
