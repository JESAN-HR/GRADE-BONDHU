import sharp from "sharp";
import fs from "node:fs";
const base = "android/app/src/main/res";
const svg = fs.readFileSync("public/logo.svg", "utf8");
const icon = (size, padding = 0) =>
  sharp(
    Buffer.from(
      svg.replace(
        "0 0 64 64",
        [-padding, -padding, 64 + padding * 2, 64 + padding * 2].join(" "),
      ),
    ),
  ).resize(size);
for (const [density, scale] of Object.entries({
  mdpi: 1,
  hdpi: 1.5,
  xhdpi: 2,
  xxhdpi: 3,
  xxxhdpi: 4,
})) {
  for (const name of [
    "ic_launcher",
    "ic_launcher_round",
    "ic_launcher_foreground",
  ]) {
    const adaptive = name.endsWith("foreground");
    await icon((adaptive ? 108 : 48) * scale, adaptive ? 20 : 0)
      .png()
      .toFile(base + "/mipmap-" + density + "/" + name + ".png");
  }
}
for (const folder of fs
  .readdirSync(base)
  .filter((f) => f.startsWith("drawable"))) {
  const file = base + "/" + folder + "/splash.png";
  if (!fs.existsSync(file)) continue;
  const { width, height } = await sharp(file).metadata();
  const input = await icon(Math.floor(Math.min(width, height) * 0.26))
    .png()
    .toBuffer();
  await sharp({ create: { width, height, channels: 3, background: "#ffffff" } })
    .composite([{ input }])
    .png()
    .toFile(file);
}
fs.mkdirSync("artifacts/store", { recursive: true });
await icon(512, 7)
  .flatten({ background: "#ffffff" })
  .png()
  .toFile("artifacts/store/icon.png");
const feature =
  '<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg"><rect width="1024" height="500" fill="#151515"/><circle cx="900" cy="30" r="290" fill="#292929"/><circle cx="78" cy="518" r="190" fill="#202020"/>' +
  svg.replace("<svg ", '<svg x="115" y="154" width="192" height="192" ') +
  '<text x="352" y="244" fill="white" font-family="Georgia,serif" font-size="74" font-weight="bold">Grade Bondhu</text><text x="355" y="307" font-family="Arial,sans-serif" font-size="32" fill="#ffffff">Calculate today. Plan tomorrow.</text></svg>';
await sharp(Buffer.from(feature)).png().toFile("artifacts/store/feature.png");
