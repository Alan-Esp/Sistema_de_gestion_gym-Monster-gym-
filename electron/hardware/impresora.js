/**
 * Módulo de impresora térmica — 58mm, protocolo ESC/POS
 *
 * Para activar impresión real:
 *   npm install escpos escpos-usb
 * y descomentar el bloque de código real debajo.
 *
 * En modo de desarrollo, los tickets se muestran en la consola.
 */

const ANCHO = 32;
const LINEA = '─'.repeat(ANCHO);

// Intentar cargar escpos (opcional — no necesaria para funcionar)
let escpos = null;
let USB = null;
try {
  escpos = require('escpos');
  USB = require('escpos-usb');
  escpos.USB = USB;
  console.log('[IMPRESORA] escpos cargado');
} catch {
  console.warn('[IMPRESORA] escpos no instalado — modo log activo');
}

const impresoraModule = {
  async imprimirTicketPago({ socio, membresia, empleado }) {
    const lineas = [
      '================================',
      '         MONSTER GYM',
      '    COMPROBANTE DE PAGO',
      '================================',
      `Socio:    ${socio.nombre_completo}`,
      `ID:       #${socio.id_socio}`,
      LINEA,
      `Modalidad: ${membresia.modalidad.toUpperCase()}`,
      `Monto:     $${membresia.monto_pagado} MXN`,
      LINEA,
      `Inicio:   ${membresia.fecha_inicio}`,
      `Vence:    ${membresia.fecha_vencimiento}`,
      LINEA,
      `Fecha:    ${new Date().toLocaleDateString('es-MX')}`,
      `Hora:     ${new Date().toLocaleTimeString('es-MX')}`,
      `Atendio:  ${empleado.nombre}`,
      '================================',
      '   !Gracias por entrenar',
      '        con nosotros!',
      '================================',
      ''
    ];
    return impresoraModule._imprimir(lineas);
  },

  async imprimirCorte({ corte, empleado }) {
    const det = corte.desglose || {};
    const lineas = [
      '================================',
      '         MONSTER GYM',
      '       CORTE DE CAJA',
      '================================',
      `Empleado: ${empleado.nombre}`,
      `Fecha:    ${new Date().toLocaleDateString('es-MX')}`,
      `Hora:     ${new Date().toLocaleTimeString('es-MX')}`,
      '================================',
      '  DESGLOSE DE PAGOS',
      LINEA,
      `  Mensual:    ${det.mensual || 0} pagos`,
      `  Quincenal:  ${det.quincenal || 0} pagos`,
      `  Semanal:    ${det.semanal || 0} pagos`,
      LINEA,
      `  TOTAL PAGOS:   ${corte.num_pagos}`,
      `  TOTAL COBRADO: $${corte.total_cobrado} MXN`,
      '================================',
      '',
      'Firma del empleado:',
      '',
      '________________________________',
      ''
    ];
    return impresoraModule._imprimir(lineas);
  },

  async _imprimir(lineas) {
    if (!escpos || !USB) {
      console.log('\n[TICKET]\n' + lineas.join('\n'));
      return { success: true, modo: 'log' };
    }

    return new Promise((resolve) => {
      try {
        const device = new USB();
        const printer = new escpos.Printer(device, { encoding: 'UTF-8' });
        device.open((err) => {
          if (err) {
            console.error('[IMPRESORA] Error al abrir:', err.message);
            return resolve({ success: false, error: err.message });
          }
          printer.align('CT');
          lineas.forEach(l => printer.text(l));
          printer.feed(3).cut().close();
          resolve({ success: true });
        });
      } catch (err) {
        console.error('[IMPRESORA] Error:', err.message);
        resolve({ success: false, error: err.message });
      }
    });
  }
};

module.exports = impresoraModule;
