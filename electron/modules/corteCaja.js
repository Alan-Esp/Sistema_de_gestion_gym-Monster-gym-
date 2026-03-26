const { queryAll, queryGet, queryRun } = require('../database/db');

const corteCajaModule = {
  existeCorteHoy(id_empleado) {
    const row = queryGet(
      `SELECT id_corte FROM corte_caja WHERE id_empleado = ? AND date(hora_cierre) = date('now','localtime')`,
      [id_empleado]
    );
    return !!row;
  },

  calcularResumen(id_empleado) {
    const pagos = queryAll(`
      SELECT m.modalidad, m.monto_pagado, m.id_membresia, s.nombre_completo, m.fecha_inicio
      FROM membresias m
      JOIN socios s ON s.id_socio = m.id_socio
      WHERE m.id_empleado = ? AND COALESCE(m.fecha_pago, m.fecha_inicio) = date('now','localtime')
      ORDER BY m.id_membresia ASC
    `, [id_empleado]);

    const desglose = { mensual: 0, quincenal: 0, semanal: 0 };
    let total = 0;
    pagos.forEach(p => {
      desglose[p.modalidad] = (desglose[p.modalidad] || 0) + 1;
      total += p.monto_pagado;
    });

    return { total_cobrado: total, num_pagos: pagos.length, desglose, pagos };
  },

  realizarCorte(id_empleado, forzar = false) {
    if (!forzar && corteCajaModule.existeCorteHoy(id_empleado)) {
      return { success: false, error: 'Ya se realizó un corte hoy para este empleado' };
    }
    const resumen = corteCajaModule.calcularResumen(id_empleado);
    const detalleJson = JSON.stringify({ desglose: resumen.desglose, pagos: resumen.pagos });

    const result = queryRun(
      `INSERT INTO corte_caja (id_empleado, total_cobrado, num_pagos, detalle_json, fecha)
       VALUES (?, ?, ?, ?, date('now','localtime'))`,
      [id_empleado, resumen.total_cobrado, resumen.num_pagos, detalleJson]
    );

    return { success: true, id_corte: result.lastInsertRowid, ...resumen };
  },

  getHistorico() {
    return queryAll(`
      SELECT c.*, e.nombre AS nombre_empleado
      FROM corte_caja c
      JOIN empleados e ON e.id_empleado = c.id_empleado
      ORDER BY c.hora_cierre DESC
    `);
  },

  getById(id_corte) {
    const corte = queryGet(`
      SELECT c.*, e.nombre AS nombre_empleado
      FROM corte_caja c
      JOIN empleados e ON e.id_empleado = c.id_empleado
      WHERE c.id_corte = ?
    `, [id_corte]);
    if (!corte) return null;
    return { ...corte, detalle: JSON.parse(corte.detalle_json || '{}') };
  }
};

module.exports = corteCajaModule;
