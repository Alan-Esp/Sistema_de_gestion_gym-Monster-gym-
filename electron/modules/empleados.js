const bcrypt = require('bcryptjs');
const { queryAll, queryGet, queryRun } = require('../database/db');

const empleadosModule = {
  login(usuario, password) {
    const emp = queryGet(
      'SELECT * FROM empleados WHERE usuario = ? AND activo = 1', [usuario]
    );
    if (!emp) return { success: false, error: 'Usuario no encontrado' };
    if (!bcrypt.compareSync(password, emp.password_hash)) {
      return { success: false, error: 'Contraseña incorrecta' };
    }
    const { password_hash, ...empleadoSafe } = emp;
    return { success: true, empleado: { ...empleadoSafe, activo: !!empleadoSafe.activo } };
  },

  getAll() {
    return queryAll(
      'SELECT id_empleado, nombre, usuario, rol, activo FROM empleados ORDER BY nombre'
    ).map(e => ({ ...e, activo: !!e.activo }));
  },

  getById(id) {
    const emp = queryGet(
      'SELECT id_empleado, nombre, usuario, rol, activo FROM empleados WHERE id_empleado = ?', [id]
    );
    return emp ? { ...emp, activo: !!emp.activo } : null;
  },

  create({ nombre, usuario, password, rol }) {
    const existe = queryGet('SELECT id_empleado FROM empleados WHERE usuario = ?', [usuario]);
    if (existe) return { success: false, error: 'El usuario ya existe' };
    const hash = bcrypt.hashSync(password, 10);
    const result = queryRun(
      'INSERT INTO empleados (nombre, usuario, password_hash, rol) VALUES (?, ?, ?, ?)',
      [nombre, usuario, hash, rol]
    );
    return { success: true, id: result.lastInsertRowid };
  },

  update({ id_empleado, nombre, usuario, rol, activo, password }) {
    if (password) {
      const hash = bcrypt.hashSync(password, 10);
      queryRun(
        'UPDATE empleados SET nombre=?, usuario=?, password_hash=?, rol=?, activo=? WHERE id_empleado=?',
        [nombre, usuario, hash, rol, activo ? 1 : 0, id_empleado]
      );
    } else {
      queryRun(
        'UPDATE empleados SET nombre=?, usuario=?, rol=?, activo=? WHERE id_empleado=?',
        [nombre, usuario, rol, activo ? 1 : 0, id_empleado]
      );
    }
    return { success: true };
  },

  deactivate(id_empleado) {
    queryRun('UPDATE empleados SET activo = 0 WHERE id_empleado = ?', [id_empleado]);
    return { success: true };
  }
};

module.exports = empleadosModule;
