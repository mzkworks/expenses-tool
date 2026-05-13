import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const SIZE = 1024;
const FONT_FILE = "C:/Windows/Fonts/segoeuib.ttf";

const backgroundSvg = `
<svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}"
     xmlns="http://www.w3.org/2000/svg">
  <rect width="${SIZE}" height="${SIZE}" fill="#000000"/>
</svg>
`;

async function renderGlyph(color, pointSize) {
  // Pango font description: "<family> <size>" sets the rendering size in points.
  const buf = await sharp({
    text: {
      text: `<span foreground="${color}">$</span>`,
      font: `Segoe UI Bold ${pointSize}`,
      fontfile: FONT_FILE,
      dpi: 96,
      rgba: true,
      align: "center",
    },
  })
    .png()
    .toBuffer();
  const meta = await sharp(buf).metadata();
  return { buf, width: meta.width ?? 0, height: meta.height ?? 0 };
}

async function compose(size, outPath) {
  await mkdir(dirname(outPath), { recursive: true });
  const bg = await sharp(Buffer.from(backgroundSvg), { density: 72 }).png().toBuffer();
  const bgMeta = await sharp(bg).metadata();
  console.log(`bg ${bgMeta.width}x${bgMeta.height}`);

  const raw = await renderGlyph("#34D399", 360);
  console.log(`raw glyph ${raw.width}x${raw.height}`);
  // Resize glyph so its longer side is exactly 55% of canvas.
  const target = Math.round(SIZE * 0.55);
  const longer = Math.max(raw.width, raw.height);
  const glyphResized = await sharp(raw.buf)
    .resize({
      width: raw.width >= raw.height ? target : undefined,
      height: raw.height > raw.width ? target : undefined,
      fit: "inside",
    })
    .png()
    .toBuffer();
  const gMeta = await sharp(glyphResized).metadata();
  console.log(`resized glyph ${gMeta.width}x${gMeta.height}`);

  const composed = await sharp(bg)
    .composite([{ input: glyphResized, gravity: "center" }])
    .png()
    .toBuffer();

  await sharp(composed)
    .resize(size, size, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
  console.log(`wrote ${outPath}`);
}

await writeFile("public/icon-source.svg", backgroundSvg);
await compose(180, "public/icon-180.png");
await compose(512, "public/icon-512.png");
console.log("done");
