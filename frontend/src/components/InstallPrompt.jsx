import { useEffect, useState } from "react";

const IOS_HINT_DISMISSED_KEY = "meritCoreIosInstallHintDismissed";

// iOS Safari never fires beforeinstallprompt, so it needs a manual hint instead.
function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIosDevice =
    /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS 13+ reports itself as Macintosh; touch points give it away.
    (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIosDevice && isSafari;
}

function isRunningStandalone() {
  if (typeof window === "undefined") return false;
  const matchesDisplayMode = window.matchMedia?.("(display-mode: standalone)").matches === true;
  return matchesDisplayMode || window.navigator.standalone === true;
}

const installButtonStyle = {
  minHeight: "44px",
  padding: "12px 24px",
  background: "transparent",
  color: "#ffffff",
  border: "1px solid rgba(255, 255, 255, 0.7)",
  borderRadius: "9999px",
  fontSize: "14px",
  fontWeight: "700",
  cursor: "pointer",
};

// Real install button: only rendered once the browser offers an install prompt.
export function InstallButton() {
  const [installEvent, setInstallEvent] = useState(null);
  const [installed, setInstalled] = useState(isRunningStandalone);

  useEffect(() => {
    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice && choice.outcome === "accepted") {
      setInstalled(true);
    }
    setInstallEvent(null);
  };

  if (installed || !installEvent) return null;

  return (
    <button type="button" onClick={handleInstall} style={installButtonStyle}>
      Install MERIT-CORE
    </button>
  );
}

// Dismissible fallback hint, shown only on iOS Safari outside of standalone mode.
export function IosInstallHint() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    if (isRunningStandalone()) return false;
    if (!isIosSafari()) return false;
    return window.localStorage.getItem(IOS_HINT_DISMISSED_KEY) !== "1";
  });

  if (!visible) return null;

  const dismiss = () => {
    window.localStorage.setItem(IOS_HINT_DISMISSED_KEY, "1");
    setVisible(false);
  };

  return (
    <div
      role="status"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        padding: "16px 20px",
        marginBottom: "32px",
        background: "#ffffff",
        border: "1px solid #d6ddf3",
        borderRadius: "16px",
        boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)",
      }}
    >
      <div style={{ fontSize: "13px", color: "#0e1326", lineHeight: "1.5", maxWidth: "760px" }}>
        <strong style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>
          Install MERIT-CORE on your iPhone
        </strong>
        Tap the Share icon (the square with an arrow) in Safari&apos;s toolbar, then choose{" "}
        <strong>Add to Home Screen</strong>.
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install hint"
        style={{
          minHeight: "44px",
          padding: "10px 18px",
          background: "transparent",
          border: "1px solid #d6ddf3",
          borderRadius: "9999px",
          fontSize: "13px",
          fontWeight: "700",
          color: "#7882a4",
          cursor: "pointer",
        }}
      >
        Dismiss
      </button>
    </div>
  );
}
