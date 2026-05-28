// routes/pedidos.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// Generar número de orden único
function generarNumOrden() {
  const ts   = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `AVP-${ts}${rand}`;
}

// POST /api/pedidos — crear pedido desde carrito
router.post('/', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const {
      sesion_id, nombre_cliente, apellido_cliente,
      email_cliente, telefono,
      calle, ciudad, estado, codigo_postal,
      metodo_pago, notas
    } = req.body;

    if (!sesion_id || !nombre_cliente || !email_cliente || !metodo_pago)
      return res.status(400).json({ ok: false, error: 'Faltan campos obligatorios' });

    // 1. Obtener items del carrito
    const [items] = await conn.query(
      `SELECT c.*, p.precio, p.nombre, p.marca, p.stock
       FROM carrito c JOIN productos p ON p.id = c.producto_id
       WHERE c.sesion_id = ?`,
      [sesion_id]
    );
    if (!items.length)
      return res.status(400).json({ ok: false, error: 'El carrito está vacío' });

    // 2. Calcular totales
    const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const envio    = subtotal > 3000 ? 0 : 150;
    const total    = subtotal + envio;

    // 3. Crear pedido
    const numOrden = generarNumOrden();
    const [result] = await conn.query(
      `INSERT INTO pedidos
        (numero_orden, nombre_cliente, email_cliente, telefono,
         calle, ciudad, estado, codigo_postal,
         metodo_pago, subtotal, envio, total, notas)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [numOrden,
       `${nombre_cliente} ${apellido_cliente || ''}`.trim(),
       email_cliente, telefono,
       calle, ciudad, estado, codigo_postal,
       metodo_pago, subtotal.toFixed(2), envio.toFixed(2), total.toFixed(2),
       notas || null]
    );
    const pedidoId = result.insertId;

    // 4. Insertar items del pedido y descontar stock
    for (const item of items) {
      if (item.stock < item.cantidad) {
        await conn.rollback();
        return res.status(400).json({ ok: false, error: `Sin stock para: ${item.nombre}` });
      }
      await conn.query(
        `INSERT INTO pedido_items (pedido_id, producto_id, nombre, marca, precio, cantidad, subtotal)
         VALUES (?,?,?,?,?,?,?)`,
        [pedidoId, item.producto_id, item.nombre, item.marca,
         item.precio, item.cantidad, (item.precio * item.cantidad).toFixed(2)]
      );
      await conn.query(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [item.cantidad, item.producto_id]
      );
    }

    // 5. Limpiar carrito
    await conn.query('DELETE FROM carrito WHERE sesion_id = ?', [sesion_id]);

    await conn.commit();
    res.json({
      ok: true,
      numero_orden: numOrden,
      total: total.toFixed(2),
      mensaje: '¡Pedido creado exitosamente!'
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    conn.release();
  }
});

// GET /api/pedidos/cliente/:email — historial de un cliente
router.get('/cliente/:email', async (req, res) => {
  try {
    const [pedidos] = await db.query(
      `SELECT p.id, p.numero_orden, p.nombre_cliente, p.total,
              p.estatus, p.metodo_pago, p.creado_en,
              GROUP_CONCAT(pi.nombre ORDER BY pi.id SEPARATOR ', ') AS productos
       FROM pedidos p
       LEFT JOIN pedido_items pi ON pi.pedido_id = p.id
       WHERE p.email_cliente = ?
       GROUP BY p.id
       ORDER BY p.creado_en DESC`,
      [req.params.email]
    );
    res.json({ ok: true, pedidos });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/pedidos/:numeroOrden — detalle de un pedido
router.get('/:numeroOrden', async (req, res) => {
  try {
    const [pedidos] = await db.query(
      'SELECT * FROM pedidos WHERE numero_orden = ?',
      [req.params.numeroOrden]
    );
    if (!pedidos.length) return res.status(404).json({ ok: false, error: 'Pedido no encontrado' });

    const [items] = await db.query(
      'SELECT * FROM pedido_items WHERE pedido_id = ?',
      [pedidos[0].id]
    );
    res.json({ ok: true, pedido: pedidos[0], items });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
