import crypto from 'node:crypto';

import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';

interface WebhookStatusError {
    code?: number | string;
    title?: string;
    message?: string;
}

interface WebhookStatus {
    id?: string;
    recipient_id?: string;
    status?: string;
    timestamp?: string;
    errors?: WebhookStatusError[];
}

interface WebhookMessageText {
    body?: string;
}

interface WebhookMessage {
    id?: string;
    from?: string;
    to?: string;
    timestamp?: string;
    type?: string;
    text?: WebhookMessageText;
}

interface WebhookChangeValue {
    metadata?: {
        display_phone_number?: string;
        phone_number_id?: string;
    };
    messages?: WebhookMessage[];
    statuses?: WebhookStatus[];
    message_echoes?: WebhookMessage[];
    event?: string;
    phone_number?: string;
}

interface WebhookChange {
    field?: string;
    value?: WebhookChangeValue;
}

interface WebhookEntry {
    id?: string;
    changes?: WebhookChange[];
}

interface WhatsAppWebhookPayload {
    entry?: WebhookEntry[];
}

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (
        mode === 'subscribe' &&
        token &&
        token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN &&
        challenge
    ) {
        return new NextResponse(challenge, { status: 200 });
    }

    return NextResponse.json({ error: 'Webhook verification failed.' }, { status: 403 });
}

export async function POST(request: NextRequest) {
    try {
        const rawBody = await request.text();
        const signature = request.headers.get('x-hub-signature-256');
        const appSecret = process.env.FACEBOOK_APP_SECRET;

        if (!appSecret) {
            console.error('[Atendia] FACEBOOK_APP_SECRET is not configured for webhook validation.');
            return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 500 });
        }

        if (!signature || !signature.startsWith('sha256=')) {
            return NextResponse.json({ error: 'Missing webhook signature.' }, { status: 401 });
        }

        const expectedSignature = `sha256=${crypto
            .createHmac('sha256', appSecret)
            .update(rawBody)
            .digest('hex')}`;
        const providedBuffer = Buffer.from(signature, 'utf8');
        const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

        if (
            providedBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
        ) {
            return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
        }

        const payload = JSON.parse(rawBody) as WhatsAppWebhookPayload;
        const events = (payload.entry ?? [])
            .flatMap((entry) => {
                const wabaId = entry.id ?? null;

                return (entry.changes ?? [])
                    .filter(
                        (change) =>
                            change.field === 'messages' || change.field === 'smb_message_echoes'
                    )
                    .flatMap((change) => {
                        const value = change?.value ?? {};
                        const metadata = value.metadata ?? {};
                        const statusEvents = (value.statuses ?? []).map((status) => {
                            const firstError = status?.errors?.[0] ?? null;

                            return {
                                phone_number_id: metadata.phone_number_id ?? null,
                                message_id: status.id,
                                recipient_phone: status.recipient_id ?? null,
                                direction: 'outbound',
                                status: status.status ?? 'unknown',
                                error_code: firstError?.code ? String(firstError.code) : null,
                                error_title: firstError?.title ?? null,
                                error_message: firstError?.message ?? null,
                                raw_payload: status,
                                last_event_at: status.timestamp
                                    ? new Date(Number(status.timestamp) * 1000).toISOString()
                                    : new Date().toISOString(),
                                updated_at: new Date().toISOString(),
                            };
                        });

                        const inboundEvents = (value.messages ?? []).map((message) => ({
                            phone_number_id: metadata.phone_number_id ?? null,
                            message_id: message.id,
                            recipient_phone: message.from ?? null,
                            direction: 'inbound',
                            message_text:
                                message.type === 'text' ? message.text?.body ?? null : null,
                            status: 'received',
                            raw_payload: message,
                            last_event_at: message.timestamp
                                ? new Date(Number(message.timestamp) * 1000).toISOString()
                                : new Date().toISOString(),
                            updated_at: new Date().toISOString(),
                        }));

                        const echoEvents = (value.message_echoes ?? []).map((message) => ({
                            phone_number_id: metadata.phone_number_id ?? null,
                            message_id: message.id,
                            recipient_phone: message.to ?? null,
                            direction: 'outbound',
                            message_text:
                                message.type === 'text' ? message.text?.body ?? null : null,
                            status: 'sent',
                            raw_payload: message,
                            last_event_at: message.timestamp
                                ? new Date(Number(message.timestamp) * 1000).toISOString()
                                : new Date().toISOString(),
                            updated_at: new Date().toISOString(),
                        }));

                        return [...statusEvents, ...inboundEvents, ...echoEvents].map((event) => ({
                            ...event,
                            waba_id: wabaId,
                        }));
                    });
            })
            .filter((event) => event.message_id);

        if (events.length) {
            const supabaseAdmin = await createAdminClient();
            const phoneNumberIds = [
                ...new Set(events.map((event) => event.phone_number_id).filter(Boolean)),
            ] as string[];
            const userIdByPhoneNumberId = new Map<string, string | null>();

            if (phoneNumberIds.length) {
                const { data: connections } = await supabaseAdmin
                    .from('whatsapp_connections')
                    .select('phone_number_id,user_id')
                    .in('phone_number_id', phoneNumberIds);

                for (const connection of connections ?? []) {
                    if (connection.phone_number_id) {
                        userIdByPhoneNumberId.set(
                            connection.phone_number_id,
                            connection.user_id ?? null
                        );
                    }
                }
            }

            const eventsWithUser = events.map((event) => {
                const userId = event.phone_number_id
                    ? userIdByPhoneNumberId.get(event.phone_number_id)
                    : null;

                return userId ? { ...event, user_id: userId } : event;
            });

            const { error } = await supabaseAdmin
                .from('whatsapp_message_events')
                .upsert(eventsWithUser, { onConflict: 'message_id' });

            if (error) {
                if (error.message?.toLowerCase().includes('message_text')) {
                    console.error(
                        '[Atendia] WhatsApp webhook schema mismatch: add message_text to whatsapp_message_events.'
                    );
                }
                console.error('[Atendia] Could not persist WhatsApp webhook statuses:', error);
            }
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error('[Atendia] WhatsApp webhook error:', error);
        return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
    }
}
