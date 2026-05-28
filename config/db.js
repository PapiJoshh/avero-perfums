// config/db.js — Conexión a MySQL con pool de conexiones
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               process.env.DB_PORT     || 3306,
  user:               process.env.DB_USER     || 'avero_user',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'avero_perfums',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  charset:            'utf8mb4',
});

// Probar conexión al iniciar
pool.getConnection()
  .then(conn => {
    console.log('✅  MySQL conectado correctamente');
    conn.release();
  })
  .catch(err => {
    console.error('❌  Error conectando a MySQL:', err.message);
    process.exit(1);
  });

module.exports = pool;
