# Ficha del SaaS · Atendia · Cositas

> Datos que alimentan la app de Meta, el formulario de revisión y la gestión de datos. No contiene secretos.

| Dato | Valor |
|---|---|
| Nombre del producto | `Atendia` |
| Dominio principal | `atendia-cositas.vercel.app` |
| URL del espacio de revisión | `https://atendia-cositas.vercel.app/login` (credenciales de prueba pendientes) |
| Correo de contacto | `soporte@cositasdeliciosas.co` |
| Política de privacidad | `https://atendia-cositas.vercel.app/privacy` |
| Condiciones del servicio | `https://atendia-cositas.vercel.app/terms` |
| Condiciones del servicio (página adicional) | `https://atendia-cositas.vercel.app/service-conditions` |
| Eliminación de datos (callback) | `https://atendia-cositas.vercel.app/api/meta/data-deletion` |
| Eliminación de datos (página) | `https://atendia-cositas.vercel.app/data-deletion` |
| Ícono | `public/atendia-icon-1024.png` (1024×1024, RGB, sin transparencia) |
| Categoría de la app | `Mensajes` |
| Razón social exacta | `COSITAS DELICIOSAS S.A.S` |
| NIT | `901.237.005-3` |
| País del responsable | `Colombia` |
| Dirección legal | `CL 5 65 15 OF 301, MEDELLIN, ANTIOQUIA 05001` |
| ¿Opera en la UE? | No |
| Proveedores con acceso a datos | Vercel Inc. (hosting, EE. UU.), Supabase Inc. (base de datos y auth, EE. UU.), Meta Platforms, Inc. (WhatsApp Cloud API, EE. UU.) |
| ¿IA en el producto? | No |
| Modelo de negocio | SaaS multi-tenant |
| App ID | PENDIENTE |
| WABA ID (prueba) | PENDIENTE |
| Phone Number ID (prueba) | PENDIENTE |
| Nombres de variables de entorno | `NEXT_PUBLIC_FACEBOOK_APP_ID`, `NEXT_PUBLIC_FACEBOOK_CONFIG_ID`, `FACEBOOK_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `NEXT_PUBLIC_OAUTH_REDIRECT_URI`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |

## Preguntas pendientes

1. ¿La app Meta ya creada vive en el portafolio verificado de `COSITAS DELICIOSAS S.A.S`? Confirmar App ID y `config_id`.
2. ¿El número de prueba será el número de prueba de Meta o un número real de Cositas? Anotar WABA ID y Phone Number ID.
3. ¿Cositas opera el SaaS o solo presta el portafolio comercial? Si solo presta el portafolio, la app debe crearse en el portafolio de quien opera el servicio.
4. Definir el usuario de prueba del revisor (correo y contraseña de la app, no de Facebook) y confirmar que no requiere verificación de correo.

## Señales de alarma

- La razón social del formulario no coincide con `COSITAS DELICIOSAS S.A.S`.
- La política de privacidad publicada no menciona WhatsApp/Meta, Vercel o Supabase.
- El correo de contacto no es del dominio.
- El portafolio o la WABA tienen restricciones activas.
