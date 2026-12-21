import { emitKeypressEvents } from "node:readline";
export function hiddenInput(prompt = "Password (hidden): ") {
  const input = process.stdin;
  if (!input.isTTY) throw Error("Use an interactive terminal");
  emitKeypressEvents(input);
  input.setRawMode(true);
  input.resume();
  process.stdout.write(prompt);
  return new Promise((resolve, reject) => {
    let value = "";
    function handle(s, key) {
      if (
        key?.name === "return" ||
        key?.name === "enter" ||
        (key?.ctrl && key.name === "c")
      ) {
        input.off("keypress", handle);
        input.setRawMode(false);
        input.pause();
        process.stdout.write("\n");
        if (key.ctrl) reject(Error("Cancelled"));
        else resolve(value);
      } else if (key?.name === "backspace")
        value = Array.from(value).slice(0, -1).join("");
      else if (s && !key?.ctrl && !key?.meta && !/[\x00-\x1f]/.test(s))
        value += s;
    }
    input.on("keypress", handle);
  });
}
