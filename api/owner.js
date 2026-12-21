import { createOwnerHandler } from "../server/owner-handler.mjs";
import { readFileSync } from "node:fs";
export default createOwnerHandler({
  readVault: () => {
    if (process.env.GRADEBONDHU_OWNER_RECORD?.trim())
      return process.env.GRADEBONDHU_OWNER_RECORD;
    try {
      return readFileSync(
        new URL("../server/owner.vault", import.meta.url),
        "utf8",
      );
    } catch {
      return undefined;
    }
  },
});
