// Orquestador de desarrollo — funciona en PowerShell y cmd sin dependencias del shell
const { spawn } = require('child_process');
const waitOn = require('wait-on');
const path = require('path');

const root = path.join(__dirname, '..');
const isWin = process.platform === 'win32';

function run(cmd, args, env = {}) {
  return spawn(cmd, args, {
    cwd: root,
    stdio: 'inherit',
    shell: isWin,  // en Windows necesita shell para resolver .cmd
    env: { ...process.env, ...env }
  });
}

// 1. Iniciar Vite
console.log('[dev] Iniciando Vite...');
const vite = run('npx', ['vite']);

// 2. Esperar que Vite esté listo y luego iniciar Electron
waitOn({ resources: ['http://localhost:5173'], timeout: 60000 }, (err) => {
  if (err) {
    console.error('[dev] Vite no respondió:', err.message);
    vite.kill();
    process.exit(1);
  }
  console.log('[dev] Vite OK — iniciando Electron...');
  const electron = run('npx', ['electron', '.'], { NODE_ENV: 'development' });
  electron.on('close', () => { vite.kill(); process.exit(0); });
});

process.on('SIGINT', () => { vite.kill(); process.exit(0); });
