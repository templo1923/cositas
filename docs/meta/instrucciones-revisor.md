# Instrucciones para el revisor · Atendia · Cositas

> Inglés. Reemplazar las credenciales de prueba por las reales antes de pegar en Meta. No escribir la contraseña en el chat.

```text
Platform: Website — https://atendia-cositas.vercel.app/login

Atendia is a multitenant WhatsApp messaging platform (Tech Provider). A
customer business connects its own WhatsApp Business Account through Embedded
Signup, which runs on Facebook Login for Business. We use
whatsapp_business_management to access the WABA and phone number the customer
selects, and whatsapp_business_messaging to send and receive messages for it.

The interface is in Spanish; the labels below are shown exactly as they appear.

Steps to test:
1. Open https://atendia-cositas.vercel.app/login and sign in with the test account below.
2. Click "WhatsApp" in the menu; it opens the WhatsApp settings page.
3. Click "Conectar con Meta". Allow pop-ups if the browser blocks them.
4. The Facebook Login for Business / Embedded Signup dialog opens. Select or
   create a business, a WhatsApp Business Account and a phone number, and grant
   the requested permissions.
5. When the dialog closes, the page shows the connected WhatsApp assets.
6. Open "Conversaciones" to see inbound messages and send a reply.
7. On the "WhatsApp" page, scroll to "Plantillas" to list approved templates and create a new one.

Test credentials (application account, not a Facebook account):
Email: TEST-USER-EMAIL
Password: TEST-USER-PASSWORD
```

## Campos que pide Meta

- Plataforma: **Sitio web**
- URL de inicio de sesión: `https://atendia-cositas.vercel.app/login`
- ¿Está integrado el inicio de sesión con Facebook?: **Sí**
- Pago, descarga y geobloqueo: en blanco salvo que apliquen.

## Después de la aprobación de WhatsApp

Enviar `public_profile` el mismo día con las mismas instrucciones, actualizando la URL y las credenciales si cambian. No volver a grabar videos de WhatsApp: los dos permisos aparecen como renovación.
