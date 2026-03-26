const { queryAll, queryGet, queryRun } = require('../database/db');

const visitasModule = {
  registrar({ id_socio, metodo_acceso, id_empleado }) {
    const result = queryRun(
      'INSERT INTO visitas (id_socio, metodo_acceso, id_empleado) VALUES (?, ?, ?)',
      [id_socio, metodo_acceso, id_empleado || null]
    );
    return { success: true, id_visita: result.lastInsertRowid };
  },

  getDelDia() {
    return queryAll(`
      SELECT v.*, s.nombre_completo
      FROM visitas v
      JOIN socios s ON s.id_socio = v.id_socio
      WHERE date(v.fecha_hora) = date('now','localtime')
      ORDER BY v.fecha_hora DESC
    `);
  },

  getContadorDia() {
    const row = queryGet(`SELECT COUNT(*) AS total FROM visitas WHERE date(fecha_hora) = date('now','localtime')`);
    return row ? row.total : 0;
  },

  getHistorialSocio(id_socio, limite = 30) {
    return queryAll(
      'SELECT * FROM visitas WHERE id_socio = ? ORDER BY fecha_hora DESC LIMIT ?',
      [id_socio, limite]
    );
  },

  getContadorMesSocio(id_socio) {
    const row = queryGet(`
      SELECT COUNT(*) AS total FROM visitas
      WHERE id_socio = ?
        AND strftime('%Y-%m', fecha_hora) = strftime('%Y-%m', 'now', 'localtime')
    `, [id_socio]);
    return row ? row.total : 0;
  },

  getReportePorFechas({ fecha_inicio, fecha_fin }) {
    return queryAll(`
      SELECT v.*, s.nombre_completo
      FROM visitas v
      JOIN socios s ON s.id_socio = v.id_socio
      WHERE date(v.fecha_hora) BETWEEN ? AND ?
      ORDER BY v.fecha_hora DESC
    `, [fecha_inicio, fecha_fin]);
  }
};

module.exports = visitasModule;
