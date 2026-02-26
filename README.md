# CRUD Sistema de Becas

Este proyecto consiste en un sistema **CRUD minimalista** (Crear, Leer, Actualizar, Eliminar) para la gestión de becas, diseñado para funcionar con Node.js, Express y MySQL. Además, está preparado para operar de forma robusta detrás de balanceadores de carga como **HAProxy** o servidores como **Apache**.

## 🛠️ Tecnologías Utilizadas

- **Backend:** Node.js, Express.js.
- **Base de Datos:** MySQL (usando el módulo `mysql2` y pool de conexiones).
- **Frontend:** HTML5, CSS (TailwindCSS por CDN), JavaScript Vanilla (Fetch API).
- **Gestión de Entorno:** `dotenv`.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado en tu sistema:
- [Node.js](https://nodejs.org/) (versión 14 o superior recomendable).
- Servidor de [MySQL](https://www.mysql.com/) ejecutándose.

---

## ⚙️ Configuración del Proyecto y Variables de Entorno

El proyecto requiere de ciertas variables de entorno para funcionar de manera segura, aislando credenciales y configuraciones por entorno.

1. **Clona el repositorio** o dirígete a la carpeta raíz del proyecto.
2. **Instala las dependencias:**
   ```bash
   npm install
   ```
3. **Configura las variables de entorno:**
   En la raíz del proyecto encontrarás un archivo llamado `.env.example`. Este archivo sirve de guía.

   Crea un nuevo archivo llamado `.env` en la misma ubicación y copia el contenido de `.env.example`, modificándolo con tus propios datos.

   Ejemplo de `.env`:
   ```env
   # --- Configuración del Servidor ---
   PORT=3000
   NODE_ENV=development

   # --- Configuración de la Base de Datos ---
   DB_HOST=localhost
   DB_PORT=3307
   DB_USER=root
   DB_PASSWORD=tu_contraseña_secreta
   DB_NAME=usr_becas
   ```

   > **Nota importante:** El archivo `.env` **nunca de debe subirse** a control de versiones (Git). Asegúrate de tenerlo incluido en tu `.gitignore`.

---

## 🚀 Uso y Ejecución

Una vez instaladas las dependencias y configurado tu `.env`, puedes levantar el servidor.

1. **Para entorno de desarrollo:**
   Si deseas correr el servidor en modo desarrollo (o mediante el script incluido que simplemente lo inicia con node):
   ```bash
   npm run dev
   ```

2. **Para producción:**
   ```bash
   npm start
   ```

El servidor te indicará en consola algo como:
```
🚀 Servidor backend operando en puerto 3000
🛡️ Middleware de Proxy Activo (HAProxy Compatible)
✅ Conexión a MySQL (Pool) establecida correctamente.
```

Para ver la aplicación web, abre tu navegador y dirígete a:
**[http://localhost:3000](http://localhost:3000)**

---

## 🗄️ Endpoints de la API

El servidor expone una API REST Stateless. Todas las respuestas se emiten en formato `JSON`.

| Método | Endpoint          | Descripción                                             |
|--------|-------------------|---------------------------------------------------------|
| `GET`  | `/api/becas`      | Obtiene la lista completa de todas las becas.           |
| `GET`  | `/api/becas/:id`  | Obtiene el detalle de una beca en específico por su ID. |
| `POST` | `/api/becas`      | Crea un nuevo registro de beca.                         |
| `PUT`  | `/api/becas/:id`  | Actualiza un registro existente mediante su ID.         |
| `DELETE`| `/api/becas/:id` | Elimina lógicamente/físicamente el registro.            |

---

## 🔒 Consideraciones de Seguridad y Balanceo de Carga

- **HAProxy/Apache:** El backend de Express ha sido configurado con `app.set('trust proxy', true);`. Esto le permite al servidor confiar en las cabeceras `X-Forwarded-For` y registrar correctamente las IPs de los clientes que acceden a través de un proxy inverso o balanceador de carga.
- **Gestión de Errores Global:** El servidor cuenta con un _middleware_ específico de errores globales que previene la filtración de información sensible (ocultando detalles crudos del error técnico en producción) pero ofreciendo diagnósticos detallados sobre problemas de Forign Keys o conexiones caídas con la BD.
