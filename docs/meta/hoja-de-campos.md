# Hoja de campos · Atendia · Meta Tech Provider

> Datos reales de Cositas. Los secretos no están aquí: viven en `.env.local` / Vercel.
> Marca cada casilla al pegarla.

## 1. Crear aplicación

- [ ] Nombre de la aplicación: `Atendia`
- [ ] Caso de uso: **Conectar en WhatsApp** (solo ese)
- [ ] Portafolio comercial: `COSITAS DELICIOSAS S.A.S` (verificado)

## 2. Configuración de la aplicación → Información básica

- [ ] Nombre para mostrar: `Atendia`
- [ ] Espacio de nombres: `atendia-cositas`
- [ ] Dominios de la aplicación: `atendia-cositas.vercel.app`
- [ ] Correo de contacto: `soporte@cositasdeliciosas.co`
- [ ] URL de la política de privacidad: `https://atendia-cositas.vercel.app/privacy`
- [ ] URL de las condiciones del servicio: `https://atendia-cositas.vercel.app/terms`
- [ ] Eliminación de datos de usuario → *URL de devolución de llamada*: `https://atendia-cositas.vercel.app/api/meta/data-deletion`
- [ ] Ícono: `public/atendia-icon-1024.png` (exactamente 1024×1024)
- [ ] Categoría: `Mensajes`
- [ ] Añadir plataforma → **Sitio web** → URL: `https://atendia-cositas.vercel.app`
- [ ] Delegado de protección de datos (solo UE): no aplica (Colombia)
- [ ] App ID anotado: `PENDIENTE` · App Secret copiado a `FACEBOOK_APP_SECRET` (no aquí)

## 3. Inicio de sesión con Facebook → Configuración

- [ ] Inicio de sesión de OAuth con cliente: **Sí**
- [ ] Inicio de sesión de OAuth web: **Sí**
- [ ] Forzar reautenticación web: **No**
- [ ] Usar modo estricto para URI de redireccionamiento: **Sí**
- [ ] Aplicar HTTPS: **Sí**
- [ ] Inicio de sesión de OAuth con navegador integrado: **Sí**
- [ ] Iniciar sesión con el SDK de JavaScript: **Sí**
- [ ] URI de redireccionamiento de OAuth válidos: `https://atendia-cositas.vercel.app/oauth/callback`
- [ ] Dominios permitidos para el SDK de JavaScript: `https://atendia-cositas.vercel.app`
- [ ] URL de devolución de llamada de desautorización: `https://atendia-cositas.vercel.app/api/meta/deauthorize`

## 4. Inicio de sesión con Facebook → Ajustes → Crear ajuste

- [ ] Nombre: `Embedded Atendia Dic 2026` (máx. 30)
- [ ] Variación: **Registro insertado de WhatsApp** (irreversible)
- [ ] Productos: WhatsApp Cloud API (irreversible)
- [ ] Caducidad del identificador: **Nunca** (irreversible)
- [ ] Activos: Cuentas de WhatsApp · permisos de tarea: `MANAGE_TEMPLATES`, `VIEW_TEMPLATES`, `VIEW_PHONE_ASSETS`, `MANAGE_PHONE_ASSETS`, `MESSAGING`
- [ ] Permisos: `whatsapp_business_management`, `whatsapp_business_messaging`
- [ ] Identificador del ajuste copiado a `NEXT_PUBLIC_FACEBOOK_CONFIG_ID`: `PENDIENTE`

## 5. Webhooks (Casos de uso → Personalizar → Configuración)

- [ ] URL de devolución de llamada: `https://atendia-cositas.vercel.app/api/whatsapp/webhook`
- [ ] Identificador de verificación: valor de `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
- [ ] Campos suscritos: `messages`, `message_template_status_update`, `account_update`, `smb_message_echoes`, `history`, `smb_app_state_sync`

## 6. Número de prueba y token de sistema

- [ ] Destinatario permitido añadido: `PENDIENTE`
- [ ] Usuario del sistema (Admin): `PENDIENTE`
- [ ] Activos asignados: app `Atendia` + cuenta de WhatsApp de prueba + su cuenta de mensajes (control total)
- [ ] Token generado con los 2 permisos → `REVIEW_SYSTEM_USER_TOKEN` (solo si el backend conecta el número server-to-server)
- [ ] WABA ID: `PENDIENTE` · Phone Number ID: `PENDIENTE`
- [ ] `npm run review:user` ejecutado con `REVIEW_USER_EMAIL` / `REVIEW_USER_PASSWORD` y el User ID guardado en `REVIEW_TENANT_USER_ID`
- [ ] `npm run review:seed` ejecutado con el token, WABA ID, Phone Number ID y `REVIEW_SEED_CONFIRM=yes`

## 7. Publicar

- [ ] App publicada (menú lateral → Publicar)
- [ ] Entra un mensaje real a la bandeja y sale una respuesta

## 8. Revisión de la aplicación

- [ ] Permisos en la solicitud: solo los dos de WhatsApp (`public_profile` se envía después, el día de la aprobación)
- [ ] Instrucciones para el revisor en inglés, con la URL `https://atendia-cositas.vercel.app/login` y credenciales de la app
- [ ] Descripción de la empresa (sin URLs): ver `docs/meta/textos-app-review.md`
- [ ] Texto de `whatsapp_business_management` listo
- [ ] Video de management subido
- [ ] Texto de `whatsapp_business_messaging` listo
- [ ] Video de messaging subido
- [ ] Los cuatro requisitos en verde en cada permiso

## 9. Gestión de datos

- [ ] ¿Proveedores con acceso a datos de la plataforma?: **Sí**
- [ ] `Vercel Inc.` · categoría `Soluciones y servicios de TI` · país `Estados Unidos`
- [ ] `Supabase Inc.` · categoría `Soluciones y servicios de TI` · país `Estados Unidos`
- [ ] `Meta Platforms, Inc.` · categoría `Soluciones y servicios de TI` · país `Estados Unidos`
- [ ] Responsable de los datos: `COSITAS DELICIOSAS S.A.S` · país `Colombia`
- [ ] ¿Datos a autoridades públicas en 12 meses?: `No`
- [ ] Políticas implementadas: revisión de legalidad, impugnación, minimización, documentación de solicitudes

## 10. Enviar

- [ ] Confirmo y envío
- [ ] Fecha de envío anotada en `docs/meta/bitacora-app-review.md`
- [ ] Captura del estado "Revisión en curso" guardada
