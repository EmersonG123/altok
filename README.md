# AltoK - UNSCH (web)

Versión web del APK `AltoK - UNSCH 1.0`: Next.js + Auth.js (Google) + Prisma + PostgreSQL.

## Pantallas
- `/` Login con Google (solo `@unsch.edu.pe` por defecto) + aceptación Ley N° 29733
- `/onboarding` Sección, especialidad y cursos
- `/pendientes` Semáforo, calendario e historial; marcar completado; reportar error
- `/recursos` Biblioteca con vista previa, visor con marca de agua y pago Yape
- `/admin` Pendientes, recursos, validación de pagos Yape y auditoría (correos en `ADMIN_EMAILS`)

## 1. Credenciales de Google
Google Cloud Console → APIs y servicios → Credenciales → Crear ID de cliente OAuth → *Aplicación web*.
URIs de redireccionamiento autorizados:
- `http://localhost:3000/api/auth/callback/google`
- `https://TU-APP.onrender.com/api/auth/callback/google`

## 2. Desplegar en Render
1. Sube esta carpeta a un repositorio de GitHub.
2. Crea la base en **Neon** (neon.tech) y copia su *connection string*.
3. Render → **New → Blueprint** → elige el repo (usa `render.yaml`: crea solo la web).
4. Completa `DATABASE_URL` (Neon), `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` y `ADMIN_EMAILS` (acceso admin sin Google: usuario `admin`, contraseña inicial `admin123`, que se cambia en Panel Administrador → Cuenta).
   Al arrancar, el contenedor crea las tablas y carga los datos de ejemplo si la base está vacía.

## Local (opcional)
```
cp .env.example .env      # completa DATABASE_URL (Neon o Postgres local) y Google
npm install
npm run db:push && npm run db:seed
npm run dev
```
