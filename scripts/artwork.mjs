import sharp from "sharp";
import fs from "node:fs";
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
// Android uses the vector cap in res/drawable/grade_cap.xml.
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
