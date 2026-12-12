"use client";
import { useEffect, useState } from "react";
import { isAppDisplay } from "@/lib/pwa";

// Lives in the root layout: runs once per document launch, never on route changes.
export function AppSplash() {
  const [done, setDone] = useState(false);
  const [iosApp, setIosApp] = useState(false);
  useEffect(() => {
    const ios =
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!isAppDisplay(window.matchMedia.bind(window), ios)) {
      setDone(true);
      return;
    }
    setIosApp(ios);
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) setDone(true);
    }, 750);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);
  if (done) return null;
  return (
    <div
      className="app-splash"
      data-ios-app={iosApp || undefined}
      role="status"
      aria-label="Opening HEMFOLIO"
    >
      <div className="app-splash-brand">
        <img
          src="/logo-transparent.png"
          alt="HEMFOLIO"
          width={260}
          height={174}
          fetchPriority="high"
        />
        <span>THE TAILORING WORKSPACE</span>
        <div className="splash-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <p>PRECISION IN EVERY MEASUREMENT.</p>
    </div>
  );
}
