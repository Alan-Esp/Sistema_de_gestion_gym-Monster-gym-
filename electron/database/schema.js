// Esquema completo de la base de datos Monster Gym
const createSchema = (db) => {
  db._run(`
    CREATE TABLE IF NOT EXISTS empleados (
      id_empleado   INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre        TEXT    NOT NULL,
      usuario       TEXT    UNIQUE NOT NULL,
      password_hash TEXT    NOT NULL,
      rol           TEXT    NOT NULL,
      activo        INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS socios (
      id_socio        INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_completo TEXT    NOT NULL,
      telefono        TEXT,
      fecha_registro  TEXT    NOT NULL DEFAULT (date('now')),
      huella_template BLOB,
      foto_perfil     TEXT,
      activo          INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS membresias (
      id_membresia        INTEGER PRIMARY KEY AUTOINCREMENT,
      id_socio            INTEGER NOT NULL,
      modalidad           TEXT    NOT NULL,
      monto_pagado        REAL    NOT NULL,
      fecha_inicio        TEXT    NOT NULL,
      fecha_vencimiento   TEXT    NOT NULL,
      estado              TEXT    NOT NULL DEFAULT 'activa',
      meses_consecutivos  INTEGER NOT NULL DEFAULT 0,
      descuento_aplicado  INTEGER NOT NULL DEFAULT 0,
      id_empleado         INTEGER,
      fecha_congelamiento TEXT,
      fecha_max_descongelar TEXT,
      fecha_pago          TEXT    NOT NULL DEFAULT (date('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS visitas (
      id_visita      INTEGER  PRIMARY KEY AUTOINCREMENT,
      id_socio       INTEGER  NOT NULL,
      fecha_hora     TEXT     NOT NULL DEFAULT (datetime('now','localtime')),
      metodo_acceso  TEXT     NOT NULL,
      id_empleado    INTEGER
    );

    CREATE TABLE IF NOT EXISTS corte_caja (
      id_corte      INTEGER  PRIMARY KEY AUTOINCREMENT,
      fecha         TEXT     NOT NULL DEFAULT (date('now')),
      id_empleado   INTEGER  NOT NULL,
      total_cobrado REAL     NOT NULL DEFAULT 0,
      num_pagos     INTEGER  NOT NULL DEFAULT 0,
      detalle_json  TEXT     NOT NULL DEFAULT '{}',
      hora_cierre   TEXT     NOT NULL DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS precios_config (
      id                  INTEGER PRIMARY KEY,
      modalidad           TEXT    UNIQUE NOT NULL,
      precio              REAL    NOT NULL,
      actualizado_por     INTEGER,
      fecha_actualizacion TEXT    DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS config_sistema (
      clave TEXT PRIMARY KEY,
      valor TEXT
    );

    -- FUTURO MÓDULO POS — preparado para versión futura
    -- TODO: Activar módulo POS en versión futura
    CREATE TABLE IF NOT EXISTS productos (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre    TEXT    NOT NULL,
      precio    REAL    NOT NULL,
      stock     INTEGER NOT NULL DEFAULT 0,
      categoria TEXT,
      activo    INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS ventas_productos (
      id              INTEGER  PRIMARY KEY AUTOINCREMENT,
      id_producto     INTEGER  NOT NULL,
      cantidad        INTEGER  NOT NULL,
      precio_unitario REAL     NOT NULL,
      id_empleado     INTEGER,
      fecha           TEXT     NOT NULL DEFAULT (datetime('now','localtime'))
    );
  `);
};

const runMigrations = (db) => {
  // Agrega fecha_pago si no existe (bases de datos anteriores)
  const info = db.exec("PRAGMA table_info(membresias)");
  const cols = info[0] ? info[0].values.map(r => r[1]) : [];
  if (!cols.includes('fecha_pago')) {
    db._run(`ALTER TABLE membresias ADD COLUMN fecha_pago TEXT`);
    db._run(`UPDATE membresias SET fecha_pago = fecha_inicio`);
  }
};

const seedData = (db) => {
  const bcrypt = require('bcryptjs');
  const { queryGet, queryRun } = require('./db');

  // Admin inicial: sergio / maxpug123
  const adminExists = queryGet('SELECT id_empleado FROM empleados WHERE usuario = ?', ['sergio']);
  if (!adminExists) {
    const hash = bcrypt.hashSync('maxpug123', 10);
    queryRun(
      `INSERT INTO empleados (nombre, usuario, password_hash, rol) VALUES (?, ?, ?, 'admin')`,
      ['Sergio', 'sergio', hash]
    );
  }

  // Precios iniciales
  const preciosExist = queryGet('SELECT id FROM precios_config LIMIT 1');
  if (!preciosExist) {
    queryRun('INSERT INTO precios_config (id, modalidad, precio) VALUES (1, ?, ?)', ['mensual', 300]);
    queryRun('INSERT INTO precios_config (id, modalidad, precio) VALUES (2, ?, ?)', ['quincenal', 180]);
    queryRun('INSERT INTO precios_config (id, modalidad, precio) VALUES (3, ?, ?)', ['semanal', 120]);
  }
};

module.exports = { createSchema, runMigrations, seedData };
