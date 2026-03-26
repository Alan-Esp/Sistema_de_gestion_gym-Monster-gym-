const { queryAll, queryGet, queryRun } = require('../database/db');
const { addDays, format, parseISO, differenceInDays } = require('date-fns');

const DURACION = { mensual: 30, quincenal: 15, semanal: 7 };

const membresiasModule = {
  calcularDescuento(id_socio) {
    const ultima = queryGet(`
      SELECT meses_consecutivos, modalidad FROM membresias
      WHERE id_socio = ? ORDER BY id_membresia DESC LIMIT 1
    `, [id_socio]);

    if (!ultima || ultima.modalidad !== 'mensual') return { aplica: false, monto: 0 };
    if (ultima.meses_consecutivos >= 6) return { aplica: true, monto: 100 };
    return { aplica: false, monto: 0 };
  },

  calcularFechas(fecha_inicio, modalidad) {
    const inicio = parseISO(fecha_inicio);
    const dias = DURACION[modalidad];
    const vencimiento = addDays(inicio, dias);
    return {
      fecha_inicio: format(inicio, 'yyyy-MM-dd'),
      fecha_vencimiento: format(vencimiento, 'yyyy-MM-dd')
    };
  },

  registrarPago({ id_socio, modalidad, monto_pagado, fecha_inicio, id_empleado }) {
    const descuentoInfo = membresiasModule.calcularDescuento(id_socio);
    const fechas = membresiasModule.calcularFechas(fecha_inicio, modalidad);

    const ultima = queryGet(`
      SELECT meses_consecutivos, fecha_vencimiento, modalidad, descuento_aplicado
      FROM membresias WHERE id_socio = ? ORDER BY id_membresia DESC LIMIT 1
    `, [id_socio]);

    let meses_consecutivos = 0;
    let descuento_aplicado = 0;

    if (modalidad === 'mensual') {
      if (ultima && ultima.modalidad === 'mensual') {
        const diasRetraso = differenceInDays(
          parseISO(fecha_inicio),
          parseISO(ultima.fecha_vencimiento)
        );
        if (diasRetraso <= 0) {
          if (ultima.meses_consecutivos >= 6 && descuentoInfo.aplica) {
            // Aplicó el 7mo descuento → reiniciar contador
            meses_consecutivos = 0;
            descuento_aplicado = 1;
          } else {
            meses_consecutivos = (ultima.meses_consecutivos || 0) + 1;
          }
        }
      } else {
        meses_consecutivos = 1;
      }
    }

    const { format: fmt } = require('date-fns');
    const fechaPago = fmt(new Date(), 'yyyy-MM-dd');

    const result = queryRun(`
      INSERT INTO membresias
        (id_socio, modalidad, monto_pagado, fecha_inicio, fecha_vencimiento,
         estado, meses_consecutivos, descuento_aplicado, id_empleado, fecha_pago)
      VALUES (?, ?, ?, ?, ?, 'activa', ?, ?, ?, ?)
    `, [id_socio, modalidad, monto_pagado, fechas.fecha_inicio, fechas.fecha_vencimiento,
        meses_consecutivos, descuento_aplicado, id_empleado, fechaPago]);

    return {
      success: true,
      id_membresia: result.lastInsertRowid,
      fecha_inicio: fechas.fecha_inicio,
      fecha_vencimiento: fechas.fecha_vencimiento,
      descuento_aplicado: descuentoInfo.aplica
    };
  },

  historialPagos(id_socio) {
    return queryAll(`
      SELECT m.*, e.nombre AS nombre_empleado
      FROM membresias m
      LEFT JOIN empleados e ON e.id_empleado = m.id_empleado
      WHERE m.id_socio = ?
      ORDER BY m.fecha_inicio DESC
    `, [id_socio]);
  },

  cancelar({ id_membresia }) {
    queryRun(`UPDATE membresias SET estado = 'cancelada' WHERE id_membresia = ?`, [id_membresia]);
    return { success: true };
  },

  congelar({ id_membresia, fecha_congelamiento }) {
    const fechaCongelamiento = fecha_congelamiento || format(new Date(), 'yyyy-MM-dd');
    const fechaMaxDescongelar = format(addDays(parseISO(fechaCongelamiento), 30), 'yyyy-MM-dd');
    queryRun(`
      UPDATE membresias
      SET estado = 'congelada', fecha_congelamiento = ?, fecha_max_descongelar = ?
      WHERE id_membresia = ?
    `, [fechaCongelamiento, fechaMaxDescongelar, id_membresia]);
    return { success: true, fecha_max_descongelar: fechaMaxDescongelar };
  },

  descongelar(id_membresia) {
    const mem = queryGet('SELECT * FROM membresias WHERE id_membresia = ?', [id_membresia]);
    if (!mem || mem.estado !== 'congelada') {
      return { success: false, error: 'Membresía no está congelada' };
    }
    const hoy = new Date();
    const diasCongelados = differenceInDays(hoy, parseISO(mem.fecha_congelamiento));
    const nuevaFechaVencimiento = format(
      addDays(parseISO(mem.fecha_vencimiento), diasCongelados), 'yyyy-MM-dd'
    );
    queryRun(`
      UPDATE membresias
      SET estado = 'activa', fecha_vencimiento = ?,
          fecha_congelamiento = NULL, fecha_max_descongelar = NULL
      WHERE id_membresia = ?
    `, [nuevaFechaVencimiento, id_membresia]);
    return { success: true, nueva_fecha_vencimiento: nuevaFechaVencimiento };
  },

  actualizarEstadosVencidos() {
    queryRun(`
      UPDATE membresias SET estado = 'vencida'
      WHERE estado = 'activa' AND fecha_vencimiento < date('now','localtime')
    `);
  },

  getPrecioActual(modalidad) {
    const row = queryGet('SELECT precio FROM precios_config WHERE modalidad = ?', [modalidad]);
    return row ? row.precio : null;
  },

  actualizarPrecio({ modalidad, precio, id_empleado }) {
    queryRun(`
      UPDATE precios_config
      SET precio = ?, actualizado_por = ?, fecha_actualizacion = datetime('now','localtime')
      WHERE modalidad = ?
    `, [precio, id_empleado, modalidad]);
    return { success: true };
  },

  getPrecios() {
    return queryAll('SELECT * FROM precios_config');
  }
};

module.exports = membresiasModule;
