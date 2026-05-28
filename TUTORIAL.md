# 🖤 Avero Perfums — Guía de Instalación y Despliegue

## Estructura del proyecto

```
avero-perfums/
├── server.js            ← Servidor Node.js principal
├── package.json         ← Dependencias
├── .env.example         ← Variables de entorno (copia como .env)
├── database.sql         ← Base de datos MySQL (ejecuta una vez)
├── config/
│   └── db.js            ← Conexión a MySQL
├── routes/
│   ├── productos.js     ← API de productos
│   ├── carrito.js       ← API del carrito
│   └── pedidos.js       ← API de pedidos
└── public/
    └── index.html       ← Frontend (la tienda)
```

---

## PASO 1 — Instalar lo necesario en tu computadora / servidor

### Instalar Node.js
Ve a https://nodejs.org y descarga la versión **LTS (recomendada)**.
Verifica que se instaló:
```bash
node --version    # Debe mostrar v18 o superior
npm --version
```

### Instalar MySQL
- **Windows/Mac**: Descarga XAMPP (https://www.apachefriends.org) o MySQL Installer
- **Linux (Ubuntu/Debian)**:
```bash
sudo apt update
sudo apt install mysql-server -y
sudo mysql_secure_installation
```

---

## PASO 2 — Crear la base de datos

Abre la terminal de MySQL:
```bash
# Windows con XAMPP: abre "MySQL Shell" desde el panel de XAMPP
# Linux/Mac:
mysql -u root -p
```

Ejecuta el archivo SQL:
```bash
mysql -u root -p < database.sql
```

O cópialo y pégalo dentro de MySQL Workbench / phpMyAdmin.

Verifica que se creó todo:
```sql
USE avero_perfums;
SHOW TABLES;
SELECT * FROM productos;
```

---

## PASO 3 — Configurar variables de entorno

Copia el archivo de ejemplo:
```bash
# Mac/Linux:
cp .env.example .env

# Windows:
copy .env.example .env
```

Abre `.env` con tu editor y cambia los valores:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root              ← o el usuario que creaste
DB_PASSWORD=tu_password   ← la contraseña de MySQL
DB_NAME=avero_perfums
PORT=3000
JWT_SECRET=pon_aqui_cualquier_texto_largo_y_secreto_123
```

---

## PASO 4 — Instalar dependencias y arrancar

```bash
# Entra a la carpeta del proyecto
cd avero-perfums

# Instalar todas las dependencias
npm install

# Arrancar el servidor
npm start
```

Deberías ver:
```
✅  MySQL conectado correctamente
🖤 Avero Perfums corriendo en http://localhost:3000
📦  API en http://localhost:3000/api/health
```

Abre tu navegador en: **http://localhost:3000**

---

## PASO 5 — Subir a un servidor real (producción)

### Opción A: Hostinger VPS (recomendado, ~$5 USD/mes)

1. **Compra un VPS** en https://hostinger.com (Ubuntu 22.04)
2. Conéctate por SSH:
```bash
ssh root@TU_IP_DEL_SERVIDOR
```

3. Instala Node.js en el servidor:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node --version
```

4. Instala MySQL:
```bash
sudo apt install mysql-server -y
sudo mysql_secure_installation
```

5. Sube tu proyecto con FileZilla o Git:
```bash
# Con Git (recomendado):
sudo apt install git -y
git clone https://github.com/TU_USUARIO/avero-perfums.git
cd avero-perfums

# O con SCP desde tu computadora:
scp -r ./avero-perfums root@TU_IP:/var/www/
```

6. Crea la base de datos en el servidor:
```bash
mysql -u root -p < database.sql
```

7. Crea el archivo `.env` en el servidor:
```bash
nano .env
# Pega tus variables y guarda con Ctrl+X, luego Y, Enter
```

8. Instala las dependencias:
```bash
npm install --production
```

9. Instala PM2 (para que el servidor nunca se detenga):
```bash
sudo npm install -g pm2
pm2 start server.js --name "avero-perfums"
pm2 save
pm2 startup   # sigue las instrucciones que te da
```

10. Instala Nginx como proxy:
```bash
sudo apt install nginx -y
sudo nano /etc/nginx/sites-available/avero
```

Pega esto (cambia `TU_DOMINIO.com`):
```nginx
server {
    listen 80;
    server_name TU_DOMINIO.com www.TU_DOMINIO.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/avero /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

11. HTTPS gratuito con Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d TU_DOMINIO.com -d www.TU_DOMINIO.com
```

---

### Opción B: Railway (más fácil, plan gratuito disponible)

1. Ve a https://railway.app y crea una cuenta
2. Clic en **"New Project"** → **"Deploy from GitHub repo"**
3. Conecta tu repositorio de GitHub
4. Railway detecta Node.js automáticamente
5. Agrega una base de datos: **"New"** → **"Add MySQL"**
6. En **Variables**, agrega todas las del `.env`
7. Railway te da una URL automática como `avero-perfums.up.railway.app`

---

### Opción C: Render.com (gratis con limitaciones)

1. Ve a https://render.com
2. **"New Web Service"** → conecta tu repo de GitHub
3. Build command: `npm install`
4. Start command: `node server.js`
5. Agrega una base de datos PostgreSQL (o conecta MySQL externo)
6. Define las variables de entorno en el dashboard

---

## Endpoints de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/productos | Todos los productos |
| GET | /api/productos?categoria=hombre | Filtrar por categoría |
| GET | /api/productos/:id | Un producto |
| GET | /api/carrito/:sesionId | Carrito por sesión |
| POST | /api/carrito | Agregar al carrito |
| PUT | /api/carrito/:itemId | Cambiar cantidad |
| DELETE | /api/carrito/:itemId | Eliminar item |
| DELETE | /api/carrito/limpiar/:sesionId | Vaciar carrito |
| POST | /api/pedidos | Crear pedido |
| GET | /api/pedidos/cliente/:email | Pedidos por email |
| GET | /api/pedidos/:numeroOrden | Detalle de pedido |
| GET | /api/health | Estado del servidor |

---

## Agregar productos desde MySQL

```sql
USE avero_perfums;

INSERT INTO productos (marca, nombre, descripcion, notas, categoria, precio, stock, badge)
VALUES ('Tu Marca', 'Nombre del Perfume', 'Descripción', 'Nota1 · Nota2', 'unisex', 1500.00, 20, NULL);
```

---

## Cambiar precios

```sql
UPDATE productos SET precio = 2000.00 WHERE id = 1;
```

---

## Ver todos los pedidos

```sql
SELECT p.numero_orden, p.nombre_cliente, p.email_cliente, p.total, p.estatus, p.creado_en
FROM pedidos p
ORDER BY p.creado_en DESC;
```

---

## Cambiar estatus de un pedido

```sql
UPDATE pedidos SET estatus = 'enviado' WHERE numero_orden = 'AVP-123456';
-- Opciones: pendiente, confirmado, en_proceso, enviado, entregado, cancelado
```

---

## Solución de problemas comunes

**Error: "Cannot connect to MySQL"**
→ Verifica que MySQL está corriendo: `sudo systemctl status mysql`
→ Revisa las credenciales en `.env`

**Error: "Port 3000 already in use"**
→ Cambia el puerto en `.env`: `PORT=4000`

**La página carga pero no aparecen productos**
→ Abre la consola del navegador (F12) y revisa los errores de red
→ Verifica que el servidor está corriendo: http://localhost:3000/api/health

**PM2 no arranca al reiniciar el servidor**
→ Corre: `pm2 startup` y sigue las instrucciones exactas que te muestra

---

## Próximos pasos recomendados

- [ ] Subir fotos reales de los perfumes (campo `imagen_url` en la tabla productos)
- [ ] Conectar MercadoPago o Stripe para cobros reales
- [ ] Agregar panel de administración para gestionar pedidos
- [ ] Enviar email de confirmación con Nodemailer
- [ ] Agregar WhatsApp Business API para notificaciones

---

*Avero Perfums · Ciudad Guzmán, Jalisco · 2025*
