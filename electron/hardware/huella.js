/**
 * Módulo de lector de huella digital
 * Hardware: BSTUOKEY Digital Persona U.are.U 4500 (USB, 512 DPI, 8bpp)
 *
 * INTEGRACIÓN DEL SDK:
 * El SDK de DigitalPersona U.are.U para Node.js/Electron requiere instalar:
 *   - DigitalPersona U.are.U SDK (descarga: https://hidglobal.com/u.are.u-4500)
 *   - Paquete npm: node-digitalPersona o compilar addon nativo con node-gyp
 *
 * Mientras el SDK no esté instalado, este módulo opera en modo SIMULACIÓN.
 * Cuando el SDK esté disponible, reemplazar las funciones simuladas con las reales.
 */

let sdkDisponible = false;
let dpSDK = null;

// Intentar cargar el SDK real
try {
  dpSDK = require('node-digitalpersona-uareu'); // nombre tentativo del paquete SDK
  sdkDisponible = true;
  console.log('[HUELLA] SDK DigitalPersona cargado correctamente');
} catch {
  console.warn('[HUELLA] SDK no disponible — modo simulación activo');
}

const huellaModule = {
  isConnected() {
    if (!sdkDisponible) return false;
    try {
      return dpSDK.isReaderConnected();
    } catch {
      return false;
    }
  },

  // Capturar huella nueva para un socio (durante el registro)
  async capturar() {
    if (!sdkDisponible) {
      // Modo simulación: devuelve un template falso para pruebas de UI
      return {
        success: true,
        simulado: true,
        template: Buffer.from('SIMULACION_HUELLA_' + Date.now()).toString('base64')
      };
    }

    try {
      const template = await dpSDK.captureFingerprint();
      return { success: true, template };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // Verificar huella contra todos los templates en la DB
  async verificar(templateCapturado, templatesDB) {
    if (!sdkDisponible) {
      // Simulación: siempre "no encontrado" en modo simulación
      return { encontrado: false, id_socio: null };
    }

    try {
      for (const { id_socio, huella_template } of templatesDB) {
        if (!huella_template) continue;
        const coincide = await dpSDK.matchFingerprints(templateCapturado, huella_template);
        if (coincide) return { encontrado: true, id_socio };
      }
      return { encontrado: false, id_socio: null };
    } catch (err) {
      console.error('[HUELLA] Error al verificar:', err.message);
      return { encontrado: false, id_socio: null, error: err.message };
    }
  }
};

module.exports = huellaModule;
