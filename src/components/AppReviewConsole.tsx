'use client';

import Link from 'next/link';
import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { EmbeddedSignupButton } from '@/components/EmbeddedSignupButton';
import {
    createWhatsAppTemplate,
    getWhatsAppMessageEventStatus,
    getWhatsAppReviewBundle,
    sendWhatsAppTestTemplate,
    sendWhatsAppTextMessage,
} from '@/app/actions/whatsapp';

interface ReviewConnection {
    wabaId: string;
    phoneNumberId: string;
    displayPhoneNumber?: string | null;
    verifiedName?: string | null;
    status?: string | null;
}

interface ReviewPhoneProfile {
    id: string;
    display_phone_number?: string;
    verified_name?: string;
    quality_rating?: string;
    code_verification_status?: string;
    name_status?: string;
    platform_type?: string;
    throughput?: {
        level?: string;
    };
}

interface ReviewTemplate {
    id: string;
    name: string;
    status: string;
    language: string;
    category?: string;
    sub_category?: string;
}

interface ReviewBundle {
    connection: ReviewConnection | null;
    phoneProfile: ReviewPhoneProfile | null;
    templates: ReviewTemplate[];
    subscribedApps: Array<{
        id?: string;
        name?: string;
        link?: string;
    }>;
    recentMessageEvents: Array<{
        messageId: string;
        direction?: string | null;
        recipientPhone?: string | null;
        templateName?: string | null;
        messageText?: string | null;
        status: string;
        errorCode?: string | null;
        errorMessage?: string | null;
        updatedAt?: string | null;
    }>;
}

type ReviewEvent = ReviewBundle['recentMessageEvents'][number];

interface RecentThread {
    phone: string;
    events: ReviewEvent[];
    lastMessage: string;
    lastUpdatedAt?: string | null;
}

const EMPTY_REVIEW_BUNDLE: ReviewBundle = {
    connection: null,
    phoneProfile: null,
    templates: [],
    subscribedApps: [],
    recentMessageEvents: [],
};

const FINAL_MESSAGE_STATUSES = new Set(['delivered', 'read', 'failed']);

function formatMessageStatusLabel(status: string) {
    const normalized = status.trim().toLowerCase();
    const labels: Record<string, string> = {
        accepted: 'Aceptado',
        delivered: 'Entregado',
        failed: 'Fallido',
        pending: 'Pendiente',
        read: 'Leído',
        sent: 'Enviado',
    };

    if (!normalized) {
        return 'Sin estado';
    }

    return labels[normalized] ?? normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function formatDirection(value?: string | null) {
    const normalized = value?.trim().toLowerCase();

    if (normalized === 'outbound') {
        return 'Saliente';
    }

    if (normalized === 'inbound' || normalized === 'received') {
        return 'Entrante';
    }

    return 'Evento';
}

function formatEventTimestamp(value?: string | null) {
    if (!value) {
        return 'Ahora';
    }

    return new Date(value).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function messageStatusTone(status: string) {
    const normalized = status.trim().toLowerCase();

    if (normalized === 'delivered' || normalized === 'read') {
        return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    }

    if (normalized === 'failed') {
        return 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-300';
    }

    if (normalized === 'accepted' || normalized === 'sent' || normalized === 'received') {
        return 'border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-300';
    }

    return 'border-[var(--card-border)] bg-[var(--badge-bg)] text-[var(--badge-text)]';
}

function formatQualityRating(value?: string) {
    const labels: Record<string, string> = {
        GREEN: 'Alta',
        RED: 'Baja',
        YELLOW: 'Media',
    };

    return value ? labels[value.toUpperCase()] ?? value : 'No disponible';
}

function formatVerificationStatus(value?: string) {
    const labels: Record<string, string> = {
        EXPIRED: 'Expirada',
        NOT_VERIFIED: 'No verificado',
        VERIFIED: 'Verificado',
    };

    return value ? labels[value.toUpperCase()] ?? value : 'No disponible';
}

function formatThroughputLevel(value?: string) {
    const labels: Record<string, string> = {
        HIGH: 'Alta',
        STANDARD: 'Estándar',
    };

    return value ? labels[value.toUpperCase()] ?? value : 'No disponible';
}

function formatTemplateStatus(value?: string) {
    const labels: Record<string, string> = {
        APPROVED: 'Aprobada',
        DISABLED: 'Deshabilitada',
        IN_APPEAL: 'En apelación',
        PAUSED: 'Pausada',
        PENDING: 'En revisión',
        PENDING_DELETION: 'Eliminación pendiente',
        REJECTED: 'Rechazada',
    };

    return value ? labels[value.toUpperCase()] ?? value : 'Sin estado';
}

function formatTemplateCategory(value?: string) {
    const labels: Record<string, string> = {
        AUTHENTICATION: 'Autenticación',
        MARKETING: 'Marketing',
        UTILITY: 'Utilidad',
    };

    return value ? labels[value.toUpperCase()] ?? value : 'Sin categoría';
}

function templateStatusTone(value?: string) {
    const normalized = value?.trim().toUpperCase();

    if (normalized === 'APPROVED') {
        return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    }

    if (normalized?.includes('REJECT')) {
        return 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-300';
    }

    if (normalized === 'PAUSED' || normalized === 'DISABLED' || normalized === 'PENDING_DELETION') {
        return 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300';
    }

    return 'border-[var(--card-border)] bg-[var(--badge-bg)] text-[var(--badge-text)]';
}

function WhatsAppGlyph() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5Z" />
            <path d="M8.5 9.5c.3 2.7 3.3 5.7 6 6l1.5-1.5-2-1-1 1c-.9-.4-1.6-1.1-2-2l1-1-1-2-1.5 1.5Z" />
        </svg>
    );
}

