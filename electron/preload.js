const { contextBridge, ipcRenderer } = require('electron');

// Exponer API segura al renderer (React)
// Cada función mapea a un ipcMain.handle en main.js
contextBridge.exposeInMainWorld('api', {
  // Empleados
  empleados: {
    login: (data) => ipcRenderer.invoke('empleados:login', data),
    getAll: () => ipcRenderer.invoke('empleados:getAll'),
    getById: (id) => ipcRenderer.invoke('empleados:getById', id),
    create: (data) => ipcRenderer.invoke('empleados:create', data),
    update: (data) => ipcRenderer.invoke('empleados:update', data),
    deactivate: (id) => ipcRenderer.invoke('empleados:deactivate', id)
  },

  // Socios
  socios: {
    search: (q) => ipcRenderer.invoke('socios:search', q),
    getById: (id) => ipcRenderer.invoke('socios:getById', id),
    getAll: () => ipcRenderer.invoke('socios:getAll'),
    create: (data) => ipcRenderer.invoke('socios:create', data),
    update: (data) => ipcRenderer.invoke('socios:update', data),
    saveHuella: (data) => ipcRenderer.invoke('socios:saveHuella', data),
    getAlertasVencimiento: () => ipcRenderer.invoke('socios:getAlertasVencimiento'),
    deactivate: (id) => ipcRenderer.invoke('socios:deactivate', id)
  },

  // Membresías y Precios
  membresias: {
    registrarPago: (data) => ipcRenderer.invoke('membresias:registrarPago', data),
    historialPagos: (id) => ipcRenderer.invoke('membresias:historialPagos', id),
    calcularDescuento: (id) => ipcRenderer.invoke('membresias:calcularDescuento', id),
    cancelar: (data) => ipcRenderer.invoke('membresias:cancelar', data),
    congelar: (data) => ipcRenderer.invoke('membresias:congelar', data),
    descongelar: (id) => ipcRenderer.invoke('membresias:descongelar', id),
    getPrecios: () => ipcRenderer.invoke('membresias:getPrecios'),
    actualizarPrecio: (data) => ipcRenderer.invoke('membresias:actualizarPrecio', data),
    getPrecioActual: (modalidad) => ipcRenderer.invoke('membresias:getPrecioActual', modalidad)
  },

  // Visitas
  visitas: {
    registrar: (data) => ipcRenderer.invoke('visitas:registrar', data),
    getDelDia: () => ipcRenderer.invoke('visitas:getDelDia'),
    getContadorDia: () => ipcRenderer.invoke('visitas:getContadorDia'),
    getHistorialSocio: (data) => ipcRenderer.invoke('visitas:getHistorialSocio', data),
    getContadorMesSocio: (id) => ipcRenderer.invoke('visitas:getContadorMesSocio', id),
    getReportePorFechas: (data) => ipcRenderer.invoke('visitas:getReportePorFechas', data)
  },

  // Corte de Caja
  corte: {
    existeHoy: (id) => ipcRenderer.invoke('corte:existeHoy', id),
    calcularResumen: (id) => ipcRenderer.invoke('corte:calcularResumen', id),
    realizar: (data) => ipcRenderer.invoke('corte:realizar', data),
    getHistorico: () => ipcRenderer.invoke('corte:getHistorico'),
    getById: (id) => ipcRenderer.invoke('corte:getById', id)
  },

  // Impresora
  impresora: {
    ticketPago: (data) => ipcRenderer.invoke('impresora:ticketPago', data),
    ticketCorte: (data) => ipcRenderer.invoke('impresora:ticketCorte', data)
  },

  // Huella
  huella: {
    isConnected: () => ipcRenderer.invoke('huella:isConnected'),
    capturar: () => ipcRenderer.invoke('huella:capturar'),
    verificar: (data) => ipcRenderer.invoke('huella:verificar', data)
  },

  // Email / SMTP
  email: {
    enviarCorte: (data) => ipcRenderer.invoke('email:enviarCorte', data),
    getConfig: () => ipcRenderer.invoke('email:getConfig'),
    saveConfig: (data) => ipcRenderer.invoke('email:saveConfig', data)
  },

  // Base de datos
  db: {
    backup: () => ipcRenderer.invoke('db:backup')
  }
});
