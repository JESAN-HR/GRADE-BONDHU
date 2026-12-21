import sharp from "sharp";
import fs from "node:fs";
const logo = fs.readFileSync("public/logo.svg", "utf8");
for (const size of [192, 512])
  await sharp(
    Buffer.from(logo.replace('viewBox="0 0 64 64"', 'viewBox="-10 -10 84 84"')),
  )
    .resize(size)
    .flatten({ background: "#006b54" })
    .png()
    .toFile("public/icon-" + size + ".png");
let licenses = "";
for (const name of fs.readdirSync("node_modules/@fontsource-variable"))
  licenses +=
    name +
    "\n" +
    fs.readFileSync(
      "node_modules/@fontsource-variable/" + name + "/LICENSE",
      "utf8",
    ) +
    "\n\n";
fs.writeFileSync("public/font-licenses.txt", licenses);
