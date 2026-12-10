import Link from "next/link";

type ServiceConditionsContentProps = {
  backHref?: string;
  backLabel?: string;
};

export default function ServiceConditionsContent({
  backHref = "/",
  backLabel = "Volver al Inicio",
}: ServiceConditionsContentProps) {
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <div className="fixed inset-0 z-[-1] bg-black bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.1),rgba(255,255,255,0))]" />

      <header className="z-10 mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-8">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
            <span className="text-lg font-bold leading-none text-black">A</span>
          </div>
          <span className="text-xl font-semibold tracking-tight">Atendia</span>
        </Link>
        <Link href={backHref} className="text-sm text-zinc-400 transition-colors hover:text-white">
          {backLabel}
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 px-6 py-12">
        <div className="w-full rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-12">
          <div className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-8">
            <span className="w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-emerald-300">
              Legal
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
              Condiciones del Servicio
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-zinc-400 md:text-base">
              Estas condiciones regulan el uso de Atendia como plataforma SaaS para conectar
              WhatsApp Business, gestionar plantillas, enviar mensajes y atender conversaciones
              con la API oficial de Meta.
            </p>
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              Última actualización: {new Date().toLocaleDateString("es-CO")}
            </p>
          </div>

          <div className="grid gap-8 text-zinc-300 md:grid-cols-[0.9fr_2.1fr]">
            <aside className="hidden md:block">
              <div className="sticky top-8 rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">
                  Resumen
                </p>
                <ul className="space-y-3 text-sm leading-6 text-zinc-400">
                  <li>Identificación del prestador</li>
                  <li>Uso autorizado del servicio</li>
                  <li>Responsabilidades del cliente</li>
                  <li>Políticas de Meta y WhatsApp</li>
                  <li>Suspensión, pagos y terminación</li>
                  <li>Privacidad, soporte y contacto</li>
                </ul>
              </div>
            </aside>

            <div className="prose prose-invert prose-emerald max-w-none prose-headings:text-white prose-p:text-zinc-300 prose-strong:text-white prose-li:text-zinc-300">
              <h2>1. Identificación del prestador</h2>
              <p>
                Atendia es operado por <strong>COSITAS DELICIOSAS S.A.S</strong>, NIT
                <strong> 901.237.005-3</strong>, con domicilio en{" "}
                <strong>CL 5 65 15 OF 301, Medellín, Antioquia 05001, Colombia</strong>. El correo
                de contacto es{" "}
                <a href="mailto:soporte@cositasdeliciosas.co">soporte@cositasdeliciosas.co</a>.
              </p>

              <h2>2. Aceptación</h2>
              <p>
                Al registrarse, acceder o utilizar Atendia, el cliente acepta estas condiciones. Si
                no está de acuerdo con ellas, no debe utilizar la plataforma. El cliente declara
                que actúa en nombre de un negocio y que tiene capacidad para obligarlo.
              </p>

              <h2>3. Descripción del servicio</h2>
              <p>
                Atendia es una plataforma SaaS que permite a negocios conectar su propia cuenta de
                WhatsApp Business mediante el flujo oficial de Meta y utilizarla para administrar
                activos, crear y sincronizar plantillas, enviar mensajes, recibir conversaciones y
                consultar el estado de los envíos.
              </p>
              <p>
                El cliente conserva la titularidad de su cuenta de WhatsApp Business, de su número,
                de sus plantillas y de su relación con los destinatarios. Atendia actúa como capa
                de software e infraestructura para operar esos flujos.
              </p>

              <h2>4. Requisitos y cuenta</h2>
              <ul>
                <li>Contar con una cuenta válida de WhatsApp Business compatible con Meta.</li>
                <li>Ser mayor de edad y tener autorización para actuar en nombre del negocio.</li>
                <li>Proveer información veraz durante el registro y la configuración.</li>
                <li>Tener autorización para usar el número y los datos de los destinatarios.</li>
                <li>Cumplir las políticas de Meta, WhatsApp y la legislación aplicable.</li>
              </ul>
              <p>
                El cliente es responsable de mantener la confidencialidad de sus credenciales y de
                toda actividad realizada desde su cuenta.
              </p>

              <h2>5. Uso permitido</h2>
              <p>El cliente puede usar Atendia para:</p>
              <ul>
                <li>conectar y administrar su cuenta de WhatsApp Business,</li>
                <li>crear, sincronizar y enviar plantillas aprobadas por Meta,</li>
                <li>enviar mensajes transaccionales, de servicio y de marketing permitidos,</li>
                <li>recibir y responder conversaciones de sus clientes,</li>
                <li>consultar estados de entrega, lectura y errores,</li>
                <li>gestionar contactos y campañas dentro de las reglas de WhatsApp.</li>
              </ul>

              <h2>6. Uso prohibido</h2>
              <p>El cliente no debe usar Atendia para:</p>
              <ul>
                <li>spam o mensajería no solicitada,</li>
                <li>suplantación, fraude o contenido engañoso,</li>
                <li>actividades ilegales o contenido restringido por Meta,</li>
                <li>enviar mensajes sin consentimiento o fuera de las reglas aplicables,</li>
                <li>vender, revender o explotar el servicio sin autorización,</li>
                <li>intentar acceder a cuentas, datos o sistemas de terceros.</li>
              </ul>

              <h2>7. Integración con Meta y WhatsApp</h2>
              <p>
                Algunas funciones dependen completamente de Meta y WhatsApp Business Platform,
                incluyendo autenticación, estados del número, aprobación de plantillas, límites de
                mensajería, calidad, facturación, elegibilidad del negocio y entrega de mensajes.
              </p>
              <p>
                Atendia no garantiza que Meta apruebe un número, una plantilla, un permiso o un
                caso de uso. Tampoco garantiza la continuidad del servicio si Meta suspende,
                restringe o modifica sus políticas o APIs.
              </p>

              <h2>8. Responsabilidades del cliente</h2>
              <ul>
                <li>Obtener consentimiento válido de sus destinatarios.</li>
                <li>Informar a sus clientes sobre el uso de WhatsApp y sus datos.</li>
                <li>Mantener actualizada su configuración operativa y de pago en Meta.</li>
                <li>Usar plantillas aprobadas de forma coherente con su categoría.</li>
                <li>Responder por el contenido y la legalidad de los mensajes enviados.</li>
                <li>Respetar las ventanas de mensajería y las restricciones aplicables.</li>
                <li>Atender oportunamente las solicitudes de sus propios clientes.</li>
              </ul>

              <h2>9. Contenido y datos</h2>
              <p>
                El cliente conserva la titularidad de los datos que carga en Atendia y otorga a
                COSITAS DELICIOSAS S.A.S una autorización limitada para tratarlos con el fin de
                prestar el servicio. El cliente es responsable de contar con las bases legales y
                los avisos de privacidad necesarios frente a sus clientes.
              </p>

              <h2>10. Planes y pagos</h2>
              <p>
                El uso puede estar sujeto a planes, límites y tarifas publicados en la plataforma.
                Los cobros de Meta por el uso de WhatsApp Business Platform son independientes de
                Atendia y se rigen por las condiciones de Meta. La falta de pago puede generar
                suspensión del servicio.
              </p>

              <h2>11. Propiedad intelectual</h2>
              <p>
                La plataforma, su código, sus marcas, sus textos y sus elementos visuales son
                propiedad de COSITAS DELICIOSAS S.A.S o de sus licenciantes. El cliente recibe una
                licencia limitada, no exclusiva y no transferible para usar el servicio conforme a
                estas condiciones.
              </p>

              <h2>12. Disponibilidad y cambios</h2>
              <p>
                El servicio puede evolucionar, cambiar de funcionalidades o incorporar nuevas
                restricciones operativas. Atendia puede modificar estas condiciones y publicar una
                versión actualizada en esta misma página.
              </p>

              <h2>13. Suspensión y terminación</h2>
              <p>
                Atendia puede suspender o terminar el acceso al servicio cuando detecte uso
                abusivo, incumplimiento de estas condiciones, violaciones a las políticas de Meta,
                riesgos de seguridad o falta de pago. El cliente puede dejar de usar el servicio en
                cualquier momento.
              </p>

              <h2>14. Limitación de responsabilidad</h2>
              <p>
                Atendia proporciona la plataforma tal cual y según disponibilidad. No será
                responsable por pérdidas indirectas, lucro cesante, bloqueos del número, rechazos
                de Meta, interrupciones de terceros o problemas derivados del mal uso del servicio
                por parte del cliente.
              </p>

              <h2>15. Indemnidad</h2>
              <p>
                El cliente mantendrá indemne a COSITAS DELICIOSAS S.A.S frente a reclamaciones de
                terceros derivadas del uso indebido del servicio, del contenido enviado o del
                incumplimiento de estas condiciones y de las políticas de Meta.
              </p>

              <h2>16. Privacidad y datos</h2>
              <p>
                El tratamiento de datos personales y operativos se complementa con la{" "}
                <Link href="/privacy">Política de Privacidad</Link> publicada por Atendia. El
                cliente es responsable de contar con bases legales suficientes para usar los datos
                de sus destinatarios.
              </p>

              <h2>17. Ley aplicable y jurisdicción</h2>
              <p>
                Estas condiciones se rigen por las leyes de la República de Colombia. Cualquier
                controversia se someterá a los jueces competentes de Medellín, Antioquia, sin
                perjuicio de las normas de protección al consumidor que resulten aplicables.
              </p>

              <h2>18. Contacto</h2>
              <p>
                Para consultas legales, soporte o solicitudes relacionadas con estas condiciones,
                escribe a{" "}
                <a href="mailto:soporte@cositasdeliciosas.co">soporte@cositasdeliciosas.co</a> o a
                la dirección CL 5 65 15 OF 301, Medellín, Antioquia 05001, Colombia.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto w-full border-t border-white/5">
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-8 text-sm text-zinc-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} COSITAS DELICIOSAS S.A.S</p>
          <div className="flex gap-5">
            <Link href="/data-deletion" className="transition-colors hover:text-white">
              Eliminación de Datos
            </Link>
            <Link href="/service-conditions" className="transition-colors hover:text-white">
              Condiciones del Servicio
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacidad
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
