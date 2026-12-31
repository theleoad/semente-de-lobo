// Cuts the pieces out of arte/originais and embeds them, with the font in arte/fonte, in ../index.html. Needs ffmpeg. Run: node arte/cut.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
// file, box [left, top, right, bottom], longest side in pixels, spot = where the number goes (pixels of the original)
const PIECES = {
  wolf: ['lobo.webp', [300, 60, 1450, 1260], 560],
  den: ['pecas.webp', [100, 320, 476, 600], 240, [329, 472]],
  fruit: ['lobeira.webp', [130, 235, 800, 1062], 240, [466, 765]],
  eaten: ['lobeira.webp', [975, 245, 1645, 1072], 240, [1310, 775]],
  plant: ['pecas.webp', [1365, 215, 1675, 630], 240],
  burnt: ['pecas.webp', [145, 690, 395, 1122], 240],
  fence: ['pecas.webp', [912, 822, 1312, 1108], 240],
  tuft: ['lobo-serio.webp', [1042, 955, 1215, 1204], 160], // the grass at the feet of the first wolf
  paw: ['pecas.webp', [1380, 770, 1660, 1118], 160],
  title: ['titulo.webp', [110, 235, 1720, 1025], 700],
  tree: ['cenario.webp', [100, 190, 615, 640], 160],
  ipe: ['cenario.webp', [700, 180, 1115, 655], 160],
  buriti: ['cenario.webp', [1220, 180, 1660, 670], 160],
  rocks: ['cenario.webp', [120, 885, 560, 1110], 160],
  mound: ['cenario.webp', [735, 745, 1030, 1140], 160],
  log: ['cenario.webp', [1155, 885, 1685, 1130], 160],
  frame: ['moldura.webp', [0, 0, 1792, 1344], 1100] // kept whole: the page slices it in nine, see .page::after
};
const PAPER = 244; // the darkest channel of the white paper is above this; the cream ink is below
const run = (args, input) => execFileSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 1e9 });

const images = {}, art = {};
function load(file) {
  if (!images[file]) {
    const src = path.join(__dirname, 'originais', file);
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
    images[file] = { w, h, px: run(['-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']) };
  }
  return images[file];
}

// The title came without the purple flower, so the one on the lobeira is copied onto its last O
{
  const from = load('lobeira.webp'), to = load('titulo.webp'), size = .82, [cx, cy] = [642, 350], [tx, ty] = [1602, 566];
  for (let y = -90; y < 100; y++) for (let x = -95; x < 95; x++) {
    const a = Math.round(cx + x / size), b = Math.round(cy + y / size), i = (b * from.w + a) * 3, j = ((ty + y) * to.w + tx + x) * 3;
    if (a < 530 || a > 755 || b < 240 || b > 456 || (b > 403 && a < 612) || (b > 425 && Math.abs(a - 650) > (460 - b) * .7)) continue; // the flower only, not its stem
    if (Math.min(from.px[i], from.px[i + 1], from.px[i + 2]) < PAPER) from.px.copy(to.px, j, i, i + 3);
  }
}

for (const [name, [file, box, longest, spot]] of Object.entries(PIECES)) {
  const { w: W, px } = load(file), ink = (x, y) => { const i = (y * W + x) * 3; return Math.min(px[i], px[i + 1], px[i + 2]) < PAPER; };
  // Trim the box to rows and columns with real ink, not single specks
  let [x0, y0, x1, y1] = box;
  const col = x => { let n = 0; for (let y = y0; y < y1; y++) n += ink(x, y); return n > 3; };
  const row = y => { let n = 0; for (let x = x0; x < x1; x++) n += ink(x, y); return n > 3; };
  if (name !== 'frame') { while (!col(x0)) x0++; while (!col(x1 - 1)) x1--; while (!row(y0)) y0++; while (!row(y1 - 1)) y1--; }
  const scale = longest / Math.max(x1 - x0, y1 - y0), w = Math.round((x1 - x0) * scale), h = Math.round((y1 - y0) * scale), out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // average of the inked pixels, see-through where paper wins
    let n = 0, all = 0; const sum = [0, 0, 0];
    for (let b = Math.floor(y0 + y / scale); b < Math.min(y1, y0 + (y + 1) / scale); b++) for (let a = Math.floor(x0 + x / scale); a < Math.min(x1, x0 + (x + 1) / scale); a++) {
      all++;
      if (ink(a, b)) { n++; for (let k = 0; k < 3; k++) sum[k] += px[(b * W + a) * 3 + k]; }
    }
    if (n * 2 >= all) { for (let k = 0; k < 3; k++) out[(y * w + x) * 4 + k] = sum[k] / n; out[(y * w + x) * 4 + 3] = 255; }
  }
  // Drop stray specks: patches of ink too small to be part of a drawing
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || !out[s * 4 + 3]) continue;
    const patch = [s];
    seen[s] = 1;
    for (let i = 0; i < patch.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = patch[i] % w + dx, y = Math.floor(patch[i] / w) + dy, q = y * w + x;
      if (x >= 0 && y >= 0 && x < w && y < h && !seen[q] && out[q * 4 + 3]) { seen[q] = 1; patch.push(q); }
    }
    if (patch.length < 9) for (const q of patch) out[q * 4 + 3] = 0;
  }
  const png = run(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', '-', '-filter_complex',
    `split[a][b];[a]palettegen=max_colors=${name === 'title' ? 96 : 32}:reserve_transparent=1[p];[b][p]paletteuse=dither=none`, '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', '-'], out);
  art[name] = { w, h, spot: spot && [+((spot[0] - x0) / (x1 - x0)).toFixed(3), +((spot[1] - y0) / (y1 - y0)).toFixed(3)], src: 'data:image/png;base64,' + png.toString('base64') };
  console.log(name.padEnd(6), `${w}x${h}`, (png.length / 1024).toFixed(1) + ' KB');
}
const page = path.join(__dirname, '../index.html'), html = fs.readFileSync(page, 'utf8'), mark = /(<script id="art">)[\s\S]*?(<\/script>)/;
if (!mark.test(html)) throw new Error('no art block in index.html');
const font = /(<style id="font">)[\s\S]*?(<\/style>)/, woff = fs.readFileSync(path.join(__dirname, 'fonte/grandstander.woff2')).toString('base64');
if (!font.test(html)) throw new Error('no font block in index.html');
const withFont = html.replace(font, (_, a, b) => `${a}\n  /* Grandstander, SIL Open Font License, see arte/fonte/OFL.txt. Put here by arte/cut.js */\n  @font-face { font-family: Grandstander; font-weight: 400 800; src: url(data:font/woff2;base64,${woff}) format('woff2'); }\n${b}`);
fs.writeFileSync(page, withFont.replace(mark, (_, a, b) => `${a}\n// Made by arte/cut.js. Do not edit by hand.\nconst ART = {\n${Object.entries(art).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n')}\n};\n${b}`));
