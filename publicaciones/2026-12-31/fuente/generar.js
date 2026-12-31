// Regenera las imágenes y el video. Uso: node generar.js (requiere ffmpeg)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const out = path.join(__dirname, '..');
const FPS = 30;
const FRAMES = 375;
const WORKERS = 4;

async function openPage(browser, file, height) {
  const p = await browser.newPage({ viewport: { width: 1080, height } });
  await p.goto(pathToFileURL(path.join(__dirname, file)).href);
  await p.evaluate(async () => { await document.fonts.ready; });
  await p.waitForTimeout(300);
  return p;
}

async function main() {
  // Los fotogramas quedan en la carpeta temporal del sistema.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anuncio-'));
  const browser = await chromium.launch();
  try {
    const images = await openPage(browser, 'imagenes.html', 1350);
    for (const el of await images.$$('.f')) {
      const name = (await el.getAttribute('id')) + '.jpg';
      await el.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 95 });
    }
    await Promise.all([...Array(WORKERS).keys()].map(async (w) => {
      const v = await openPage(browser, 'video.html', 1920);
      for (let f = w; f < FRAMES; f += WORKERS) {
        await v.evaluate((t) => { tl.time(t); }, f / FPS);
        const frame = String(f).padStart(4, '0') + '.jpg';
        await v.screenshot({ path: path.join(tmp, frame), type: 'jpeg', quality: 95 });
      }
    }));
  } finally {
    await browser.close();
  }
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'),
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
    '-movflags', '+faststart', path.join(out, 'video-tiktok-reel.mp4'),
  ]);
}

main().catch((e) => { console.error(e); process.exit(1); });
