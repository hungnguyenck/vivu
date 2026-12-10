// Vẽ ảnh minh hoạ ra apps/mobile/assets/covers/<cảnh>-<màu>.jpg.
//   node scripts/covers/render.mjs     (cần Playwright và Chromium trên máy)
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// ESM không đọc NODE_PATH, nên nạp Playwright qua require.
const { chromium } = require('playwright');
import { palettes, scenes } from './scenes.mjs';

const OUT = 'apps/mobile/assets/covers';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 600, height: 400 } });
const names = [];
for (const [scene, draw] of Object.entries(scenes)) {
  for (const [pal, colors] of Object.entries(palettes)) {
    await page.setContent(`<html><body style="margin:0">${draw(colors)}</body></html>`);
    await page.screenshot({ path: `${OUT}/${scene}-${pal}.jpg`, type: 'jpeg', quality: 78, clip: { x: 0, y: 0, width: 600, height: 400 } });
    names.push(`${scene}-${pal}`);
  }
}
await browser.close();

// Bảng require() cho Metro: phải là đường dẫn tĩnh.
const lines = names.map((n) => `  '${n}': require('../../assets/covers/${n}.jpg'),`);
writeFileSync('apps/mobile/src/lib/cover-assets.ts',
  `// SINH TỰ ĐỘNG bởi scripts/covers/render.mjs, đừng sửa tay.\n/* eslint-disable @typescript-eslint/no-require-imports */\nexport const COVER_ASSETS: Record<string, number> = {\n${lines.join('\n')}\n};\n`);
console.log(`${names.length} ảnh vào ${OUT}`);
