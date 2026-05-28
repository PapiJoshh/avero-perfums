// server.js — Servidor principal Avero Perfums
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const path       = require('path');

const app = express();

// ─── Middleware ───────────────────────────────────
app.use(cors({
  origin: '*', // En producción pon tu dominio: 'https://averoperfums.com'
  methods: ['GET','POST','PUT','DELETE'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Archivos estáticos (el HTML del frontend) ────
app.use(express.static(path.join(__dirname, 'public')));

// ─── Rutas de la API ──────────────────────────────
app.use('/api/productos', require('./routes/productos'));
app.use('/api/carrito',   require('./routes/carrito'));
app.use('/api/pedidos',   require('./routes/pedidos'));

// ─── Health check ────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mensaje: 'Avero Perfums API funcionando ✅', hora: new Date().toISOString() });
});

// ─── Cualquier otra ruta → frontend ──────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Iniciar servidor ────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🖤 Avero Perfums corriendo en http://localhost:${PORT}`);
  console.log(`📦  API en http://localhost:${PORT}/api/health\n`);
});
