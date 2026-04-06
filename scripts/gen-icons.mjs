import sharp from 'sharp';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pub = join(__dirname, '..', 'public');

function makeSvg(size) {
  const s = Math.round(size * 0.3);
  const sw = Math.round(size * 0.04);
  const blur = Math.round(size * 0.02);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#050510"/>
  <g transform="translate(${size/2},${size/2})" stroke="#00f0ff" stroke-width="${sw}" fill="none" filter="url(#g)">
    <polygon points="0,${-s} ${Math.round(s*0.7)},${s} 0,${Math.round(s*0.5)} ${-Math.round(s*0.7)},${s}"/>
  </g>
  <defs><filter id="g"><feGaussianBlur stdDeviation="${blur}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
</svg>`;
}

for (const size of [192, 512]) {
  await sharp(Buffer.from(makeSvg(size)))
    .png()
    .toFile(join(pub, `icon-${size}.png`));
  console.log(`Generated icon-${size}.png`);
}
