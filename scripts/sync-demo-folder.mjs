import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DEMO_DIR = path.join(ROOT_DIR, 'klikcuti-demo')

const COPY_DIRS = ['src', 'public']
const COPY_FILES = [
  'index.html',
  'vite.config.js',
  'vercel.json',
  '.oxlintrc.json',
  'package-lock.json'
]

function ensureEmptyCleanTarget(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true })
  const preserve = new Set(['.vercel', 'node_modules', 'dist'])
  for (const entry of fs.readdirSync(dirPath)) {
    if (preserve.has(entry)) continue
    fs.rmSync(path.join(dirPath, entry), { recursive: true, force: true })
  }
}

function main() {
  ensureEmptyCleanTarget(DEMO_DIR)

  for (const dir of COPY_DIRS) {
    const srcPath = path.join(ROOT_DIR, dir)
    if (fs.existsSync(srcPath)) {
      fs.cpSync(srcPath, path.join(DEMO_DIR, dir), { recursive: true })
    }
  }

  for (const file of COPY_FILES) {
    const srcPath = path.join(ROOT_DIR, file)
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(DEMO_DIR, file))
    }
  }

  const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'))
  const demoPkg = {
    name: 'klikcuti-demo',
    private: true,
    version: rootPkg.version || '0.0.0',
    type: rootPkg.type || 'module',
    scripts: {
      dev: 'vite --mode demo',
      build: 'vite build --mode demo',
      lint: 'oxlint --no-ignore src',
      preview: 'vite preview'
    },
    dependencies: rootPkg.dependencies || {},
    devDependencies: rootPkg.devDependencies || {}
  }
  fs.writeFileSync(path.join(DEMO_DIR, 'package.json'), JSON.stringify(demoPkg, null, 2) + '\n')

  const demoEnvContent = [
    'VITE_DEMO_MODE=true',
    'VITE_SUPABASE_OFFLINE=true',
    'VITE_SUPABASE_URL=',
    'VITE_SUPABASE_ANON_KEY=',
    'VITE_SUPABASE_PUBLISHABLE_KEY='
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(DEMO_DIR, '.env'), demoEnvContent)
  fs.writeFileSync(path.join(DEMO_DIR, '.env.demo'), demoEnvContent)

  const demoGitignore = [
    'node_modules/',
    'dist/',
    '.vercel',
    '*.local',
    '*.log'
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(DEMO_DIR, '.gitignore'), demoGitignore)

  const demoVercelignore = [
    'node_modules',
    'dist',
    '.vercel',
    '*.local'
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(DEMO_DIR, '.vercelignore'), demoVercelignore)

  const demoReadme = [
    '# KlikCuti Versi Demo',
    '',
    'Folder terpisah khusus untuk **KlikCuti Versi Demo** (`https://klikcuti-demo.vercel.app`).',
    '',
    '- Berjalan 100% dalam **Mode Demo Offline** menggunakan dataset fiktif (`src/lib/demoData.js`) dan penyimpanan lokal browser (`klikcuti_demo_*`).',
    '- Tidak berisi kredensial database Supabase maupun gateway WhatsApp produksi.',
    '- Terhubung langsung ke project Vercel `klikcuti-demo`.',
    '',
    '## Perintah Umum',
    '',
    '- Jalankan lokal: `npm run dev`',
    '- Build lokal: `npm run build`',
    '- Deploy ke Vercel demo: `vercel --prod --yes` (dijalankan di dalam folder `klikcuti-demo`)',
    '- Sinkronisasi ulang kode terbaru dari folder utama: jalankan `npm run sync:demo` di folder root `klikcuti`.'
  ].join('\n') + '\n'
  fs.writeFileSync(path.join(DEMO_DIR, 'README.md'), demoReadme)

  console.log(`Synced KlikCuti Demo folder at: ${DEMO_DIR}`)
}

main()
