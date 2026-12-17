'use client';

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
        return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300';
    }

    if (normalized === 'failed') {
        return 'border-rose-500/20 bg-rose-500/10 text-rose-300';
    }

    if (normalized === 'accepted' || normalized === 'sent' || normalized === 'received') {
        return 'border-sky-500/20 bg-sky-500/10 text-sky-300';
    }

    return 'border-white/10 bg-white/5 text-zinc-300';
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

export function AppReviewConsole() {
    const [bundle, setBundle] = useState<ReviewBundle>(EMPTY_REVIEW_BUNDLE);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sendResult, setSendResult] = useState<string | null>(null);
    const [templateResult, setTemplateResult] = useState<string | null>(null);
    const [sendMode, setSendMode] = useState<'text' | 'template'>('text');
    const [recipientPhone, setRecipientPhone] = useState('');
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

    return (
        <div className="p-10 max-w-6xl mx-auto w-full">
            <div className="mb-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
                    WhatsApp Business
                </div>
                <h1 className="mt-4 text-4xl font-bold tracking-tight">WhatsApp</h1>
                <p className="mt-3 max-w-3xl text-zinc-400">
                    Conecta tu número de WhatsApp Business, administra tus plantillas y prueba tu canal de mensajes desde Atendia.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 text-sm">
                    <a href="#conexion" className="rounded-full border border-white/10 px-4 py-2 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300">
                        Conexión
                    </a>
                    <a href="#plantillas" className="rounded-full border border-white/10 px-4 py-2 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300">
                        Plantillas
                    </a>
                    <a href="#prueba" className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 font-medium text-emerald-300 transition hover:bg-emerald-500/20">
                        Probar envío
                    </a>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <section id="conexion" className="glass-panel scroll-mt-6 rounded-2xl p-7">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">Conexión</h2>
                            <p className="mt-2 text-sm text-zinc-400">
                                Vincula tu cuenta de WhatsApp Business con Meta. Atendia administra el número y las plantillas que autorices.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                startTransition(() => {
                                    void refreshBundle();
                                });
                            }}
                            className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:border-white/20 hover:bg-white/5"
                        >
                            Actualizar
                        </button>
                    </div>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-6">
                        <EmbeddedSignupButton
                            onSuccess={handleEmbeddedSignupSuccess}
                            onError={setError}
                        />
                    </div>

                    <p className="mt-4 text-xs leading-5 text-zinc-500">
                        El flujo se abre en una ventana segura de Meta. Si tu navegador bloquea ventanas emergentes, habilítalas para continuar.
                    </p>

                </section>

                <section className="glass-panel rounded-2xl p-7">
                    <h2 className="text-xl font-semibold">Tu número</h2>
                    <p className="mt-2 text-sm text-zinc-400">
                        Número y estado de la cuenta de WhatsApp Business conectada a Atendia.
                    </p>

                    {isLoading ? (
                        <div className="mt-8 flex flex-col items-center justify-center py-10 text-zinc-400">
                            <svg className="mb-4 h-10 w-10 animate-spin text-emerald-500" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Cargando conexión...
                        </div>
                    ) : bundle.connection ? (
                        <div className="mt-6 space-y-4">
                            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                                <p className="text-2xl font-semibold text-white">
                                    {bundle.connection.displayPhoneNumber ?? bundle.phoneProfile?.display_phone_number ?? 'Número conectado'}
                                </p>
                                <p className="mt-1 text-sm text-emerald-300">
                                    {bundle.connection.verifiedName ?? bundle.phoneProfile?.verified_name ?? 'Perfil de negocio verificado'}
                                </p>
                            </div>
                            <div className="grid gap-3 text-sm text-zinc-300">
                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                                    <span>Estado</span>
                                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs uppercase text-emerald-300">
                                        {bundle.connection.status === 'active' ? 'Activo' : 'Inactivo'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                                    <span>Calidad</span>
                                    <span>{formatQualityRating(bundle.phoneProfile?.quality_rating)}</span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                                    <span>Verificación</span>
                                    <span>{formatVerificationStatus(bundle.phoneProfile?.code_verification_status)}</span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                                    <span>Capacidad</span>
                                    <span>{formatThroughputLevel(bundle.phoneProfile?.throughput?.level)}</span>
                                </div>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                                    Detalles técnicos
                                </p>
                                <dl className="mt-3 space-y-2 text-sm">
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-zinc-500">WABA ID</dt>
                                        <dd className="break-all font-mono text-xs text-zinc-300">
                                            {bundle.connection.wabaId}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-zinc-500">Phone Number ID</dt>
                                        <dd className="break-all font-mono text-xs text-zinc-300">
                                            {bundle.connection.phoneNumberId}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                        </div>
                    ) : (
                        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-zinc-400">
                            Aún no tienes un número conectado. Conecta tu cuenta con Meta para empezar.
                        </div>
                    )}
                </section>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
                <section className="glass-panel rounded-2xl p-7">
                    <h2 className="text-xl font-semibold">Crear plantilla</h2>
                    <p className="mt-2 text-sm text-zinc-400">
                        Crea plantillas para avisos, seguimientos o recordatorios. Meta las revisa antes de que puedas enviarlas.
                    </p>

                    <div className="mt-6 space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-zinc-200">Nombre de la plantilla</label>
                            <input
                                value={newTemplateName}
                                onChange={(event) => setNewTemplateName(event.target.value)}
                                placeholder="confirmacion_pedido"
                                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                            />
                            <p className="mt-2 text-xs text-zinc-500">
                                Usa minúsculas y guiones bajos. Ejemplo: <code className="font-mono">confirmacion_pedido</code>.
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-zinc-200">Idioma</label>
                                <input
                                    value={newTemplateLanguage}
                                    onChange={(event) => setNewTemplateLanguage(event.target.value)}
                                    placeholder="es"
                                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-zinc-200">Categoría</label>
                                <select
                                    value={newTemplateCategory}
                                    onChange={(event) => setNewTemplateCategory(event.target.value as 'UTILITY' | 'MARKETING' | 'AUTHENTICATION')}
                                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                >
                                    <option value="UTILITY">Utilidad</option>
                                    <option value="MARKETING">Marketing</option>
                                    <option value="AUTHENTICATION">Autenticación</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-zinc-200">Contenido</label>
                            <textarea
                                value={newTemplateBody}
                                onChange={(event) => setNewTemplateBody(event.target.value)}
                                rows={5}
                                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                            />
                            <p className="mt-2 text-xs text-zinc-500">
                                Usa variables secuenciales como <code className="font-mono">{'{{1}}'}</code>. No las pongas al inicio, al final ni pegadas entre sí; la puntuación no cuenta como texto.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={isCreatingTemplate || !bundle.connection}
                            onClick={() => {
                                void handleCreateTemplate();
                            }}
                            className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-zinc-500"
                        >
                            {isCreatingTemplate ? 'Enviando a Meta...' : 'Crear plantilla'}
                        </button>
                    </div>

                    {templateResult && (
                        <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                            {templateResult}
                        </div>
                    )}
                </section>

                <section id="plantillas" className="glass-panel scroll-mt-6 rounded-2xl p-7">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">Plantillas</h2>
                            <p className="mt-2 text-sm text-zinc-400">
                                Plantillas registradas en tu cuenta de WhatsApp Business.
                            </p>
                        </div>
                        <div className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400">
                            {bundle.templates.length} plantillas
                        </div>
                    </div>

                    <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-black/40 text-xs uppercase text-zinc-500">
                                <tr>
                                    <th className="px-4 py-3">Plantilla</th>
                                    <th className="px-4 py-3">Idioma</th>
                                    <th className="px-4 py-3">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 bg-black/20">
                                {bundle.templates.length ? (
                                    bundle.templates.map((template) => (
                                        <tr key={template.id}>
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-white">{template.name}</div>
                                                <div className="text-xs text-zinc-500">
                                                    {formatTemplateCategory(template.category)}
                                                    {template.sub_category ? ` / ${template.sub_category}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-zinc-300">{template.language}</td>
                                            <td className="px-4 py-3">
                                                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-300">
                                                    {formatTemplateStatus(template.status)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td className="px-4 py-6 text-zinc-400" colSpan={3}>
                                            Aún no hay plantillas. Crea una y espera la aprobación de Meta.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section id="prueba" className="glass-panel scroll-mt-6 rounded-2xl p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">Probar envío</h2>
                            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                                Prueba tu canal con texto libre o una plantilla aprobada. El texto libre solo funciona dentro de la ventana de 24 horas.
                            </p>
                        </div>
                        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                            Canal de prueba
                        </span>
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/20 p-1">
                                <button
                                    type="button"
                                    onClick={() => setSendMode('text')}
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                        sendMode === 'text'
                                            ? 'bg-emerald-500/15 text-emerald-300'
                                            : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                                    }`}
                                >
                                    Texto libre
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSendMode('template')}
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                        sendMode === 'template'
                                            ? 'bg-emerald-500/15 text-emerald-300'
                                            : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                                    }`}
                                >
                                    Plantilla
                                </button>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-zinc-200">Número del destinatario</label>
                                <input
                                    value={recipientPhone}
                                    onChange={(event) => setRecipientPhone(event.target.value)}
                                    placeholder="+573001234567"
                                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                />
                                <p className="mt-2 text-xs text-zinc-500">
                                    Usa un número real de WhatsApp en formato E.164. Meta rechaza números que no estén registrados.
                                </p>
                            </div>

                            {sendMode === 'text' ? (
                                <>
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-200">Mensaje</label>
                                        <textarea
                                            value={textBody}
                                            onChange={(event) => setTextBody(event.target.value)}
                                            rows={5}
                                            maxLength={4096}
                                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                        />
                                    </div>

                                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-200">
                                        La ventana de 24 h la abre el cliente. Escribe desde tu WhatsApp al número conectado y luego responde aquí. Si la ventana está cerrada, Meta rechaza el texto libre: usa una plantilla.
                                    </div>

                                    <button
                                        type="button"
                                        disabled={isSending || !bundle.connection}
                                        onClick={() => {
                                            void handleSendTextMessage();
                                        }}
                                        className="w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-800 disabled:text-black/50"
                                    >
                                        {isSending ? 'Enviando...' : 'Enviar texto de prueba'}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-200">Plantilla aprobada</label>
                                        <select
                                            value={templateName}
                                            onChange={(event) => handleTemplateChange(event.target.value)}
                                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                        >
                                            <option value="">Selecciona una plantilla</option>
                                            {approvedTemplates.map((template) => (
                                                <option key={template.id} value={template.name}>
                                                    {template.name} ({template.language})
                                                </option>
                                            ))}
                                        </select>
                                        {!approvedTemplates.length ? (
                                            <p className="mt-2 text-xs text-amber-300">
                                                No hay plantillas aprobadas. Crea una o usa texto libre.
                                            </p>
                                        ) : null}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-200">Código de idioma</label>
                                        <input
                                            value={languageCode}
                                            onChange={(event) => setLanguageCode(event.target.value)}
                                            placeholder="es"
                                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-zinc-200">Variables</label>
                                        <textarea
                                            value={bodyParameters}
                                            onChange={(event) => setBodyParameters(event.target.value)}
                                            rows={4}
                                            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50"
                                        />
                                        <p className="mt-2 text-xs text-zinc-500">
                                            Una variable por línea. Déjalo vacío si la plantilla no tiene variables.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={isSending || !bundle.connection}
                                        onClick={() => {
                                            void handleSendTestMessage();
                                        }}
                                        className="w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-800 disabled:text-black/50"
                                    >
                                        {isSending ? 'Enviando...' : 'Enviar plantilla de prueba'}
                                    </button>
                                </>
                            )}

                            {sendResult && (
                                <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
                                    {sendResult}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-white">Actividad reciente</h3>
                                    <p className="mt-1 text-xs text-zinc-500">Últimos eventos del número conectado.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        startTransition(() => {
                                            void refreshBundle();
                                        });
                                    }}
                                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/20 hover:bg-white/5"
                                >
                                    {isLoading ? 'Actualizando...' : 'Actualizar'}
                                </button>
                            </div>

                            <div className="mt-4 space-y-3">
                                {bundle.recentMessageEvents.length ? (
                                    bundle.recentMessageEvents.slice(0, 6).map((event) => (
                                        <div key={event.messageId} className="rounded-xl border border-white/10 bg-black/30 p-3">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs font-medium text-zinc-300">
                                                    {formatDirection(event.direction)}
                                                </span>
                                                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${messageStatusTone(event.status)}`}>
                                                    {formatMessageStatusLabel(event.status)}
                                                </span>
                                            </div>
                                            <p className="mt-2 line-clamp-2 text-sm text-zinc-200">
                                                {event.messageText ?? event.templateName ?? 'Evento de WhatsApp'}
                                            </p>
                                            <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-zinc-500">
                                                <span>{event.recipientPhone ?? 'Sin número'}</span>
                                                <span>{formatEventTimestamp(event.updatedAt)}</span>
                                            </div>
                                            {event.errorMessage ? (
                                                <p className="mt-2 text-xs text-rose-300">
                                                    {event.errorCode ? `${event.errorCode}: ` : ''}
                                                    {event.errorMessage}
                                                </p>
                                            ) : null}
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-sm text-zinc-500">
                                        Aún no hay eventos. Envía una prueba o espera un mensaje entrante.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

            </div>

            {error && (
                <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
                    {error}
                </div>
            )}
        </div>
    );
}
