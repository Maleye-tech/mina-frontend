import { useEffect } from "react";
import { setNativeSecureScreen } from "../lib/privacy/nativeBridge";
import { toast } from "../store/toastStore";

let lastCaptureWarning = 0;

function setVeil(visible: boolean): void {
  document.documentElement.dataset.privacyVeil = visible ? "visible" : "hidden";
}

function setSensitiveMarker(sensitive: boolean): void {
  if (sensitive) document.documentElement.dataset.privacySensitive = "true";
  else delete document.documentElement.dataset.privacySensitive;
}

function warnCaptureAttempt(): void {
  const now = Date.now();
  if (now - lastCaptureWarning < 4000) return;
  lastCaptureWarning = now;
  toast.info(
    "Capture d’écran détectée. Cette page contient des données confidentielles protégées par Mina.",
  );
}

export function useScreenPrivacy(sensitive: boolean): void {
  useEffect(() => {
    if (!sensitive) return;

    setSensitiveMarker(true);
    const nativeApplied = setNativeSecureScreen(true);

    const hideContent = () => setVeil(true);
    const revealContent = () => {
      if (document.visibilityState !== "hidden") setVeil(false);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") hideContent();
      else revealContent();
    };
    const onCaptureKey = (event: KeyboardEvent) => {
      const printScreen = event.key === "PrintScreen" || event.code === "PrintScreen";
      const macCapture = event.metaKey && event.shiftKey && ["3", "4", "5"].includes(event.key);
      if (printScreen || macCapture) warnCaptureAttempt();
    };
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable='true']")
      )
        return;
      event.preventDefault();
    };
    const onDragStart = (event: DragEvent) => event.preventDefault();

    if (document.visibilityState === "hidden") hideContent();

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", hideContent);
    window.addEventListener("focus", revealContent);
    window.addEventListener("pageshow", revealContent);
    window.addEventListener("pagehide", hideContent);
    window.addEventListener("keydown", onCaptureKey, true);
    window.addEventListener("keyup", onCaptureKey, true);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", hideContent);
      window.removeEventListener("focus", revealContent);
      window.removeEventListener("pageshow", revealContent);
      window.removeEventListener("pagehide", hideContent);
      window.removeEventListener("keydown", onCaptureKey, true);
      window.removeEventListener("keyup", onCaptureKey, true);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
      setSensitiveMarker(false);
      setVeil(false);
      if (nativeApplied) setNativeSecureScreen(false);
    };
  }, [sensitive]);
}
