import { registerPlugin } from "@capacitor/core";
import { native } from "./storage";
const Device = registerPlugin<{
  ownerSnapshot(): Promise<{ snapshot: string }>;
  open(o: { url: string }): Promise<void>;
  save(o: { name: string; mime: string; text: string }): Promise<void>;
  print(): Promise<void>;
  auth(): Promise<void>;
  getLock(): Promise<{ enabled: boolean }>;
  setLock(o: { enabled: boolean }): Promise<void>;
}>("DeviceTools");
export { Device };
export async function download(name: string, mime: string, text: string) {
  if (native) return Device.save({ name, mime, text });
  const url = URL.createObjectURL(new Blob([text], { type: mime })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export async function offline(
  ready: () => void,
  update: (w: ServiceWorker) => void,
) {
  if (native) {
    ready();
    return;
  }
  if (!import.meta.env.PROD || !navigator.serviceWorker) return;
  const reg = await navigator.serviceWorker.register("/sw.js", {
    updateViaCache: "none",
  });
  const report = () => {
    if (reg.waiting && navigator.serviceWorker.controller) update(reg.waiting);
  };
  report();
  reg.addEventListener("updatefound", () =>
    reg.installing?.addEventListener("statechange", report),
  );
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && navigator.onLine) reg.update().catch(() => {});
  });
  await navigator.serviceWorker.ready;
  if (navigator.serviceWorker.controller && reg.active) ready();
  else
    navigator.serviceWorker.addEventListener("controllerchange", ready, {
      once: true,
    });
  navigator.storage?.persist?.().catch(() => false);
}
