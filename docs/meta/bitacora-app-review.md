# Bitácora · App Review · Atendia · Cositas

## Estado

- App Meta: PENDIENTE de configurar en el portafolio verificado de `COSITAS DELICIOSAS S.A.S`.
- Código de revisión: listo. Build de producción y lint en verde el 2026-12-07.
- Legal: `privacy`, `terms`, `service-conditions` y `data-deletion` publicables en `atendia-cositas.vercel.app`.
- Callback de eliminación: `POST/GET /api/meta/data-deletion` con validación de `signed_request`.
- Callback de desautorización: `POST /api/meta/deauthorize`.
- Webhook: `messages`, `account_update`, `smb_message_echoes`, `history`, `smb_app_state_sync`; valida `X-Hub-Signature-256`.
- Video: PENDIENTE de grabar.
- Envío: PENDIENTE.

## Datos de la app

- App ID: PENDIENTE
- `config_id`: PENDIENTE
- WABA ID de prueba: PENDIENTE
- Phone Number ID de prueba: PENDIENTE
- Destinatario permitido: PENDIENTE
- Usuario de prueba del revisor: PENDIENTE

## Cronología

| Fecha | Hecho |
|---|---|
| 2026-12-07 | Copia de Suscripta rebrandeada a Atendia/Cositas en `C:\Users\maiko\Downloads\cositas-app`. |
| 2026-12-07 | Dominio `atendia-cositas.vercel.app`, Graph `v26.0`, Embedded Signup y webhook actualizados. |
| 2026-12-07 | Páginas legales, formulario de eliminación y callbacks de Meta implementados. |
| 2026-12-07 | `npm ci`, `npm run lint` y `npm run build` ejecutados sin errores. |
| 2026-12-07 | Ficha SaaS, hoja de campos, textos y gestión de datos creados en `docs/meta/`. |
| 2026-12-07 | Ícono 1024×1024 generado en `public/atendia-icon-1024.png`. |

## Pendientes antes de enviar

1. Crear o confirmar la app Meta en el portafolio de Cositas y anotar App ID.
2. Crear el ajuste de Embedded Signup y anotar `config_id`.
3. Desplegar la app en Vercel con el dominio `atendia-cositas.vercel.app` y las variables de `.env.example`.
4. Ejecutar `supabase_setup.sql` en el proyecto de Supabase de Cositas.
5. Configurar el número de prueba y el destinatario permitido.
6. Crear el usuario de prueba del revisor y verificar que pueda iniciar sesión sin confirmación de correo.
7. Grabar los dos videos con el flujo completo.
8. Enviar la revisión y anotar fecha y textos usados.

## Decisiones

- Se usa una sola app de Cositas con el código de Atendia. Cuando se aprueben los permisos, se puede actualizar el código a Coexis manteniendo el mismo App ID, dominio, portafolio y URLs legales.
- No se usa una app desechable: la aprobación queda asociada al App ID.
- Coexis no se modifica para el review; Atendia aporta inbox, envío, plantillas y webhook.
