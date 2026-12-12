export const INSTALL_KEY = "hemfolio-installed-v1";
export const APP_MODES = ["standalone", "fullscreen", "minimal-ui"] as const;
export function isAppDisplay(
  match: (query: string) => { matches: boolean },
  iosStandalone = false,
) {
  return (
    iosStandalone ||
    APP_MODES.some((mode) => match(`(display-mode: ${mode})`).matches)
  );
}
export function readInstallHint(storage: Pick<Storage, "getItem">) {
  try {
    return storage.getItem(INSTALL_KEY) === "1";
  } catch {
    return false;
  }
}
export function saveInstallHint(
  storage: Pick<Storage, "setItem" | "removeItem">,
  installed: boolean,
) {
  try {
    if (installed) storage.setItem(INSTALL_KEY, "1");
    else storage.removeItem(INSTALL_KEY);
  } catch {
    /* Private browsing may disable storage. Display mode still works. */
  }
}
