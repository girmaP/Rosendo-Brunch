# Rosendo Brunch & Take Away — v33 corregida

Versión basada en v32, revisada para cerrar rutas, acciones y filtros del panel admin sin rehacer la web desde cero.

## Arranque

1. Copia `.env.example` a `.env.local` y rellena tus claves de Supabase.
2. En Supabase SQL Editor ejecuta:

```text
supabase/INSTALAR_SUPABASE.sql
```

3. Ejecuta:

```bash
npm install
npm run dev
```

O usa:

```text
INICIAR_ROSENDO.cmd
```

## Rutas principales

Web pública: `/`, `/carta`, `/take-away`, `/reservas`, `/opiniones`, `/contacto`.

Cliente: `/login/cliente`, `/cliente`.

Admin: `/login/admin`, `/admin`, `/admin/reservas`, `/admin/pedidos-take-away`, `/admin/productos`, `/admin/opiniones`, `/admin/mensajes`, `/admin/clientes`, `/admin/usuarios`, `/admin/configuracion`.

## Cambios v33

- Filtros con botón explícito para evitar que parezcan bloqueados.
- Reservas: filtro, estado, mesa y mensaje al cliente con feedback visual.
- Pedidos: filtro, estado, pago y mensaje al cliente con feedback visual.
- Opiniones: publicar/ocultar/destacar/responder con feedback.
- Mensajes: responder/cambiar estado con feedback.
- Usuarios/configuración: acciones con aviso de éxito o error.
- Productos: edición por tarjetas, mostrar/ocultar y reflejo en Carta/Take Away.
- Imágenes de producto: ya no dependen del optimizador de Next para URLs externas añadidas desde admin.

## Comprobaciones hechas en esta auditoría

- Revisión de rutas `app/`.
- Revisión de imports internos `@/`.
- Revisión estática de sintaxis TypeScript/TSX.
- Revisión de acciones principales admin.
- ZIP limpio sin `node_modules` ni `.next`.

## Nota

Para confirmar al 100% la conexión con tus datos reales hay que ejecutar el SQL en tu Supabase y probar cliente → admin → cliente con tus claves.
