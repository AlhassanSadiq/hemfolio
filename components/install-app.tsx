"use client";
import { useEffect, useState } from "react";
import {
  APP_MODES,
  INSTALL_KEY,
  isAppDisplay,
  readInstallHint,
  saveInstallHint,
} from "@/lib/pwa";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
export function InstallApp() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [help, setHelp] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    const appMode = () =>
      isAppDisplay(
        window.matchMedia.bind(window),
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
      );
    const remember = (installed: boolean) => {
      try {
        saveInstallHint(window.localStorage, installed);
      } catch {}
    };
    const sync = () => {
      const installed = appMode();
      if (installed) remember(true);
      let remembered = false;
      try {
        remembered = readInstallHint(window.localStorage);
      } catch {}
      setVisible(!installed && !remembered);
      if (installed || remembered) setHelp(false);
    };
    const installed = () => {
      remember(true);
      setVisible(false);
      setEvent(null);
      setHelp(false);
    };
    const installable = (e: Event) => {
      e.preventDefault();
      if (appMode()) {
        installed();
        return;
      }
      // A new browser prompt is evidence the app is installable again, e.g. after removal.
      remember(false);
      setEvent(e as InstallEvent);
      setVisible(true);
    };
    const storage = (e: StorageEvent) => {
      if (e.key === INSTALL_KEY || e.key === null) sync();
    };
    const queries = APP_MODES.map((mode) =>
      window.matchMedia(`(display-mode: ${mode})`),
    );
    queries.forEach((query) => query.addEventListener("change", sync));
    window.addEventListener("beforeinstallprompt", installable);
    window.addEventListener("appinstalled", installed);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", sync);
    sync();
    return () => {
      queries.forEach((query) => query.removeEventListener("change", sync));
      window.removeEventListener("beforeinstallprompt", installable);
      window.removeEventListener("appinstalled", installed);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  if (!visible) return null;
  return (
    <div className="install">
      <button
        className="text-button"
        onClick={async () => {
          if (!event) {
            setHelp(!help);
            return;
          }
          try {
            await event.prompt();
            const choice = await event.userChoice;
            if (choice.outcome === "accepted") {
              try {
                saveInstallHint(window.localStorage, true);
              } catch {}
              setVisible(false);
              setHelp(false);
            }
          } catch {
            setHelp(true);
          } finally {
            setEvent(null);
          }
        }}
      >
        Install HEMFOLIO ↗
      </button>
      {help && (
        <div className="install-help">
          <strong>Your studio, one tap away.</strong>
          <p>iPhone: open in Safari, tap Share, then Add to Home Screen.</p>
          <p>
            Android: open in Chrome, tap the menu, then Install app or Add to
            Home screen.
          </p>
          <button className="text-button" onClick={() => setHelp(false)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
