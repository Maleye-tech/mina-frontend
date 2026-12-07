type SecureScreenPlugin = {
  setSecureScreen?: (options: { enabled: boolean }) => void | Promise<void>;
};

type SecureScreenBridge = {
  setSecureScreen?: (enabled: boolean) => void | Promise<void>;
};

declare global {
  interface Window {
    MinaNativeSecurity?: SecureScreenBridge;
    AndroidSecurity?: SecureScreenBridge;
    Capacitor?: {
      Plugins?: Record<string, SecureScreenPlugin | undefined>;
    };
  }
}

function apply(action: () => void | Promise<void>): boolean {
  try {
    const result = action();
    if (result instanceof Promise) void result.catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}

export function setNativeSecureScreen(enabled: boolean): boolean {
  if (typeof window === "undefined") return false;

  const direct = window.MinaNativeSecurity;
  if (typeof direct?.setSecureScreen === "function") {
    return apply(() => direct.setSecureScreen!(enabled));
  }

  const android = window.AndroidSecurity;
  if (typeof android?.setSecureScreen === "function") {
    return apply(() => android.setSecureScreen!(enabled));
  }

  const plugin = window.Capacitor?.Plugins?.MinaPrivacy;
  if (typeof plugin?.setSecureScreen === "function") {
    return apply(() => plugin.setSecureScreen!({ enabled }));
  }

  return false;
}

export function hasNativeSecureScreen(): boolean {
  if (typeof window === "undefined") return false;
  return (
    typeof window.MinaNativeSecurity?.setSecureScreen === "function" ||
    typeof window.AndroidSecurity?.setSecureScreen === "function" ||
    typeof window.Capacitor?.Plugins?.MinaPrivacy?.setSecureScreen === "function"
  );
}
