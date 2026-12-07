# YoTengoApp

Marketplace comunitario de demanda inversa. Publica lo que necesitas, recibe ofertas de tus vecinos y coordina arriendo, préstamo o trueque por chat.

## Estado actual

Fase 0: bootstrap de Expo SDK 57, NativeWind, navegación por tabs y pantallas base con datos mock.

Fase 1: proyecto Supabase vinculado, migraciones, PostGIS, RLS, RPCs, Storage, Realtime, seed de categorías y tipos generados.

Fase 2: autenticación email/password con Supabase, sesión persistente, guards de rutas, onboarding obligatorio, perfil editable con avatar y estadísticas reales.

Fase 3 (pedidos): feed conectado a Supabase con categorías, filtros, ubicación/cercanía (`nearby_needs`) o fallback reciente, detalle real, publicación con foto, fechas y ubicación aproximada.

Fase 4 (ofertas y chat): envío de ofertas con foto y precio, bandejas de ofertas recibidas/enviadas, aceptar/rechazar con match transaccional, chat habilitado por oferta aceptada y actualizaciones en tiempo real con Supabase Realtime.

Fase 5 (reseñas y perfil): reseñas con estrellas vía `create_review`, reputación real del perfil, listado de mis pedidos con estados, completar/cancelar pedido desde el detalle, sección de reseñas del trato y badge dinámico de negociaciones.

Fase 6 (perfil público y actividad): pantalla de perfil público con estadísticas, pedidos abiertos y reseñas del vecino, más centro de actividad con ofertas pendientes, mensajes recientes y reseñas, con campana dinámica en el Explorar.

Fase 7 (QA): `expo-doctor` 21/21, dependencias al día con el SDK, `typecheck`/`lint`/`format` limpios, export estático de las 26 rutas, migraciones 7/7 sincronizadas con el proyecto remoto y smoke test de conectividad + bloqueo RLS de `anon` sobre el proyecto vivo.

Fase 8a (notificaciones push): push tokens por dispositivo (`push_tokens` con RLS propia), envío desde Postgres vía `pg_net` a la Expo Push API en 3 eventos (oferta recibida, oferta aceptada y mensaje de chat), registro de permisos con `expo-notifications` y navegación al tocar la notificación. Requiere credenciales FCM de Firebase (`google-services.json` local, fuera del repo, y la service account key subida a Expo) y APK (no funciona en Expo Go ni en web).

Fase 8b (mapa de pedidos): pantalla `/map` con Leaflet + OpenStreetMap dentro de una WebView, centrada en tu ubicación, con marcadores de foto de los pedidos abiertos a menos de 10 km (`nearby_needs` ahora devuelve latitud/longitud); al tocar un marcador abres el detalle del pedido y hay un botón de mapa en Explorar. En web se muestra un aviso de que el mapa solo está en la app móvil.

Fase 8c (búsqueda de pedidos): barra "¿Qué puedes ofrecer?" en Explorar que busca pedidos abiertos de otros vecinos por título o descripción (RPC `search_needs`, búsqueda literal insensible a mayúsculas, respeta los chips de categoría/tipo y agrega distancia si hay ubicación); está pensada para el modo "tengo": encuentras rápido la demanda a la que puedes ofrecer y, si nadie pidió lo que buscas, el estado vacío te invita a publicar tu pedido.

Fase 8d (fotos en el chat): el botón "+" del chat adjunta imágenes desde la cámara o la galería (bucket `chat-images`, límite 5 MB), con miniatura pendiente antes de enviar; la burbuja muestra la foto (sola o con texto) y el mensaje de push usa un texto de respaldo cuando solo hay foto. `chat_messages` admite `message` nulo solo si hay `image_url`.

Fase 8e (placeholders): compartir pedido desde el detalle (Share nativo con deep link `yotengoapp://`; en web usa `navigator.share` o copia el enlace), botón "Ver referencia en el mapa" que abre `/map` centrado en las coordenadas del pedido (`parseNeedLocation`, GeoJSON o EWKT), pantalla de Ayuda con preguntas frecuentes (`/help`), e icono propio —"Y" blanca sobre teal `#0F766E`— para icono, splash, favicon e iconos adaptativos de Android; iOS usa el PNG en vez del proyecto `.icon` de Expo.

## Requisitos

- Node.js 20 o superior.
- npm.
- Expo Go, emulador Android o simulador iOS para probar la app.

## Instalación

```bash
npm install
Copy-Item .env.example .env
npm run start
```

Completa `.env` con el Project URL y la Publishable key del dashboard antes de iniciar la app.

## Scripts

| Script                  | Descripción                                   |
| ----------------------- | --------------------------------------------- |
| `npm run start`         | Inicia el servidor de Expo.                   |
| `npm run start:clear`   | Inicia Expo limpiando la caché.               |
| `npm run android`       | Abre la app en Android.                       |
| `npm run ios`           | Abre la app en iOS.                           |
| `npm run web`           | Abre la app en el navegador.                  |
| `npm run typecheck`     | Verifica TypeScript sin emitir archivos.      |
| `npm run lint`          | Ejecuta ESLint con la configuración de Expo.  |
| `npm run format`        | Formatea con Prettier.                        |
| `npm run db:push`       | Aplica migraciones y seed al proyecto remoto. |
| `npm run db:push:local` | Aplica migraciones y seed con Docker local.   |
| `npm run db:types`      | Genera tipos desde el proyecto vinculado.     |
| `npm run db:reset`      | Reinicia la base local de Supabase.           |

## Supabase

Para vincular el proyecto y aplicar el esquema:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npm run db:push
npm run db:types
```

Completa `.env` con el Project URL y la Publishable key del dashboard. No uses la Secret key ni `service_role` en la app.

## QA

Verificación automatizada:

```bash
npm run typecheck
npm run lint
npm run format:check
npx expo-doctor
npx expo install --check
npx expo export --platform web
npx supabase migration list --remote
```

Smoke test manual en dispositivo o web: registro → onboarding → publicar pedido con foto → abrir el Explorar (tu pedido no aparece) → otra cuenta envía oferta → aceptar → chatear → marcar completado → calificar → revisar reputación y actividad.

## Autenticación

La app usa email/password con flujo PKCE. Configura en Supabase (Authentication → URL Configuration) las redirect URLs:

- `yotengoapp://auth/callback` para development build.
- `exp://127.0.0.1:8081/--/auth/callback` o la URL que muestre Expo Go.
- `http://localhost:8081/auth/callback` para web en desarrollo.

El onboarding se exige mientras el perfil no tenga barrio. El avatar se guarda en el bucket `avatars`; el perfil se crea automáticamente al registrarse.

## Estructura

```text
src/app/            Rutas de Expo Router (auth, onboarding, tabs, perfil público, actividad)
src/components/     Componentes de UI, auth, perfil, pedidos, ofertas, chat y reseñas
src/features/       Lógica de auth, perfil, pedidos, ofertas, chat y reseñas
src/lib/            Supabase, query client, formato y utilidades
src/theme/          Tokens visuales
src/types/          Tipos de dominio y tipos generados de Supabase
src/validation/     Esquemas Zod de formularios
supabase/           Migraciones, config y seed
docs/               Plan de arquitectura y mockups
```

## Documentación

- `docs/plan-yotengoapp.html`: arquitectura, modelo de datos, fases y decisiones.
- `docs/mockups/index.html`: galería de pantallas de referencia.
- `AGENTS.md`: convenciones técnicas para futuras sesiones de desarrollo.
