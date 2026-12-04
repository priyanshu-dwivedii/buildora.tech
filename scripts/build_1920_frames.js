const fs = require('fs');
const path = require('path');
const sharp = require('d:/AntiG Projects/Portfolio/bazil-rebuild/node_modules/sharp');

const srcDir = 'd:/AntiG Projects/Portfolio/frames';
const outDirs = [
  'd:/AntiG Projects/Portfolio/frames-1920',
  'd:/AntiG Projects/Portfolio/bazil-rebuild/frames-1920'
];
for (const d of outDirs) fs.mkdirSync(d, { recursive: true });

const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.webp')).sort();
let idx = 0;

async function worker() {
  while (idx < files.length) {
    const f = files[idx++];
    const buf = await sharp(path.join(srcDir, f))
      .resize(1920, null, { withoutEnlargement: true })
      .webp({ quality: 72 })
      .toBuffer();
    for (const d of outDirs) {
      fs.writeFileSync(path.join(d, f), buf);
    }
  }
}

(async () => {
  await Promise.all(Array.from({ length: 8 }, worker));
  const total = files.reduce((s, f) => s + fs.statSync(path.join(outDirs[0], f)).size, 0);
  const meta = await sharp(path.join(outDirs[0], '000.webp')).metadata();
  console.log('FRAMES_1920:', files.length, 'dim:', meta.width + 'x' + meta.height, 'totalMB:', (total / 1048576).toFixed(2));
})();
