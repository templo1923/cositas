import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-between font-sans overflow-hidden">
      <div className="fixed inset-0 z-[-1] bg-black bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))]" />

      <header className="w-full max-w-7xl px-6 py-6 flex justify-between items-center z-10 antialiased">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
            <span className="text-black font-bold text-lg leading-none">A</span>
          </div>
          <span className="text-xl font-semibold tracking-tight">Atendia</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <a href="#solucion" className="hover:text-emerald-400 transition-colors">Solución</a>
          <a href="#como-funciona" className="hover:text-emerald-400 transition-colors">Integración Meta</a>
          <a href="#beneficios" className="hover:text-emerald-400 transition-colors">Beneficios</a>
        </nav>
        <Link href="/login" className="px-5 py-2.5 text-sm font-medium rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all backdrop-blur-md">
          Iniciar Sesión
        </Link>
      </header>

      <main className="flex-1 w-full flex flex-col items-center z-10">
        <section id="solucion" className="w-full max-w-7xl px-6 py-20 md:py-32 flex flex-col items-center text-center scroll-mt-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Integración con la API de WhatsApp Cloud
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter max-w-4xl mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500 leading-tight">
            Atiende y vende por <span className="text-emerald-400 text-glow">WhatsApp</span> sin perder el hilo.
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-10 leading-relaxed font-light">
            Atendia conecta tu propio número de WhatsApp Business, centraliza conversaciones,
            plantillas y campañas, y agiliza la atención para que tu equipo responda más rápido
            y cierre más ventas.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/signup" className="px-8 py-4 rounded-full bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] transform hover:-translate-y-1 text-center font-sans">
              Comenzar ahora
            </Link>
            <Link href="/login" className="px-8 py-4 rounded-full bg-transparent border border-zinc-700 text-white font-medium hover:border-zinc-500 hover:bg-zinc-800/50 transition-all text-center font-sans">
              Iniciar sesión
            </Link>
          </div>
        </section>

        <section id="como-funciona" className="w-full max-w-7xl px-6 py-24 md:py-32 scroll-mt-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full text-left">
            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
              <div className="w-12 h-12 rounded-xl bg-zinc-800/50 flex items-center justify-center border border-zinc-700/50">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Conexión con Meta</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Vincula tu cuenta de WhatsApp Business con Embedded Signup y administra tu número,
                tu WABA y tus plantillas desde Atendia.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
              <div className="w-12 h-12 rounded-xl bg-zinc-800/50 flex items-center justify-center border border-zinc-700/50">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Bandeja de conversaciones</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Recibe los mensajes de tus clientes y responde desde un solo lugar, con el contexto
                de cada conversación y sin cambiar de aplicación.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
              <div className="w-12 h-12 rounded-xl bg-zinc-800/50 flex items-center justify-center border border-zinc-700/50">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Plantillas y campañas</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Crea, sincroniza y envía plantillas aprobadas para avisos, seguimientos,
                recordatorios y promociones, y revisa el estado de cada envío.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
              <div className="w-12 h-12 rounded-xl bg-zinc-800/50 flex items-center justify-center border border-zinc-700/50">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Modo Coexistence</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Sigue usando tu aplicación de WhatsApp Business para responder a mano cuando lo
                necesites, manteniendo tu número y tu historial.
              </p>
            </div>
          </div>
        </section>

        <section id="beneficios" className="w-full max-w-7xl px-6 py-24 md:py-32 scroll-mt-24 mb-32">
          <div className="glass-panel p-10 md:p-16 rounded-[32px] flex flex-col md:flex-row items-center gap-10 relative overflow-hidden group border-emerald-500/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] -mr-32 -mt-32"></div>
            <div className="flex-1 space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-3xl font-bold tracking-tight text-white">Tu número, tu marca, tus datos</h3>
              <p className="text-zinc-400 text-lg leading-relaxed max-w-xl">
                Atendia trabaja sobre la API oficial de WhatsApp Business. Tu equipo conserva el
                control de la cuenta, las plantillas y las conversaciones, con permisos claros y
                trazabilidad de cada envío.
              </p>
              <ul className="space-y-3 pt-2">
                {[
                  "Conexión mediante el flujo oficial de Meta",
                  "Bandeja y plantillas en un solo panel",
                  "Control de accesos y registro de eventos",
                ].map((text, i) => (
                  <li key={i} className="flex items-center gap-3 text-zinc-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative w-full md:w-1/3 aspect-square rounded-2xl bg-gradient-to-br from-emerald-500/20 to-transparent border border-white/5 flex items-center justify-center">
              <span className="text-emerald-400 text-5xl font-bold opacity-20">24/7</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full border-t border-white/5 bg-black/50 backdrop-blur-lg z-10 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
                <span className="text-black font-bold text-xs leading-none">A</span>
              </div>
              <span className="font-semibold text-sm">Atendia</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-zinc-400">
              <Link href="/service-conditions" className="hover:text-white transition-colors">Condiciones del Servicio</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Política de Privacidad</Link>
              <Link href="/data-deletion" className="hover:text-white transition-colors">Eliminación de Datos</Link>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-xs text-zinc-500">
            <p>Atendia es operado por COSITAS DELICIOSAS S.A.S, NIT 901.237.005-3.</p>
            <p>CL 5 65 15 OF 301, Medellín, Antioquia 05001, Colombia. Contacto: soporte@cositasdeliciosas.co</p>
            <p>© {new Date().getFullYear()} COSITAS DELICIOSAS S.A.S. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
