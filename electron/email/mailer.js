const nodemailer = require('nodemailer');
const { queryAll, queryRun } = require('../database/db');

const mailerModule = {
  getConfig() {
    const rows = queryAll(
      `SELECT clave, valor FROM config_sistema WHERE clave LIKE 'smtp_%' OR clave = 'email_admin'`
    );
    const config = {};
    rows.forEach(r => { config[r.clave] = r.valor; });
    return config;
  },

  saveConfig({ smtp_host, smtp_port, smtp_user, smtp_pass, email_admin }) {
    const entries = [
      ['smtp_host', smtp_host],
      ['smtp_port', smtp_port],
      ['smtp_user', smtp_user],
      ['smtp_pass', smtp_pass],
      ['email_admin', email_admin]
    ];
    entries.forEach(([k, v]) => {
      if (v !== undefined) {
        queryRun(
          `INSERT INTO config_sistema (clave, valor) VALUES (?, ?)
           ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`,
          [k, v]
        );
      }
    });
    return { success: true };
  },

  async enviarCorte({ corte, empleado }) {
    const cfg = mailerModule.getConfig();
    if (!cfg.smtp_host || !cfg.email_admin) {
      return { success: false, error: 'Configuración SMTP no definida' };
    }

    const transporter = nodemailer.createTransport({
      host: cfg.smtp_host,
      port: parseInt(cfg.smtp_port) || 587,
      secure: parseInt(cfg.smtp_port) === 465,
      auth: { user: cfg.smtp_user, pass: cfg.smtp_pass }
    });

    const det = corte.desglose || {};
    const html = `
      <h2>Monster Gym — Corte de Caja</h2>
      <p><strong>Empleado:</strong> ${empleado.nombre}</p>
      <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-MX')}</p>
      <p><strong>Hora:</strong> ${new Date().toLocaleTimeString('es-MX')}</p>
      <hr/>
      <table border="1" cellpadding="6">
        <tr><td>Mensual</td><td>${det.mensual || 0} pagos</td></tr>
        <tr><td>Quincenal</td><td>${det.quincenal || 0} pagos</td></tr>
        <tr><td>Semanal</td><td>${det.semanal || 0} pagos</td></tr>
      </table>
      <p><strong>Total pagos:</strong> ${corte.num_pagos}</p>
      <p><strong>Total cobrado:</strong> $${corte.total_cobrado} MXN</p>
    `;

    try {
      await transporter.sendMail({
        from: cfg.smtp_user,
        to: cfg.email_admin,
        subject: `Corte de caja — ${empleado.nombre} — ${new Date().toLocaleDateString('es-MX')}`,
        html
      });
      return { success: true };
    } catch (err) {
      // Fallo de internet → no fatal, siempre se puede imprimir
      console.warn('[EMAIL] Fallo al enviar:', err.message);
      return { success: false, error: err.message };
    }
  }
};

module.exports = mailerModule;
