import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(process.argv[2] ?? join(root, 'out'));
const basePath = process.env.SPORTCARS_PAGES_BASE_PATH ?? '/SportCars';

if (basePath && !/^\/[A-Za-z0-9._-]+$/.test(basePath)) {
  throw new Error('SPORTCARS_PAGES_BASE_PATH must be empty or a single URL path segment.');
}

const stage = await mkdtemp(join(tmpdir(), 'sportcars-pages-'));
const featured = JSON.parse(await readFile(join(root, 'src/lib/catalog-content.json'), 'utf8'));

try {
  for (const name of ['src', 'tsconfig.json', 'package.json', 'next-env.d.ts']) {
    await cp(join(root, name), join(stage, name), { recursive: true });
  }
  await symlink(join(root, 'node_modules'), join(stage, 'node_modules'), 'junction');

  // Pages serves files, so the export uses the checked-in catalog and client-side UI.
  for (const name of ['src/app/api', 'src/app/orders', 'src/lib/db.ts', 'src/lib/orders.ts']) {
    await rm(join(stage, name), { recursive: true });
  }
  await writeFile(join(stage, 'src/lib/storefront.ts'), `
import { cars } from './catalog';
export async function getStorefront() { return cars; }
export function demoCheckoutEnabled() { return false; }
`);

  for (const route of ['page.tsx', 'cart/page.tsx', 'cars/[slug]/page.tsx']) {
    const file = join(stage, 'src/app', route);
    const input = await readFile(file, 'utf8');
    await writeFile(file, input.replace(/^export const dynamic = 'force-dynamic';\r?\n/m, ''));
  }
  const carParams = featured.map(({ slug }) => ({ slug }));
  const detail = join(stage, 'src/app/cars/[slug]/page.tsx');
  await writeFile(detail, `\nexport function generateStaticParams() { return ${JSON.stringify(carParams)}; }\n`, { flag: 'a' });
  const accessories = join(stage, 'src/app/accessories/[section]/page.tsx');
  await writeFile(accessories, '\nexport function generateStaticParams() { return Object.keys(sections).map(section => ({ section })); }\n', { flag: 'a' });

  const publicDir = join(root, 'public');
  for (const url of new Set(featured.flatMap(({ photos, videos = [] }) => [...photos, ...videos]))) {
    const source = resolve(publicDir, `.${url}`);
    const path = relative(publicDir, source);
    if (!path.startsWith(`cars${sep}`)) throw new Error(`Invalid gallery asset: ${url}`);
    const target = join(stage, 'public', path);
    await mkdir(dirname(target), { recursive: true });
    await cp(source, target);
  }

  await writeFile(join(stage, 'next.config.mjs'), `export default ${JSON.stringify({
    output: 'export',
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }, null, 2)};\n`);

  execFileSync(process.execPath, [join(stage, 'node_modules/next/dist/bin/next'), 'build'], {
    cwd: stage,
    env: { ...process.env, NEXT_PUBLIC_BASE_PATH: basePath, NEXT_TELEMETRY_DISABLED: '1' },
    stdio: 'inherit',
  });

  await writeFile(join(stage, 'out/.nojekyll'), '');
  await mkdir(destination, { recursive: true });
  await cp(join(stage, 'out'), destination, { recursive: true });
  console.log(`GitHub Pages export: ${destination}`);
} finally {
  await rm(stage, { recursive: true, force: true });
}
