// Costruisce il sito unico in dist/:
//   /         = Web App giocatori (app/, React)
//   /admin/   = pannello admin (admin/)
//   /studio/  = Studio (studio/public/)
//   /demo/    = Demo: l'app Flutter (mobile/) compilata per il web, la stessa che diventa Android/iOS
// Le API (/api/*) sono la funzione api/proxy.js (riusa studio/src/worker.js).
//
// Variabili facoltative:
//   SKIP_DEMO=1        non costruire la Demo (build più veloce)
//   DEMO_REQUIRED=1    se la Demo non si costruisce, fallisci la build (di default mette una pagina di avviso)
//   FLUTTER_VERSION    versione di Flutter da scaricare se non c'è (predefinita: quella di mobile/.metadata)
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'dist');
const run = (cmd, cwd = '.', env = process.env) => {
  console.log(`\n▶ ${cmd}  (${cwd})`);
  execSync(cmd, { cwd: join(root, cwd), stdio: 'inherit', env });
};
const has = (cmd) => { try { execSync(`command -v ${cmd}`, { stdio: 'ignore', shell: '/bin/sh' }); return true; } catch { return false; } };

for (const app of ['app', 'admin']) {
  run(existsSync(join(root, app, 'package-lock.json')) ? 'npm ci --no-audit --no-fund' : 'npm install --no-audit --no-fund', app);
  run('npm run build', app);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'app', 'dist'), out, { recursive: true });
cpSync(join(root, 'admin', 'dist'), join(out, 'admin'), { recursive: true });
cpSync(join(root, 'studio', 'public'), join(out, 'studio'), { recursive: true });

// ---------- Demo (Flutter web) ----------
const FLUTTER_VERSION = process.env.FLUTTER_VERSION || '3.50.1'; // = revisione in mobile/.metadata
const demoOut = join(out, 'demo');

function flutterBin() {
  if (has('flutter')) return 'flutter';
  // Su Vercel Flutter non c'è: lo scarichiamo da GitHub (la prima volta ~2-4 minuti).
  const sdk = join(root, '.flutter-sdk');
  if (!existsSync(join(sdk, 'bin', 'flutter'))) {
    if (!has('unzip') && has('dnf')) run('dnf install -y unzip xz which');
    rmSync(sdk, { recursive: true, force: true });
    run(`git clone --depth 1 --branch ${FLUTTER_VERSION} https://github.com/flutter/flutter.git .flutter-sdk`);
  }
  return join(sdk, 'bin', 'flutter');
}

function buildDemo() {
  const flutter = flutterBin();
  const env = { ...process.env, CI: 'true', FLUTTER_SUPPRESS_ANALYTICS: 'true', PUB_CACHE: join(root, '.pub-cache') };
  run(`"${flutter}" config --no-analytics --enable-web`, 'mobile', env);
  run(`"${flutter}" pub get`, 'mobile', env);
  // --no-web-resources-cdn: motore grafico (CanvasKit) dentro il sito, nessuna dipendenza da CDN esterni
  run(`"${flutter}" build web --release --base-href /demo/ --no-web-resources-cdn`, 'mobile', env);
  cpSync(join(root, 'mobile', 'build', 'web'), demoOut, { recursive: true });
}

function demoPlaceholder(reason) {
  mkdirSync(demoOut, { recursive: true });
  writeFileSync(join(demoOut, 'index.html'), `<!doctype html><html lang="it"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Demo non disponibile</title>
<body style="font-family:system-ui,sans-serif;max-width:34rem;margin:15vh auto;padding:0 1.2rem;line-height:1.5">
<h1>Demo non disponibile</h1><p>In questa pubblicazione la Demo (app Flutter) non è stata costruita: ${reason}.</p>
<p>Guarda il log della build su Vercel. <a href="/">Web App</a> · <a href="/admin/">Admin</a> · <a href="/studio/">Studio</a></p>
</body></html>\n`);
}

if (process.env.SKIP_DEMO === '1') {
  demoPlaceholder('SKIP_DEMO=1');
} else {
  try {
    buildDemo();
  } catch (e) {
    console.error('\n✗ Demo Flutter non costruita:', e.message);
    if (process.env.DEMO_REQUIRED === '1') process.exit(1);
    demoPlaceholder('errore durante la build Flutter');
  }
}

console.log('\n✓ Sito pronto in dist/  (/, /admin/, /studio/, /demo/)');
