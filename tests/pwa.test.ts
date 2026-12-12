import { test } from "node:test";
import assert from "node:assert/strict";
import {
  INSTALL_KEY,
  isAppDisplay,
  readInstallHint,
  saveInstallHint,
} from "../lib/pwa";

test("recognises installed display modes and the iOS standalone flag", () => {
  for (const mode of ["standalone", "fullscreen", "minimal-ui"]) {
    assert.equal(
      isAppDisplay((query) => ({
        matches: query === `(display-mode: ${mode})`,
      })),
      true,
    );
  }
  assert.equal(
    isAppDisplay(() => ({ matches: false }), true),
    true,
  );
  assert.equal(
    isAppDisplay(() => ({ matches: false })),
    false,
  );
});
test("remembers installation and can clear a stale hint when the browser offers installation again", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  assert.equal(readInstallHint(storage), false);
  saveInstallHint(storage, true);
  assert.equal(data.get(INSTALL_KEY), "1");
  assert.equal(readInstallHint(storage), true);
  saveInstallHint(storage, false);
  assert.equal(readInstallHint(storage), false);
});
test("storage restrictions do not break launch or installation detection", () => {
  const unavailable = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {
      throw new Error("blocked");
    },
  };
  assert.equal(readInstallHint(unavailable), false);
  assert.doesNotThrow(() => saveInstallHint(unavailable, true));
  assert.doesNotThrow(() => saveInstallHint(unavailable, false));
});
