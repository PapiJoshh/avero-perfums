-- =====================================================
--  AVERO PERFUMS — Base de Datos MySQL
--  Ejecuta este archivo UNA vez para crear todo
--  mysql -u root -p < database.sql
-- =====================================================

CREATE DATABASE IF NOT EXISTS avero_perfums
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE avero_perfums;

-- ─── Usuarios ────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80)  NOT NULL,
  apellido    VARCHAR(80)  NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  telefono    VARCHAR(20),
  rol         ENUM('cliente','admin') DEFAULT 'cliente',
  creado_en   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ─── Productos ───────────────────────────────────
CREATE TABLE IF NOT EXISTS productos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  marca       VARCHAR(100) NOT NULL,
  nombre      VARCHAR(150) NOT NULL,
  descripcion TEXT,
  notas       VARCHAR(200),
  categoria   ENUM('hombre','mujer','unisex') NOT NULL,
  precio      DECIMAL(10,2) NOT NULL,
  stock       INT DEFAULT 0,
  badge       VARCHAR(50),
  imagen_url  VARCHAR(500),
  activo      TINYINT(1) DEFAULT 1,
  creado_en   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ─── Pedidos ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS pedidos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  numero_orden    VARCHAR(20) NOT NULL UNIQUE,
  usuario_id      INT,
  nombre_cliente  VARCHAR(160) NOT NULL,
  email_cliente   VARCHAR(150) NOT NULL,
  telefono        VARCHAR(20),
  calle           VARCHAR(200),
  ciudad          VARCHAR(100),
  estado          VARCHAR(100),
  codigo_postal   VARCHAR(10),
  metodo_pago     VARCHAR(50),
  subtotal        DECIMAL(10,2) NOT NULL,
  envio           DECIMAL(10,2) DEFAULT 0,
  total           DECIMAL(10,2) NOT NULL,
  estatus         ENUM('pendiente','confirmado','en_proceso','enviado','entregado','cancelado') DEFAULT 'pendiente',
  notas           TEXT,
  creado_en       DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- ─── Detalle de pedido ───────────────────────────
CREATE TABLE IF NOT EXISTS pedido_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id    INT NOT NULL,
  producto_id  INT NOT NULL,
  nombre       VARCHAR(150) NOT NULL,
  marca        VARCHAR(100),
  precio       DECIMAL(10,2) NOT NULL,
  cantidad     INT NOT NULL,
  subtotal     DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id)   REFERENCES pedidos(id)  ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT
);

-- ─── Carrito (sesión) ────────────────────────────
CREATE TABLE IF NOT EXISTS carrito (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  sesion_id    VARCHAR(100) NOT NULL,
  producto_id  INT NOT NULL,
  cantidad     INT DEFAULT 1,
  agregado_en  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);

-- ─── Índices de rendimiento ──────────────────────
CREATE INDEX idx_pedidos_email   ON pedidos(email_cliente);
CREATE INDEX idx_pedidos_estatus ON pedidos(estatus);
CREATE INDEX idx_carrito_sesion  ON carrito(sesion_id);

-- ─── Datos de ejemplo ────────────────────────────
INSERT INTO productos (marca, nombre, descripcion, notas, categoria, precio, stock, badge) VALUES
('Chanel',           'Bleu de Chanel',         'Fragancia fresca amaderada de larga duración', 'Madera · Cítrico · Ambarino',  'hombre', 2850.00, 15, 'Bestseller'),
('Dior',             'Miss Dior Blooming',     'Floral suave con toques femeninos',             'Floral · Rosa · Musc',         'mujer',  3200.00, 10, 'Nuevo'),
('Tom Ford',         'Black Orchid',           'Oscuro, lujoso y sensual',                      'Oscuro · Tropical · Especiado','unisex', 4100.00, 8,  NULL),
('Yves Saint Laurent','Black Opium',           'Adictivo y vibrante',                           'Café · Vainilla · Floral',     'mujer',  2650.00, 12, NULL),
('Giorgio Armani',   'Acqua di Giò',           'Clásico marino irresistible',                   'Marino · Fresco · Cedro',      'hombre', 2400.00, 20, 'Clásico'),
('Hermès',           'Twilly d\'Hermès',       'Elegante y femenino',                           'Jengibre · Tuberosa · Sándalo','mujer',  3750.00, 7,  NULL),
('Creed',            'Aventus',                'El perfume del éxito',                          'Piña · Abedul · Musgo',        'hombre', 8500.00, 5,  'Exclusivo'),
('Le Labo',          'Santal 33',              'Minimalismo olfativo de culto',                 'Sándalo · Cuero · Cárdamo',    'unisex', 5200.00, 6,  NULL);

-- ─── Admin por defecto (password: Admin1234!)
-- (el hash lo genera el server en el primer login, o cámbialo)
INSERT INTO usuarios (nombre, apellido, email, password, rol) VALUES
('Admin', 'Avero', 'admin@averoperfums.com',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'admin');
