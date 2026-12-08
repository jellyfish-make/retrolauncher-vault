import zlib from "node:zlib";
import fs from "node:fs";

const S = 1024;
const px = Buffer.alloc(S * S * 4);

function set(x, y, r, g, b, a = 255) {
  const i = (y * S + x) * 4;
  px[i] = r;
  px[i + 1] = g;
  px[i + 2] = b;
  px[i + 3] = a;
}

function inRoundedRect(x, y, x0, y0, x1, y1, rad) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + rad, Math.min(x, x1 - rad));
  const cy = Math.max(y0 + rad, Math.min(y, y1 - rad));
  const dx = x - cx;
  const dy = y - cy;
  if (dx <= 0 || dy <= 0) return true;
  return dx * dx + dy * dy <= rad * rad;
}

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    if (inRoundedRect(x, y, 64, 64, 959, 959, 160)) {
      const t = y / S;
      set(x, y, 43 + Math.floor(t * 20), 72 + Math.floor(t * 30), 219);
    } else if (inRoundedRect(x, y, 64, 64, 959, 959, 190)) {
      set(x, y, 26, 32, 48, 120);
    }
  }
}

for (let y = 250; y < 430; y++) {
  for (let x = 260; x < 764; x++) {
    if (inRoundedRect(x, y, 260, 250, 763, 429, 24)) set(x, y, 240, 243, 250);
  }
}

for (let y = 560; y < 830; y++) {
  for (let x = 300; x < 724; x++) {
    if (inRoundedRect(x, y, 300, 560, 723, 829, 16)) set(x, y, 18, 20, 26);
  }
}
for (let y = 600; y < 790; y++) {
  for (let x = 560; x < 690; x++) {
    set(x, y, 90, 116, 245);
  }
}

const raw = Buffer.alloc(S * (S * 4 + 1));
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4);
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32 ? zlib.crc32(body) : crc32(body));
  return Buffer.concat([len, body, crc]);
}

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0);
ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8;
ihdr[9] = 6;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

fs.writeFileSync("app-icon.png", png);
console.log("app-icon.png scritto:", png.length, "byte");
