# Meta App Review — Atendia (Cositas)

## App facts

- App name: **Atendia**
- Legal entity: **COSITAS DELICIOSAS S.A.S**
- NIT: **901.237.005-3**
- Business Manager: **COSITAS DELICIOSAS S.A.S**
- Domain: **https://atendia-cositas.vercel.app**
- WhatsApp settings: **https://atendia-cositas.vercel.app/dashboard/whatsapp**
- Privacy policy: **https://atendia-cositas.vercel.app/privacy**
- Terms: **https://atendia-cositas.vercel.app/terms**
- Data deletion: **https://atendia-cositas.vercel.app/data-deletion**
- Data deletion callback: **https://atendia-cositas.vercel.app/api/meta/data-deletion**
- Deauthorize callback: **https://atendia-cositas.vercel.app/api/meta/deauthorize**
- Webhook: **https://atendia-cositas.vercel.app/api/whatsapp/webhook**

## Why Meta rejected the previous submission

Meta did not reject the use case. The rejection was about incomplete evidence. The reviewer said the screencast did not show:

- The full Meta login flow
- The user granting the requested permissions
- The complete in-app experience for the requested permissions

The new recording must prove both permissions end to end.

## Permissions requested

- `whatsapp_business_management`
  - Connect a business number through Embedded Signup
  - Read the WABA, phone number profile, quality, verification and throughput
  - Read approved templates and create a template
  - Show the connection inside the app
- `whatsapp_business_messaging`
  - Send a real approved template from the connected business number
  - Receive a reply from the recipient in the app inbox
  - Reply from the inbox within the 24-hour window
  - Show delivery/read status and webhook events

## Product flow

Atendia is a WhatsApp business messaging platform for sales, customer service and reminders. A business can:

1. Create an account and sign in.
2. Connect its own WhatsApp Business account with Meta Embedded Signup.
3. See the connected phone number, WABA, quality and verification status.
4. Read and create templates.
5. Send approved templates to opted-in customers.
6. Receive customer replies in the inbox and answer them.
7. Review delivery, read and error events.
8. Request data deletion and revoke the integration.

## Recording script

Record the app UI as-is: the WhatsApp settings page and the rest of the app are in Spanish. Add English captions to every step. Keep the browser zoom at 100% and show the full browser window.

1. Start on `https://atendia-cositas.vercel.app/login`.
2. Sign in with the test account.
3. Open `/dashboard/whatsapp` and explain that Atendia is a WhatsApp business messaging platform for sales, customer service and reminders.
4. Click **Conectar con Meta**.
5. Show the full Meta login.
6. Show the permission grant.
7. Show the business selection and phone number linking.
8. Return to Atendia and show:
   - Connected phone number
   - Verified business name
   - Quality rating, verification status and throughput
   - Approved templates loaded from Meta
9. In **Crear plantilla**, show the template form and create a template. If Meta approval takes time, use an already approved template for the send step.
10. In **Enviar mensaje de prueba**:
    - Enter a real test recipient phone in E.164 format
    - Select an approved template
    - Fill the variables
    - Click **Enviar mensaje de prueba**
11. Show the success state and the Meta message ID.
12. Show the recipient device receiving the WhatsApp message.
13. From the recipient device, reply to the message.
14. Return to Atendia and open `/dashboard/conversations`.
15. Show the inbound message in the inbox.
16. Reply from the inbox.
17. Show the recipient device receiving the reply.
18. Show the delivery/read status and the message events in Atendia.
19. State clearly:
    - `whatsapp_business_management` is used to onboard and read WhatsApp business assets.
    - `whatsapp_business_messaging` is used to send templates and exchange customer conversations.

## Submission notes to paste into App Review

Use case summary:

Atendia is a WhatsApp business messaging platform operated by COSITAS DELICIOSAS S.A.S. Businesses connect their own WhatsApp Business account through Meta Embedded Signup, manage their WhatsApp assets and templates, send approved messages to opted-in customers, and handle customer conversations from a single inbox.

Permission usage:

- `whatsapp_business_management`
  - Connect the business phone number through Embedded Signup.
  - Read the business phone number profile, WABA, quality, verification and throughput.
  - Read and create approved WhatsApp templates so the business can manage its messaging operations inside Atendia.
- `whatsapp_business_messaging`
  - Send approved templates from the connected business phone number to opted-in customers.
  - Receive customer replies and allow the business to answer them inside the Atendia inbox.
  - Show delivery, read and error status for each message.

If asked about auth:

This app uses Meta Embedded Signup on the frontend to connect the business account, then exchanges the returned authorization code on the backend to store the business-scoped token securely. The full frontend login, permission grant, business selection and in-app experience are shown in the screencast.

## Preconditions before recording

- The app is deployed at `https://atendia-cositas.vercel.app` with valid environment variables.
- The Supabase schema from `supabase_setup.sql` is applied.
- A test user exists and can sign in without email confirmation.
- A test WABA and phone number are available.
- The test phone number can send and receive messages.
- At least one approved template exists in the test WABA.
- The recipient phone is a real WhatsApp number and has opted in.
- The app-level webhook is subscribed to: `messages`, `message_template_status_update`, `account_update`, `smb_message_echoes`, `history`, `smb_app_state_sync`.
- The WABA is subscribed with `POST /{waba_id}/subscribed_apps` using `subscribed_fields=messages,account_update,history,smb_app_state_sync,smb_message_echoes`.
- The recording shows both permissions and the inbox reply flow.

## Evidence checklist

- [ ] Full login and permission grant
- [ ] Business and phone selection
- [ ] Connected phone profile read from Meta
- [ ] Approved templates read from Meta
- [ ] Template creation
- [ ] Template send
- [ ] Recipient receives the template
- [ ] Recipient replies
- [ ] Inbox receives the reply
- [ ] Agent replies from the inbox
- [ ] Recipient receives the agent reply
- [ ] Delivery/read status and webhook event
- [ ] Privacy, terms and data deletion pages live

## After approval

Approval belongs to the App ID. Keep the same App ID, Business Manager, domain, redirect URI, webhook and legal pages when the code is updated. If the final product uses the same permissions for the same use case, updating the code is an app update, not a new app. If the final product needs a permission that was not reviewed, submit a new App Review for that permission.
