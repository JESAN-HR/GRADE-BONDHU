import { Device } from "./platform";
export async function offlineOwner(password: string, signal: AbortSignal) {
  const { snapshot } = await Device.ownerSnapshot();
  signal.throwIfAborted();
  const worker = new Worker(new URL("./owner.worker.ts", import.meta.url), {
    type: "module",
  });
  try {
    return await new Promise<{ status: number; record?: unknown }>(
      (resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {
          once: true,
        });
        worker.onerror = () => reject(new Error("Worker unavailable"));
        worker.onmessage = ({ data }) => resolve(data);
        worker.postMessage({ snapshot, password });
      },
    );
  } finally {
    worker.terminate();
  }
}
