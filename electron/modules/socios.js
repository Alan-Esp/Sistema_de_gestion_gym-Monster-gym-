const { queryAll, queryGet, queryRun } = require('../database/db');

const sociosModule = {
  search(query) {
    const term = `%${query}%`;
    return queryAll(`
      SELECT s.*,
        m.estado      AS membresia_estado,
        m.modalidad   AS membresia_modalidad,
        m.fecha_vencimiento,
        m.id_membresia
      FROM socios s
      LEFT JOIN membresias m ON m.id_membresia = (
        SELECT id_membresia FROM membresias
        WHERE id_socio = s.id_socio
        ORDER BY fecha_inicio DESC LIMIT 1
      )
      WHERE s.activo = 1 AND (
        s.nombre_completo LIKE ? OR CAST(s.id_socio AS TEXT) LIKE ?
      )
      ORDER BY s.nombre_completo
      LIMIT 50
    `, [term, term]);
  },

  getById(id_socio) {
    return queryGet(`
      SELECT s.*,
        m.estado      AS membresia_estado,
        m.modalidad   AS membresia_modalidad,
        m.fecha_vencimiento,
        m.fecha_inicio,
        m.monto_pagado,
        m.meses_consecutivos,
        m.id_membresia
      FROM socios s
      LEFT JOIN membresias m ON m.id_membresia = (
        SELECT id_membresia FROM membresias
        WHERE id_socio = s.id_socio
        ORDER BY fecha_inicio DESC LIMIT 1
      )
      WHERE s.id_socio = ?
    `, [id_socio]);
  },

  getAll() {
    return queryAll(`
      SELECT s.*,
        m.estado      AS membresia_estado,
        m.modalidad   AS membresia_modalidad,
        m.fecha_vencimiento,
        m.id_membresia
      FROM socios s
      LEFT JOIN membresias m ON m.id_membresia = (
        SELECT id_membresia FROM membresias
        WHERE id_socio = s.id_socio
        ORDER BY fecha_inicio DESC LIMIT 1
      )
      WHERE s.activo = 1
      ORDER BY s.nombre_completo
    `);
  },

  create({ nombre_completo, telefono, foto_perfil }) {
    const result = queryRun(
      'INSERT INTO socios (nombre_completo, telefono, foto_perfil) VALUES (?, ?, ?)',
      [nombre_completo, telefono || null, foto_perfil || null]
    );
    return { success: true, id_socio: result.lastInsertRowid };
  },

  update({ id_socio, nombre_completo, telefono, foto_perfil }) {
    queryRun(
      'UPDATE socios SET nombre_completo=?, telefono=?, foto_perfil=? WHERE id_socio=?',
      [nombre_completo, telefono || null, foto_perfil || null, id_socio]
    );
    return { success: true };
  },

  saveHuella(id_socio, huellaTemplate) {
    queryRun('UPDATE socios SET huella_template = ? WHERE id_socio = ?', [huellaTemplate, id_socio]);
    return { success: true };
  },

  getAllHuellas() {
    return queryAll(
      'SELECT id_socio, huella_template FROM socios WHERE activo = 1 AND huella_template IS NOT NULL'
    );
  },

  getAlertasVencimiento() {
    return queryAll(`
      SELECT s.id_socio, s.nombre_completo, m.fecha_vencimiento, m.estado,
        CAST(julianday(m.fecha_vencimiento) - julianday(date('now')) AS REAL) AS dias_restantes
      FROM socios s
      JOIN membresias m ON m.id_membresia = (
        SELECT id_membresia FROM membresias
        WHERE id_socio = s.id_socio
        ORDER BY fecha_inicio DESC LIMIT 1
      )
      WHERE s.activo = 1
        AND m.estado IN ('activa','congelada')
        AND julianday(m.fecha_vencimiento) - julianday(date('now')) <= 3
      ORDER BY dias_restantes ASC
    `);
  },

  deactivate(id_socio) {
    queryRun('UPDATE socios SET activo = 0 WHERE id_socio = ?', [id_socio]);
    return { success: true };
  }
};

module.exports = sociosModule;
