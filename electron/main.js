const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, '../resources/logo_monster.jpeg'),
    title: 'Monster Gym',
    show: false
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.maximize();
  });
}

app.whenReady().then(async () => {
  // Inicializar DB (async — sql.js necesita cargar el WASM)
  const { initDb, closeDb: _closeDb } = require('./database/db');
  await initDb();

  // Cargar módulos DESPUÉS de que la DB esté lista
  const membresias = require('./modules/membresias');
  membresias.actualizarEstadosVencidos();

  // Registrar handlers IPC
  setupIPC();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  const { closeDb } = require('./database/db');
  closeDb();
  if (process.platform !== 'darwin') app.quit();
});

function setupIPC() {
  const empleados   = require('./modules/empleados');
  const socios      = require('./modules/socios');
  const membresias  = require('./modules/membresias');
  const visitas     = require('./modules/visitas');
  const corteCaja   = require('./modules/corteCaja');
  const huella      = require('./hardware/huella');
  const impresora   = require('./hardware/impresora');
  const mailer      = require('./email/mailer');

  // ── Empleados ──────────────────────────────────────────────
  ipcMain.handle('empleados:login',      (_, d) => empleados.login(d.usuario, d.password));
  ipcMain.handle('empleados:getAll',     ()    => empleados.getAll());
  ipcMain.handle('empleados:getById',    (_, id) => empleados.getById(id));
  ipcMain.handle('empleados:create',     (_, d) => empleados.create(d));
  ipcMain.handle('empleados:update',     (_, d) => empleados.update(d));
  ipcMain.handle('empleados:deactivate', (_, id) => empleados.deactivate(id));

  // ── Socios ─────────────────────────────────────────────────
  ipcMain.handle('socios:search',                (_, q)  => socios.search(q));
  ipcMain.handle('socios:getById',               (_, id) => socios.getById(id));
  ipcMain.handle('socios:getAll',                ()      => socios.getAll());
  ipcMain.handle('socios:create',                (_, d)  => socios.create(d));
  ipcMain.handle('socios:update',                (_, d)  => socios.update(d));
  ipcMain.handle('socios:saveHuella',            (_, d)  => socios.saveHuella(d.id_socio, Buffer.from(d.template, 'base64')));
  ipcMain.handle('socios:getAlertasVencimiento', ()      => socios.getAlertasVencimiento());
  ipcMain.handle('socios:deactivate',            (_, id) => socios.deactivate(id));

  // ── Membresías ─────────────────────────────────────────────
  ipcMain.handle('membresias:registrarPago',      (_, d)  => membresias.registrarPago(d));
  ipcMain.handle('membresias:historialPagos',     (_, id) => membresias.historialPagos(id));
  ipcMain.handle('membresias:calcularDescuento',  (_, id) => membresias.calcularDescuento(id));
  ipcMain.handle('membresias:cancelar',           (_, d)  => membresias.cancelar(d));
  ipcMain.handle('membresias:congelar',           (_, d)  => membresias.congelar(d));
  ipcMain.handle('membresias:descongelar',        (_, id) => membresias.descongelar(id));
  ipcMain.handle('membresias:getPrecios',         ()      => membresias.getPrecios());
  ipcMain.handle('membresias:actualizarPrecio',   (_, d)  => membresias.actualizarPrecio(d));
  ipcMain.handle('membresias:getPrecioActual',    (_, m)  => membresias.getPrecioActual(m));

  // ── Visitas ────────────────────────────────────────────────
  ipcMain.handle('visitas:registrar',          (_, d)  => visitas.registrar(d));
  ipcMain.handle('visitas:getDelDia',          ()      => visitas.getDelDia());
  ipcMain.handle('visitas:getContadorDia',     ()      => visitas.getContadorDia());
  ipcMain.handle('visitas:getHistorialSocio',  (_, d)  => visitas.getHistorialSocio(d.id_socio, d.limite));
  ipcMain.handle('visitas:getContadorMesSocio',(_, id) => visitas.getContadorMesSocio(id));
  ipcMain.handle('visitas:getReportePorFechas',(_, d)  => visitas.getReportePorFechas(d));

  // ── Corte de Caja ──────────────────────────────────────────
  ipcMain.handle('corte:existeHoy',       (_, id) => corteCaja.existeCorteHoy(id));
  ipcMain.handle('corte:calcularResumen', (_, id) => corteCaja.calcularResumen(id));
  ipcMain.handle('corte:realizar',        (_, d) => corteCaja.realizarCorte(d.id_empleado, d.forzar || false));
  ipcMain.handle('corte:getHistorico',    ()      => corteCaja.getHistorico());
  ipcMain.handle('corte:getById',         (_, id) => corteCaja.getById(id));

  // ── Impresora Térmica ──────────────────────────────────────
  ipcMain.handle('impresora:ticketPago',  (_, d) => impresora.imprimirTicketPago(d));
  ipcMain.handle('impresora:ticketCorte', (_, d) => impresora.imprimirCorte(d));

  // ── Huella Digital ─────────────────────────────────────────
  ipcMain.handle('huella:isConnected', () => huella.isConnected());
  ipcMain.handle('huella:capturar',    () => huella.capturar());
  ipcMain.handle('huella:verificar',   async (_, { templateCapturado }) => {
    const templates = socios.getAllHuellas();
    return huella.verificar(templateCapturado, templates);
  });

  // ── Email / SMTP ───────────────────────────────────────────
  ipcMain.handle('email:enviarCorte', (_, d)  => mailer.enviarCorte(d));
  ipcMain.handle('email:getConfig',   ()      => mailer.getConfig());
  ipcMain.handle('email:saveConfig',  (_, d)  => mailer.saveConfig(d));

  // ── Base de datos: respaldo ────────────────────────────────
  ipcMain.handle('db:backup', async () => {
    const { getDbPath } = require('./database/db');
    const dbPath = getDbPath();
    const fecha = new Date().toISOString().slice(0, 10);
    const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
      title: 'Guardar respaldo de base de datos',
      defaultPath: `monster_gym_backup_${fecha}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }]
    });
    if (canceled || !filePath) return { success: false, canceled: true };
    try {
      fs.copyFileSync(dbPath, filePath);
      return { success: true, filePath };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}