function ConnectionRequiredCard({ onConnect }: { onConnect: () => void }) {
    return (
        <div className="mt-5 rounded-xl border border-dashed border-[var(--card-border)] bg-[var(--card-hover)] p-5">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Conecta tu WhatsApp para continuar</p>
            <p className="mt-1 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
                Necesitas un número vinculado para crear plantillas y enviar mensajes de prueba.
            </p>
            <button
                type="button"
                onClick={onConnect}
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
                Ir a conexión
            </button>
        </div>
    );
}

export function AppReviewConsole() {
    const [bundle, setBundle] = useState<ReviewBundle>(EMPTY_REVIEW_BUNDLE);
    const [activeTab, setActiveTab] = useState<'conexion' | 'plantillas' | 'prueba'>('conexion');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sendResult, setSendResult] = useState<string | null>(null);
    const [templateResult, setTemplateResult] = useState<string | null>(null);
    const [sendMode, setSendMode] = useState<'text' | 'template'>('text');
    const [recipientPhone, setRecipientPhone] = useState('');
    const [manualRecipient, setManualRecipient] = useState(false);
    const [textBody, setTextBody] = useState('Hola, este es un mensaje de prueba desde Atendia.');
    const [templateName, setTemplateName] = useState('');
    const [languageCode, setLanguageCode] = useState('');
    const [bodyParameters, setBodyParameters] = useState('Cliente\nPedido 1042\nhttps://atendia-cositas.vercel.app/pedido/1042');
    const [newTemplateName, setNewTemplateName] = useState('confirmacion_pedido');
    const [newTemplateLanguage, setNewTemplateLanguage] = useState('es');
    const [newTemplateCategory, setNewTemplateCategory] = useState<'UTILITY' | 'MARKETING' | 'AUTHENTICATION'>('UTILITY');
    const [newTemplateBody, setNewTemplateBody] = useState('Hola {{1}}, tu pedido {{2}} está confirmado. Revisa los detalles en {{3}} y avísanos si necesitas ayuda.');
    const [pendingMessageId, setPendingMessageId] = useState<string | null>(null);
    const approvedTemplates = useMemo(
        () => bundle.templates.filter((template) => template.status.toUpperCase() === 'APPROVED'),
        [bundle.templates]
    );
    const recentThreads = useMemo<RecentThread[]>(() => {
        const grouped = new Map<string, ReviewEvent[]>();

        for (const event of bundle.recentMessageEvents) {
            const phone = event.recipientPhone?.trim();

            if (!phone) {
                continue;
            }

            grouped.set(phone, [...(grouped.get(phone) ?? []), event]);
        }

        return Array.from(grouped.entries())
            .map(([phone, events]) => {
                const sortedEvents = [...events].sort(
                    (left, right) =>
                        new Date(left.updatedAt ?? 0).getTime() - new Date(right.updatedAt ?? 0).getTime()
                );
                const latest = sortedEvents[sortedEvents.length - 1];

                return {
                    phone,
                    events: sortedEvents,
                    lastMessage: latest.messageText ?? latest.templateName ?? 'Evento de WhatsApp',
                    lastUpdatedAt: latest.updatedAt,
                };
            })
            .sort(
                (left, right) =>
                    new Date(right.lastUpdatedAt ?? 0).getTime() - new Date(left.lastUpdatedAt ?? 0).getTime()
            );
    }, [bundle.recentMessageEvents]);
    const selectedThread = recentThreads.find((thread) => thread.phone === recipientPhone) ?? null;
    const isManualRecipient =
        manualRecipient || (recipientPhone.trim().length > 0 && !selectedThread);

    const refreshBundle = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const reviewBundle = await getWhatsAppReviewBundle();
            setBundle(reviewBundle);

            if (reviewBundle.templates.length && !templateName) {
                const firstApproved = reviewBundle.templates.find(
                    (template) => template.status.toUpperCase() === 'APPROVED'
                ) ?? reviewBundle.templates[0];

                setTemplateName(firstApproved.name);
                setLanguageCode(firstApproved.language);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudieron cargar los datos de WhatsApp.');
        } finally {
            setIsLoading(false);
        }
    }, [templateName]);

    useEffect(() => {
        void refreshBundle();
    }, [refreshBundle]);

    useEffect(() => {
        if (!pendingMessageId) {
            return;
        }

        let isCancelled = false;
        let attempts = 0;

        const pollMessageStatus = async () => {
            try {
                const response = await getWhatsAppMessageEventStatus(pendingMessageId);

                if (isCancelled || !response.event) {
                    return;
                }

                const latestStatus = response.event.status.toLowerCase();

                if (FINAL_MESSAGE_STATUSES.has(latestStatus)) {
                    if (latestStatus === 'failed') {
                        setError(
                            `Meta aceptó la solicitud, pero la entrega final falló${response.event.errorCode ? ` (${response.event.errorCode})` : ''}${response.event.errorMessage ? `: ${response.event.errorMessage}` : '.'}`
                        );
                        setSendResult(null);
                    } else {
                        setSendResult(
                            `Entrega ${formatMessageStatusLabel(response.event.status)} para ${response.event.recipientPhone ?? 'el destinatario'}. ID de mensaje de Meta: ${response.event.messageId}.`
                        );
                        setError(null);
                    }

                    setPendingMessageId(null);
                    startTransition(() => {
                        void refreshBundle();
                    });
                }
            } catch (pollError) {
                if (!isCancelled) {
                    setError(pollError instanceof Error ? pollError.message : 'No se pudo actualizar el estado final del mensaje.');
                    setPendingMessageId(null);
                }
            }
        };

        const intervalId = window.setInterval(() => {
            attempts += 1;

            if (attempts > 10) {
                window.clearInterval(intervalId);
                if (!isCancelled) {
                    setPendingMessageId(null);
                        setSendResult((currentMessage) =>
                            currentMessage
                                ? `${currentMessage} El estado de entrega sigue pendiente.`
                                : currentMessage
                        );
                }
                return;
            }

            void pollMessageStatus();
        }, 3000);

        void pollMessageStatus();

        return () => {
            isCancelled = true;
            window.clearInterval(intervalId);
        };
    }, [pendingMessageId, refreshBundle]);

    const handleTemplateChange = (nextTemplateName: string) => {
        setTemplateName(nextTemplateName);

        const selectedTemplate = bundle.templates.find((template) => template.name === nextTemplateName);
        if (selectedTemplate) {
            setLanguageCode(selectedTemplate.language);
        }
    };

    const handleCreateTemplate = async () => {
        setIsCreatingTemplate(true);
        setError(null);
        setTemplateResult(null);

        try {
            const result = await createWhatsAppTemplate({
                name: newTemplateName,
                language: newTemplateLanguage,
                category: newTemplateCategory,
                bodyText: newTemplateBody,
            });

            if (!result.ok) {
                setError(result.error);
                return;
            }

            setTemplateResult(
                `La plantilla ${result.name} fue enviada a Meta con estado ${formatTemplateStatus(result.status)}. Actualiza la lista hasta que aparezca como aprobada.`
            );

            await refreshBundle();
            setTemplateName(result.name);
            setLanguageCode(result.language);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo crear la plantilla.');
        } finally {
            setIsCreatingTemplate(false);
        }
    };

    const handleSendTestMessage = async () => {
        setIsSending(true);
        setError(null);
        setSendResult(null);

        try {
            const result = await sendWhatsAppTestTemplate({
                recipientPhone,
                templateName,
                languageCode,
                bodyParameters: bodyParameters.split('\n'),
            });

            if (!result.ok) {
                setError(result.error);
                return;
            }

            setSendResult(
                `Meta aceptó la plantilla ${result.templateName} para ${result.recipientWaId}. Esperando el estado de entrega... ID de mensaje: ${result.messageId ?? 'no disponible'}.`
            );

            if (result.messageId) {
                setPendingMessageId(result.messageId);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo enviar el mensaje.');
        } finally {
            setIsSending(false);
        }
    };

    const handleSendTextMessage = async () => {
        setIsSending(true);
        setError(null);
        setSendResult(null);

        try {
            const result = await sendWhatsAppTextMessage({
                recipientPhone,
                bodyText: textBody,
            });

            if (!result.ok) {
                setError(result.error);
                return;
            }

            setSendResult(
                `Meta aceptó el texto para ${result.recipientWaId}. Esperando el estado de entrega... ID de mensaje: ${result.messageId ?? 'no disponible'}.`
            );

            if (result.messageId) {
                setPendingMessageId(result.messageId);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo enviar el mensaje de texto.');
        } finally {
            setIsSending(false);
        }
    };

    const handleEmbeddedSignupSuccess = () => {
        startTransition(() => {
            void refreshBundle();
        });
    };

    const isConnected = Boolean(bundle.connection);
    const displayPhone =
        bundle.connection?.displayPhoneNumber ??
        bundle.phoneProfile?.display_phone_number ??
        'Número conectado';
    const verifiedName =
        bundle.connection?.verifiedName ??
        bundle.phoneProfile?.verified_name ??
        'Cuenta de WhatsApp Business';
    const statusLabel = isLoading && !isConnected ? 'Cargando' : isConnected ? 'Activo' : 'Pendiente';
    const statusDescription =
        isLoading && !isConnected
            ? 'Cargando datos de WhatsApp...'
            : isConnected
                ? `${displayPhone} · ${verifiedName}`
                : 'Necesitas un número para crear plantillas, enviar mensajes y recibir conversaciones.';
    const tabs = [
        {
            id: 'conexion' as const,
            label: '1. Conexión',
            mobileLabel: '1. Conexión',
            meta: isConnected ? 'Conectado' : 'Sin conectar',
        },
        {
            id: 'plantillas' as const,
            label: '2. Plantillas',
            mobileLabel: '2. Plantillas',
            meta: `${approvedTemplates.length} aprobada${approvedTemplates.length === 1 ? '' : 's'}`,
        },
        {
            id: 'prueba' as const,
            label: '3. Probar envío',
            mobileLabel: '3. Probar',
            meta: 'Texto o plantilla',
        },
    ];
    const inputClass =
        'w-full rounded-xl border border-[var(--input-border)] bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-emerald-500/60';
    const labelClass = 'mb-2 block text-sm font-medium text-[var(--text-primary)]';
    const primaryButtonClass =
        'inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-500/50';
    const secondaryButtonClass =
        'inline-flex items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--card-hover)]';
    const nextButtonClass =
        'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 sm:w-auto';

    return (
        <div className="min-h-full">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                <header className="flex flex-col gap-4 border-b divider pb-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            WhatsApp Business
                        </div>
                        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                            WhatsApp
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
                            Sigue los pasos 1, 2 y 3: conecta tu número, administra plantillas y prueba el envío sin salir del panel.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                void refreshBundle();
                            }}
                            className={secondaryButtonClass}
                        >
                            {isLoading ? 'Actualizando...' : 'Actualizar'}
                        </button>
                        <Link href="/dashboard/conversations" className={secondaryButtonClass}>
                            Abrir conversaciones
                        </Link>
                    </div>
                </header>

                <div
                    className={`card mt-6 rounded-2xl border p-4 sm:p-5 ${
                        isConnected ? 'border-emerald-500/20' : 'border-amber-500/20'
                    }`}
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <span
                                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                                    isConnected ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                            />
                            <div>
                                <p className="text-sm font-semibold text-[var(--text-primary)]">
                                    {isConnected ? 'WhatsApp conectado' : 'Conecta tu WhatsApp Business'}
                                </p>
                                <p className="mt-1 text-sm text-[var(--text-secondary)]">{statusDescription}</p>
                            </div>
                        </div>
                        <span
                            className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-medium ${
                                isConnected
                                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                            }`}
                        >
                            {statusLabel}
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                        {error}
                    </div>
                )}

                <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-1">
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2.5 text-xs font-medium transition sm:flex-row sm:gap-2 sm:px-4 sm:text-sm ${
                                    isActive
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                        : 'text-[var(--text-muted)] hover:bg-[var(--card-hover)] hover:text-[var(--text-secondary)]'
                                }`}
                            >
                                <span className="truncate sm:hidden">{tab.mobileLabel}</span>
                                <span className="hidden truncate sm:inline">{tab.label}</span>
                                <span className="hidden text-[10px] font-normal text-[var(--text-muted)] sm:inline">
                                    {tab.meta}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-6">
                    {activeTab === 'conexion' && (
                        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                            <section className="card rounded-2xl border p-5 sm:p-6">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                                            Paso 1
                                        </p>
                                        <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                                            Conectar con Meta
                                        </h2>
                                        <p className="mt-1 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                                            Autoriza tu cuenta de WhatsApp Business. Atendia guarda la conexión y configura el webhook automáticamente.
                                        </p>
                                    </div>
                                    <span
                                        className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-medium ${
                                            isConnected
                                                ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                : 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                                        }`}
                                    >
                                        {isConnected ? 'Conectado' : 'Sin conexión'}
                                    </span>
                                </div>

                                <div className="mt-5 rounded-2xl border border-[var(--card-border)] bg-[var(--card-hover)] p-5 sm:p-8">
                                    <div className="flex flex-col items-center text-center">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                            <WhatsAppGlyph />
                                        </div>
                                        <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                                            {isConnected
                                                ? 'Tu número ya está vinculado'
                                                : 'Vincula tu número de WhatsApp Business'}
                                        </p>
                                        <p className="mt-1 max-w-md text-xs leading-5 text-[var(--text-muted)]">
                                            Se abre una ventana segura de Meta. Si el navegador bloquea ventanas emergentes, habilítalas para continuar.
                                        </p>
                                        <div className="mt-5">
                                            <EmbeddedSignupButton
                                                onSuccess={handleEmbeddedSignupSuccess}
                                                onError={setError}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                    {[
                                        {
                                            title: 'Elige tu cuenta',
                                            desc: 'Inicia sesión con el perfil que administra la WABA.',
                                        },
                                        {
                                            title: 'Autoriza el número',
                                            desc: 'Meta comparte el WABA y el Phone Number ID.',
                                        },
                                        {
                                            title: 'Listo para probar',
                                            desc: 'Crea plantillas y envía mensajes desde Atendia.',
                                        },
                                    ].map((step, index) => (
                                        <div
                                            key={step.title}
                                            className="rounded-xl border border-[var(--card-border)] bg-[var(--card-hover)] p-3"
                                        >
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                {index + 1}
                                            </span>
                                            <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                                                {step.title}
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                                                {step.desc}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {isConnected ? (
                                    <div className="mt-5 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('plantillas')}
                                            className={nextButtonClass}
                                        >
                                            Continuar a Plantillas
                                            <span aria-hidden="true">→</span>
                                        </button>
                                    </div>
                                ) : null}
                            </section>

                            <div className="space-y-6">
                                <section className="card rounded-2xl border p-5 sm:p-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <h2 className="text-base font-semibold text-[var(--text-primary)]">
                                                Tu número
                                            </h2>
                                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                Estado de la cuenta conectada.
                                            </p>
                                        </div>
                                        {isLoading ? (
                                            <span className="text-xs text-[var(--text-muted)]">Cargando...</span>
                                        ) : null}
                                    </div>

                                    {bundle.connection ? (
                                        <>
                                            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                                                <p className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                                                    {displayPhone}
                                                </p>
                                                <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-400">
                                                    {verifiedName}
                                                </p>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-3">
                                                {[
                                                    {
                                                        label: 'Estado',
                                                        value:
                                                            bundle.connection.status === 'active'
                                                                ? 'Activo'
                                                                : 'Inactivo',
                                                    },
                                                    {
                                                        label: 'Calidad',
                                                        value: formatQualityRating(
                                                            bundle.phoneProfile?.quality_rating
                                                        ),
                                                    },
                                                    {
                                                        label: 'Verificación',
                                                        value: formatVerificationStatus(
                                                            bundle.phoneProfile?.code_verification_status
                                                        ),
                                                    },
                                                    {
                                                        label: 'Capacidad',
                                                        value: formatThroughputLevel(
                                                            bundle.phoneProfile?.throughput?.level
                                                        ),
                                                    },
                                                ].map((item) => (
                                                    <div
                                                        key={item.label}
                                                        className="rounded-xl border border-[var(--card-border)] bg-[var(--card-hover)] p-3"
                                                    >
                                                        <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                                                            {item.label}
                                                        </p>
                                                        <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                                                            {item.value}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="mt-4 rounded-xl border border-dashed border-[var(--card-border)] bg-[var(--card-hover)] p-5 text-sm text-[var(--text-muted)]">
                                            Aún no hay un número conectado. Usa “Conectar con Meta” para empezar.
                                        </div>
                                    )}
                                </section>

                                <section className="card rounded-2xl border p-5 sm:p-6">
                                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                                        Detalles técnicos
                                    </h2>
                                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                                        IDs que Meta usa para esta conexión.
                                    </p>
                                    <dl className="mt-4 space-y-2 text-sm">
                                        <div className="rounded-lg border border-[var(--card-border)] bg-[var(--card-hover)] px-3 py-2">
                                            <dt className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
                                                WABA ID
                                            </dt>
                                            <dd className="mt-1 break-all font-mono text-xs text-[var(--text-secondary)]">
                                                {bundle.connection?.wabaId ?? 'Sin conexión'}
                                            </dd>
                                        </div>
                                        <div className="rounded-lg border border-[var(--card-border)] bg-[var(--card-hover)] px-3 py-2">
                                            <dt className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
                                                Phone Number ID
                                            </dt>
                                            <dd className="mt-1 break-all font-mono text-xs text-[var(--text-secondary)]">
                                                {bundle.connection?.phoneNumberId ?? 'Sin conexión'}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between rounded-lg border border-[var(--card-border)] bg-[var(--card-hover)] px-3 py-2">
                                            <dt className="text-[var(--text-muted)]">App suscrita</dt>
                                            <dd className="text-xs font-medium text-[var(--text-primary)]">
                                                {bundle.subscribedApps.length ? 'Sí' : 'No'}
                                            </dd>
                                        </div>
                                    </dl>
                                </section>
                            </div>
                        </div>
                    )}

                    {activeTab === 'plantillas' && (
                        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                            <section className="card rounded-2xl border p-5 sm:p-6">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                                            Paso 2
                                        </p>
                                        <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                                            Crear plantilla
                                        </h2>
                                        <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                                            Meta revisa el contenido antes de que puedas enviarlo.
                                        </p>
                                    </div>
                                    <span className="rounded-full border border-[var(--card-border)] bg-[var(--badge-bg)] px-3 py-1 text-xs text-[var(--badge-text)]">
                                        {bundle.templates.length} total
                                    </span>
                                </div>

                                {isConnected ? (
                                    <div className="mt-5 space-y-4">
                                        <div>
                                            <label className={labelClass}>Nombre de la plantilla</label>
                                            <input
                                                value={newTemplateName}
                                                onChange={(event) => setNewTemplateName(event.target.value)}
                                                placeholder="confirmacion_pedido"
                                                className={inputClass}
                                            />
                                            <p className="mt-2 text-xs text-[var(--text-muted)]">
                                                Minúsculas y guiones bajos. Ejemplo:{' '}
                                                <code className="font-mono">confirmacion_pedido</code>.
                                            </p>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={labelClass}>Idioma</label>
                                                <input
                                                    value={newTemplateLanguage}
                                                    onChange={(event) => setNewTemplateLanguage(event.target.value)}
                                                    placeholder="es"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Categoría</label>
                                                <select
                                                    value={newTemplateCategory}
                                                    onChange={(event) =>
                                                        setNewTemplateCategory(
                                                            event.target.value as
                                                                | 'UTILITY'
                                                                | 'MARKETING'
                                                                | 'AUTHENTICATION'
                                                        )
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="UTILITY">Utilidad</option>
                                                    <option value="MARKETING">Marketing</option>
                                                    <option value="AUTHENTICATION">Autenticación</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>Contenido</label>
                                            <textarea
                                                value={newTemplateBody}
                                                onChange={(event) => setNewTemplateBody(event.target.value)}
                                                rows={6}
                                                className={inputClass}
                                            />
                                            <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
                                                Usa variables secuenciales como{' '}
                                                <code className="font-mono">{'{{1}}'}</code>. No las pongas al inicio, al final ni pegadas entre sí.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={isCreatingTemplate || !bundle.connection}
                                            onClick={() => {
                                                void handleCreateTemplate();
                                            }}
                                            className={primaryButtonClass}
                                        >
                                            {isCreatingTemplate ? 'Enviando a Meta...' : 'Crear plantilla'}
                                        </button>

                                        {templateResult && (
                                            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-200">
                                                {templateResult}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <ConnectionRequiredCard onConnect={() => setActiveTab('conexion')} />
                                )}
                            </section>

                            <section className="card rounded-2xl border p-5 sm:p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-base font-semibold text-[var(--text-primary)]">
                                            Plantillas de la cuenta
                                        </h2>
                                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                                            Sincronizadas desde Meta.
                                        </p>
                                    </div>
                                    <Link
                                        href="/dashboard/templates"
                                        className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                                    >
                                        Ver catálogo
                                    </Link>
                                </div>

                                <div className="mt-4 overflow-hidden rounded-xl border border-[var(--card-border)]">
                                    {bundle.templates.length ? (
                                        <div className="divide-y divide-[var(--divider)]">
                                            {bundle.templates.map((template) => (
                                                <div
                                                    key={template.id}
                                                    className="flex flex-col gap-2 bg-[var(--card-bg)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                                                            {template.name}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                                                            {formatTemplateCategory(template.category)} ·{' '}
                                                            {template.language}
                                                            {template.sub_category
                                                                ? ` · ${template.sub_category}`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex w-fit rounded-full border px-3 py-1 text-[11px] font-medium ${templateStatusTone(
                                                            template.status
                                                        )}`}
                                                    >
                                                        {formatTemplateStatus(template.status)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-[var(--card-bg)] px-5 py-10 text-center text-sm text-[var(--text-muted)]">
                                            Aún no hay plantillas. Crea la primera para empezar.
                                        </div>
                                    )}
                                </div>

                                {isConnected ? (
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('prueba')}
                                            className={nextButtonClass}
                                        >
                                            Continuar a Probar envío
                                            <span aria-hidden="true">→</span>
                                        </button>
                                    </div>
                                ) : null}
                            </section>
                        </div>
                    )}

                    {activeTab === 'prueba' && (
                        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                            <section className="card rounded-2xl border p-5 sm:p-6">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                                            Paso 3
                                        </p>
                                        <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                                            Probar envío
                                        </h2>
                                        <p className="mt-1 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                                            Texto libre dentro de la ventana de 24 h o una plantilla aprobada.
                                        </p>
                                    </div>
                                    <span className="w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        Canal de prueba
                                    </span>
                                </div>

                                {isConnected ? (
                                    <div className="mt-5 space-y-4">
                                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs leading-5 text-emerald-700 dark:text-emerald-200">
                                            <span className="font-semibold">Para la revisión:</span> elige una
                                            conversación reciente o “Otro número…”. Si el cliente escribió en las
                                            últimas 24 h, envía texto libre; si no, usa una plantilla aprobada.
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-hover)] p-1">
                                            <button
                                                type="button"
                                                onClick={() => setSendMode('text')}
                                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                                    sendMode === 'text'
                                                        ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-sm'
                                                        : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                                                }`}
                                            >
                                                Texto libre
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setSendMode('template')}
                                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                                    sendMode === 'template'
                                                        ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-sm'
                                                        : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                                                }`}
                                            >
                                                Plantilla
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className={labelClass}>Destinatario</label>
                                                {recentThreads.length ? (
                                                    <>
                                                        <select
                                                            value={isManualRecipient ? '__manual__' : selectedThread?.phone ?? ''}
                                                            onChange={(event) => {
                                                                const value = event.target.value;

                                                                if (value === '__manual__') {
                                                                    setManualRecipient(true);
                                                                    setRecipientPhone('');
                                                                    return;
                                                                }

                                                                setManualRecipient(false);
                                                                setRecipientPhone(value);
                                                            }}
                                                            className={inputClass}
                                                        >
                                                            <option value="" disabled>
                                                                Selecciona una conversación
                                                            </option>
                                                            {recentThreads.map((thread) => (
                                                                <option key={thread.phone} value={thread.phone}>
                                                                    {thread.phone} ·{' '}
                                                                    {thread.lastMessage.replace(/\s+/g, ' ').slice(0, 48)}
                                                                </option>
                                                            ))}
                                                            <option value="__manual__">Otro número...</option>
                                                        </select>
                                                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                                                            Elige un número que ya escribió o que tiene actividad reciente.
                                                        </p>
                                                    </>
                                                ) : null}

                                                {isManualRecipient || !recentThreads.length ? (
                                                    <>
                                                        <input
                                                            value={recipientPhone}
                                                            onChange={(event) => setRecipientPhone(event.target.value)}
                                                            placeholder="+573001234567"
                                                            aria-label="Número del destinatario"
                                                            className={recentThreads.length ? `${inputClass} mt-3` : inputClass}
                                                        />
                                                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                                                            Formato E.164. Meta rechaza números que no tengan WhatsApp.
                                                        </p>
                                                    </>
                                                ) : null}
                                            </div>

                                            {selectedThread ? (
                                                <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card-hover)] p-4">
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-semibold text-[var(--text-primary)]">
                                                                {selectedThread.phone}
                                                            </p>
                                                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                                {selectedThread.events.length} mensajes · última actividad{' '}
                                                                {formatEventTimestamp(selectedThread.lastUpdatedAt)}
                                                            </p>
                                                        </div>
                                                        <Link
                                                            href="/dashboard/conversations"
                                                            className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                                                        >
                                                            Abrir bandeja
                                                        </Link>
                                                    </div>

                                                    <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                                                        {selectedThread.events.slice(-6).map((event) => {
                                                            const isInbound = event.direction === 'inbound';

                                                            return (
                                                                <div
                                                                    key={event.messageId}
                                                                    className={`max-w-[88%] rounded-xl border px-3 py-2 ${
                                                                        isInbound
                                                                            ? 'mr-auto border-[var(--card-border)] bg-[var(--card-bg)]'
                                                                            : 'ml-auto border-emerald-500/20 bg-emerald-500/5'
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-wide text-[var(--text-muted)]">
                                                                        <span>{isInbound ? 'Entrante' : 'Saliente'}</span>
                                                                        <span>{formatEventTimestamp(event.updatedAt)}</span>
                                                                    </div>
                                                                    <p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">
                                                                        {event.messageText ??
                                                                            event.templateName ??
                                                                            'Evento de WhatsApp'}
                                                                    </p>
                                                                    <div className="mt-1 flex items-center justify-between gap-3 text-[10px] text-[var(--text-muted)]">
                                                                        <span>{formatMessageStatusLabel(event.status)}</span>
                                                                        {event.errorMessage ? (
                                                                            <span className="text-rose-600 dark:text-rose-300">
                                                                                {event.errorCode ? `${event.errorCode}: ` : ''}
                                                                                {event.errorMessage}
                                                                            </span>
                                                                        ) : null}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ) : null}
                                        </div>

                                        {sendMode === 'text' ? (
                                            <>
                                                <div>
                                                    <label className={labelClass}>Mensaje</label>
                                                    <textarea
                                                        value={textBody}
                                                        onChange={(event) => setTextBody(event.target.value)}
                                                        rows={5}
                                                        maxLength={4096}
                                                        className={inputClass}
                                                    />
                                                </div>

                                                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-700 dark:text-amber-200">
                                                    La ventana de 24 h la abre el cliente. Escribe desde tu WhatsApp al número conectado y luego responde aquí. Si la ventana está cerrada, Meta rechaza el texto libre: usa una plantilla.
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={isSending || !bundle.connection}
                                                    onClick={() => {
                                                        void handleSendTextMessage();
                                                    }}
                                                    className={primaryButtonClass}
                                                >
                                                    {isSending ? 'Enviando...' : 'Enviar texto de prueba'}
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <div>
                                                    <label className={labelClass}>Plantilla aprobada</label>
                                                    <select
                                                        value={templateName}
                                                        onChange={(event) =>
                                                            handleTemplateChange(event.target.value)
                                                        }
                                                        className={inputClass}
                                                    >
                                                        <option value="">Selecciona una plantilla</option>
                                                        {approvedTemplates.map((template) => (
                                                            <option key={template.id} value={template.name}>
                                                                {template.name} ({template.language})
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {!approvedTemplates.length ? (
                                                        <p className="mt-2 text-xs text-amber-600 dark:text-amber-300">
                                                            No hay plantillas aprobadas. Crea una o usa texto libre.
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div>
                                                        <label className={labelClass}>Código de idioma</label>
                                                        <input
                                                            value={languageCode}
                                                            onChange={(event) => setLanguageCode(event.target.value)}
                                                            placeholder="es"
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className={labelClass}>Variables</label>
                                                        <textarea
                                                            value={bodyParameters}
                                                            onChange={(event) => setBodyParameters(event.target.value)}
                                                            rows={4}
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                </div>
                                                <p className="text-xs text-[var(--text-muted)]">
                                                    Una variable por línea. Déjalo vacío si la plantilla no tiene variables.
                                                </p>

                                                <button
                                                    type="button"
                                                    disabled={isSending || !bundle.connection}
                                                    onClick={() => {
                                                        void handleSendTestMessage();
                                                    }}
                                                    className={primaryButtonClass}
                                                >
                                                    {isSending ? 'Enviando...' : 'Enviar plantilla de prueba'}
                                                </button>
                                            </>
                                        )}

                                        {sendResult && (
                                            <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 px-4 py-3 text-sm text-sky-700 dark:text-sky-200">
                                                {sendResult}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <ConnectionRequiredCard onConnect={() => setActiveTab('conexion')} />
                                )}
                            </section>

                            <section className="card rounded-2xl border p-5 sm:p-6">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-base font-semibold text-[var(--text-primary)]">
                                            Actividad reciente
                                        </h2>
                                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                                            Últimos eventos del número conectado.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            void refreshBundle();
                                        }}
                                        className={secondaryButtonClass}
                                    >
                                        {isLoading ? 'Actualizando...' : 'Actualizar'}
                                    </button>
                                </div>

                                <div className="mt-4 space-y-3">
                                    {bundle.recentMessageEvents.length ? (
                                        bundle.recentMessageEvents.slice(0, 6).map((event) => (
                                            <div
                                                key={event.messageId}
                                                className="rounded-xl border border-[var(--card-border)] bg-[var(--card-hover)] p-3"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                                                        {formatDirection(event.direction)}
                                                    </span>
                                                    <span
                                                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${messageStatusTone(
                                                            event.status
                                                        )}`}
                                                    >
                                                        {formatMessageStatusLabel(event.status)}
                                                    </span>
                                                </div>
                                                <p className="mt-2 line-clamp-2 text-sm text-[var(--text-primary)]">
                                                    {event.messageText ??
                                                        event.templateName ??
                                                        'Evento de WhatsApp'}
                                                </p>
                                                <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-[var(--text-muted)]">
                                                    <span>{event.recipientPhone ?? 'Sin número'}</span>
                                                    <span>{formatEventTimestamp(event.updatedAt)}</span>
                                                </div>
                                                {event.errorMessage ? (
                                                    <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">
                                                        {event.errorCode ? `${event.errorCode}: ` : ''}
                                                        {event.errorMessage}
                                                    </p>
                                                ) : null}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-[var(--card-border)] bg-[var(--card-hover)] px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                                            Aún no hay eventos. Envía una prueba o espera un mensaje entrante.
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
