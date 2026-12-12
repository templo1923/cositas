# Textos del envío · Atendia · Cositas

> Inglés. Cada permiso lleva su propio texto y cuenta, en el mismo orden, lo que muestra su video.

## Descripción corta de la empresa

```text
Multitenant WhatsApp messaging platform for sales and customer service. Each business connects its own WhatsApp Business Account and manages templates and conversations from an isolated workspace.
```

## Descripción larga

```text
Atendia is a multitenant customer-communications platform operated by COSITAS DELICIOSAS S.A.S (Colombia). Each customer business connects and keeps ownership of its own WhatsApp Business Account and phone number through Meta's Embedded Signup. Inside its isolated workspace the business can view its connected assets, manage and create message templates, send approved templates or customer-service replies to opted-in recipients, receive customer messages, and monitor delivery status. Atendia never sells contact data and never sends messages on its own behalf.
```

## `whatsapp_business_management`

```text
Atendia uses whatsapp_business_management so that an administrator of a customer business can connect the business's own WhatsApp Business Account (WABA) through Embedded Signup and manage the WhatsApp assets that the business explicitly authorizes.

What the permission enables in the product:
1. Read the connected WABA and business phone number (display number, verified name, WABA ID, phone number ID) and show them in the WhatsApp section.
2. Subscribe the WABA to our webhooks so the business receives template status updates.
3. List the WABA's message templates with the status returned by Meta.
4. Create a new message template from the Plantillas section and submit it to Meta for approval, then synchronize its status.

Each business only sees and manages its own assets; workspaces are isolated by organization ID. Without this permission the business could not connect its account or manage templates from Atendia.

The screencast is recorded before Advanced Access, so it uses the Test WhatsApp Business Account and test phone number that Meta provides to the app. It shows, in this order: sign-in to a dedicated test workspace at https://atendia-cositas.vercel.app/login with Atendia credentials (not Facebook credentials); the "Conectar con Meta" button opening Meta's Embedded Signup dialog (Facebook Login for Business) where the business administrator selects a business portfolio and grants the permission; the WhatsApp section with the connected test number, verified business name and status; the Plantillas section with the template list read from Meta; the creation of a real UTILITY template from Atendia; and the new template in the list with the status Meta returns. Because Advanced Access is not granted yet, no external business is onboarded in this recording: the test number shown was connected server-side by our backend using a System User access token, which is the same server-to-server sequence (token exchange, webhook subscription, phone registration) that runs after a real Embedded Signup. Asset management calls are performed server-side with that token, so the Meta front-end login is not visible for those API calls (App Review screencast note 5).

Note: the product UI is in Spanish. Every step in the video is annotated with English captions.
```

## `whatsapp_business_messaging`

```text
Atendia uses whatsapp_business_messaging so that each customer business can message people who have consented to receive WhatsApp messages from that business, and can receive their replies in the same inbox.

What the permission enables in the product:
1. Send an approved message template to start a conversation with an opted-in contact.
2. Send free-form customer-service replies inside an open 24-hour conversation window from the Inbox.
3. Receive customer messages and delivery status updates through webhooks and display them in the Inbox.
4. Register the business phone number after Embedded Signup.

Messages are always sent from the business's own phone number to its own contacts; Atendia never sends messages on its own behalf and never shares one business's contacts with another.

The screencast is recorded before Advanced Access, so it uses Meta's test phone number connected to a dedicated test workspace at https://atendia-cositas.vercel.app/login and a real recipient phone that has opted in and is listed as an allowed recipient of the test number. It shows, in this order: sign-in with Atendia credentials; the "Conectar con Meta" button opening Meta's Embedded Signup dialog where the business administrator selects a portfolio and grants the permission; the connected test number in the WhatsApp section; the customer writing to the business from their own WhatsApp; that message arriving in the Conversaciones inbox through webhooks; a customer-service reply sent from Conversaciones and delivered to the phone; the approved hello_world template being sent from Atendia; the outgoing template in the inbox with the status reported by Meta; and the template received in the recipient's WhatsApp. Because Advanced Access is not granted yet, the test number was connected server-side by our backend using a System User access token, and messages are sent server-side with that token, so the Meta front-end login is not visible for those API calls (App Review screencast note 5).

Note: the product UI is in Spanish. Every step in the video is annotated with English captions.
```

## Antes de pegar

- [ ] El texto de management cuenta los mismos pasos, en el mismo orden, que su video.
- [ ] El texto de messaging cuenta los mismos pasos, en el mismo orden, que su video.
- [ ] Ambos mencionan el token de usuario del sistema si así se conectó el número.
- [ ] Están en inglés y sin placeholders.
- [ ] Ningún dato contradice la política de privacidad publicada.
