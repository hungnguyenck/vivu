// Bản web cần file worker của maplibre-gl ở một đường dẫn tĩnh, vì Metro không đóng gói được worker.
// Chép node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs vào public/maplibre/ (Expo phục vụ thư mục public/).
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const dist = dirname(require.resolve('maplibre-gl/package.json'));
const outDir = join(here, '..', 'public', 'maplibre');
mkdirSync(outDir, { recursive: true });
copyFileSync(join(dist, 'dist', 'maplibre-gl-worker.mjs'), join(outDir, 'maplibre-gl-worker.mjs'));
console.log('maplibre worker -> public/maplibre/maplibre-gl-worker.mjs');
