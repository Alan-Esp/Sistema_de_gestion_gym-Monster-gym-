const path = require('path');
const fs = require('fs');

let db = null;
let SQL = null;

const getDbPath = () => {
  try {
    const { app } = require('electron');
    return path.join(app.getPath('userData'), 'monster_gym.db');
  } catch {
    return path.join(__dirname, '../../monster_gym.db');
  }
};

const getDb = () => {
  if (db) return db;
  throw new Error('DB no inicializada. Llamar a initDb() primero.');
};

const initDb = async () => {
  if (db) return db;

  const initSqlJs = require('sql.js');
  const sqlJsDir = path.dirname(require.resolve('sql.js'));
  SQL = await initSqlJs({
    locateFile: (file) => path.join(sqlJsDir, file)
  });

  const dbPath = getDbPath();
  let data = null;

  if (fs.existsSync(dbPath)) {
    data = fs.readFileSync(dbPath);
  }

  db = data ? new SQL.Database(data) : new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run('PRAGMA journal_mode = WAL;');

  // Guardar automáticamente cada vez que se modifica
  const origRun = db.run.bind(db);
  db._run = origRun;
  db.run = (sql, params) => {
    const result = origRun(sql, params);
    saveDb();
    return result;
  };

  const { createSchema, runMigrations, seedData } = require('./schema');
  createSchema(db);
  runMigrations(db);
  seedData(db);

  console.log('[DB] Base de datos inicializada en:', dbPath);
  return db;
};

const saveDb = () => {
  if (!db) return;
  try {
    const dbPath = getDbPath();
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
  } catch (err) {
    console.error('[DB] Error al guardar:', err.message);
  }
};

const closeDb = () => {
  if (db) {
    saveDb();
    db.close();
    db = null;
  }
};

// Helper: ejecutar SELECT y devolver array de objetos
const queryAll = (sql, params = []) => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
};

// Helper: ejecutar SELECT y devolver primer resultado
const queryGet = (sql, params = []) => {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
};

// Helper: ejecutar INSERT/UPDATE/DELETE y devolver lastInsertRowid
const queryRun = (sql, params = []) => {
  db._run(sql, params);
  const result = db.exec('SELECT last_insert_rowid() as id');
  const lastId = result.length > 0 ? result[0].values[0][0] : null;
  saveDb();
  return { lastInsertRowid: lastId };
};

module.exports = { initDb, getDb, closeDb, queryAll, queryGet, queryRun, getDbPath };
