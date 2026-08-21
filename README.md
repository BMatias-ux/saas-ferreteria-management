# Ferretería SaaS — Gestión Comercial e Inventario

SaaS multi-tenant de gestión comercial, inventario y caja para ferreterías y
distribuidoras locales. Construido con React + Vite + TypeScript, TailwindCSS
v4, Firebase (Auth + Firestore, Web SDK modular v9+) y pensado para desplegar
en Vercel.

## Características

- **Multi-tenant real**: cada ferretería (`tenant`) tiene sus datos completamente
  aislados bajo `tenants/{tenantId}/...`.
- **RBAC**: tres roles (`admin`, `seller`, `stock_keeper`) con menús y rutas
  protegidas según permisos.
- **Módulos**: Productos/Stock, Clientes y Cuenta Corriente, Proveedores,
  Compras (actualiza stock automáticamente), TPV con presupuestos y envío por
  WhatsApp, Logística de envíos (con integración a caja), Caja Diaria con
  apertura/cierre y arqueo, Dashboard con gráficos (Recharts).
- **Monetización manual**: prueba gratuita de 14 días o 50 transacciones,
  pantalla de bloqueo con instrucciones de pago y canje de código de
  activación, panel SuperAdmin para generar códigos.
- **Cumplimiento GDPR**: eliminación de cuenta con borrado recursivo de todos
  los datos del tenant y de la cuenta de autenticación.
- **UI**: diseño industrial (gris oscuro + acentos naranjos), modo claro/oscuro
  persistente, responsive, flujo modal-first para ventas rápidas.

## Requisitos previos

- Node.js 20+
- Un proyecto de [Firebase](https://console.firebase.google.com/) con:
  - **Authentication** habilitado (métodos Email/Password y Google).
  - **Firestore Database** creado (modo producción).

## Instalación

```bash
npm install
cp .env.example .env
```

Completa `.env` con las credenciales de tu proyecto Firebase (Configuración
del proyecto → General → Tus apps → SDK setup and configuration):

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_ADMIN_EMAIL=admin@tusistema.com
```

`VITE_ADMIN_EMAIL` es el correo que tendrá acceso exclusivo al panel
`/superadmin`, donde se generan los códigos de activación (`FERRE-XXXX-XXXX-XXXX`).

## Desarrollo

```bash
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## Estructura del proyecto

```
src/
  components/
    layout/     Sidebar, Topbar, Layout, ProtectedRoute, SuperAdminRoute, TrialBanner
    ui/         Button, Input, Select, Card, Modal, Badge
  contexts/     AuthContext (sesión, tenant, perfil), ThemeContext (claro/oscuro)
  config/       Mapa de roles y permisos por ruta
  firebase/     config.ts (inicialización) y paths.ts (referencias a colecciones)
  hooks/        useCollection, useTopLevelCollection, useOpenCashSession
  services/     Lógica de negocio y transacciones Firestore por módulo
  pages/        Vistas: auth, dashboard, products, clients, suppliers, sales,
                logistics, cash, settings, superadmin
  types/        Modelos TypeScript compartidos
```

### Modelo de datos (Firestore)

```
tenants/{tenantId}
tenants/{tenantId}/products/{productId}
tenants/{tenantId}/clients/{clientId}
tenants/{tenantId}/suppliers/{supplierId}
tenants/{tenantId}/purchases/{purchaseId}
tenants/{tenantId}/sales/{saleId}
tenants/{tenantId}/logistics/{deliveryId}
tenants/{tenantId}/cash_sessions/{sessionId}
tenants/{tenantId}/users/{userId}
activation_codes/{codeId}          # colección global, gestionada por SuperAdmin
```

### Reglas de seguridad de Firestore (recomendadas)

Este repositorio no incluye `firestore.rules` por defecto; se recomienda
restringir lectura/escritura de `tenants/{tenantId}/**` a usuarios cuyo
`request.auth.uid` exista en `tenants/{tenantId}/users`, y limitar la
colección `activation_codes` a lectura/escritura solo desde el correo definido
en `VITE_ADMIN_EMAIL` (validado en Cloud Functions o reglas con custom claims).

## Roles

| Rol            | Acceso                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `admin`        | Todos los módulos, usuarios del tenant, estadísticas, cierre de caja   |
| `seller`       | TPV, catálogo (solo lectura de precios/stock), clientes, presupuestos  |
| `stock_keeper` | Compras, stock físico, proveedores, logística (sin ventas ni caja)     |

## Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. Importa el proyecto en [Vercel](https://vercel.com/new).
3. Configura las mismas variables de entorno de `.env` en el panel del
   proyecto (Settings → Environment Variables).
4. `vercel.json` ya incluye el rewrite necesario para que las rutas de
   `react-router-dom` funcionen correctamente al recargar la página.

## Licenciamiento manual

- Los tenants nuevos entran en `status: "trial"` por 14 días o 50
  transacciones (lo que ocurra primero).
- Al expirar, el tenant pasa a `status: "locked"` y la app muestra una
  pantalla de bloqueo con los datos de transferencia y un campo para ingresar
  el código de activación.
- Desde `/superadmin` (solo accesible por `VITE_ADMIN_EMAIL`) se generan
  códigos `FERRE-XXXX-XXXX-XXXX`. Al canjearse, el tenant pasa a
  `status: "active"` por 30 días adicionales y el código queda marcado como
  `used`.
