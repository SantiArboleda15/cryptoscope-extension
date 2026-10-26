import type { BackgroundRequest } from "../types/extension";

export function isExtensionRuntime(): boolean {
  return typeof chrome !== "undefined" && Boolean(chrome.runtime?.id);
}

export function openDashboard(): void {
  if (isExtensionRuntime()) {
    const url = chrome.runtime.getURL("dashboard.html");
    if (chrome.tabs?.create) {
      void chrome.tabs.create({ url });
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  window.open("dashboard.html", "_blank", "noopener,noreferrer");
}

export async function sendBackgroundMessage<T>(
  message: BackgroundRequest,
): Promise<T | null> {
  if (!isExtensionRuntime()) {
    return null;
  }
  try {
    return (await chrome.runtime.sendMessage(message)) as T;
  } catch {
    return null;
  }
}
