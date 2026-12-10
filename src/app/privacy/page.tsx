import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad | Atendia",
  description:
    "Política de privacidad y tratamiento de datos de Atendia, plataforma operada por COSITAS DELICIOSAS S.A.S para la integración con WhatsApp Business.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <div className="fixed inset-0 z-[-1] bg-black bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.1),rgba(255,255,255,0))]" />

      <header className="z-10 mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-8">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
            <span className="text-lg font-bold leading-none text-black">A</span>
          </div>
          <span className="text-xl font-semibold tracking-tight">Atendia</span>
        </Link>
        <Link href="/" className="text-sm text-zinc-400 transition-colors hover:text-white">
          Volver al Inicio
        </Link>
      </header>

      <main className="mx-auto flex-1 w-full max-w-3xl px-6 py-12">
        <h1 className="mb-8 text-4xl font-bold">Política de Privacidad</h1>
        <div className="prose prose-invert prose-emerald max-w-none text-zinc-300">
          <p className="mb-8 text-sm text-zinc-500">
            Última actualización: {new Date().toLocaleDateString("es-CO")}
          </p>

          <h2>1. Responsable del tratamiento</h2>
          <p>
            Atendia es una plataforma operada por <strong>COSITAS DELICIOSAS S.A.S</strong>,
            identificada con NIT <strong>901.237.005-3</strong>, con domicilio en
            <strong> CL 5 65 15 OF 301, Medellín, Antioquia 05001, Colombia</strong>. Para
            asuntos de privacidad puedes escribir a{" "}
            <a href="mailto:soporte@cositasdeliciosas.co">soporte@cositasdeliciosas.co</a>.
          </p>

          <h2>2. Alcance de esta política</h2>
          <p>
            Esta política describe cómo Atendia recopila, usa, almacena, comparte y protege los
            datos personales cuando un negocio crea una cuenta, conecta su cuenta de WhatsApp
            Business, gestiona plantillas, envía mensajes y atiende conversaciones a través de la
            plataforma.
          </p>
          <p>
            Atendia está dirigida a empresas y profesionales que actúan en el marco de su
            actividad comercial. No está diseñada para menores de edad.
          </p>

          <h2>3. Datos que tratamos</h2>
          <ul>
            <li>
              <strong>Datos de cuenta:</strong> nombre, correo electrónico, contraseña cifrada,
              nombre del negocio, rol y preferencias de la cuenta.
            </li>
            <li>
              <strong>Datos de conexión con WhatsApp:</strong> identificador de la cuenta de
              WhatsApp Business (WABA), identificador y número del teléfono, nombre verificado,
              estado de la conexión y tokens de acceso necesarios para operar la integración.
            </li>
            <li>
              <strong>Datos de mensajería:</strong> plantillas, contenido de los mensajes,
              números de teléfono de los destinatarios, identificadores de mensaje, fechas y horas,
              estados de entrega, lectura y error, y mensajes entrantes de los clientes del
              negocio.
            </li>
            <li>
              <strong>Datos técnicos:</strong> dirección IP, registros de acceso, dispositivo,
              navegador, cookies de sesión y eventos de seguridad.
            </li>
            <li>
              <strong>Datos de facturación:</strong> cuando existan planes pagos, el medio de pago
              es procesado por un proveedor especializado. Atendia no almacena números completos de
              tarjetas ni códigos de seguridad.
            </li>
          </ul>

          <h2>4. Para qué usamos los datos</h2>
          <ul>
            <li>Crear y administrar la cuenta y autenticar a los usuarios.</li>
            <li>Conectar la cuenta de WhatsApp Business y administrar sus activos.</li>
            <li>Crear, sincronizar y enviar plantillas aprobadas por Meta.</li>
            <li>Enviar y recibir mensajes, y mostrar la bandeja de conversaciones.</li>
            <li>Registrar estados de entrega, lectura y errores para soporte y trazabilidad.</li>
            <li>Prestar soporte, prevenir fraude y proteger la seguridad de la plataforma.</li>
            <li>Cumplir obligaciones legales, contables y regulatorias.</li>
            <li>Mejorar el servicio mediante métricas agregadas y no identificables.</li>
          </ul>

          <h2>5. Bases legales</h2>
          <p>
            Tratamos los datos con fundamento en la ejecución del contrato o de medidas
            precontractuales, el consentimiento del titular cuando sea necesario, el cumplimiento
            de obligaciones legales y nuestros intereses legítimos de seguridad y mejora del
            servicio, conforme a la Ley 1581 de 2012 y demás normas aplicables en Colombia.
          </p>

          <h2>6. Nuestro rol frente a los datos</h2>
          <p>
            Respecto de los datos de la cuenta del negocio, COSITAS DELICIOSAS S.A.S actúa como
            responsable del tratamiento. Respecto de los datos de los clientes finales que el
            negocio carga o intercambia por WhatsApp, el negocio es el responsable y Atendia actúa
            como encargado del tratamiento, siguiendo sus instrucciones y las condiciones del
            servicio.
          </p>
          <p>
            El negocio debe contar con una base legal y con los avisos de privacidad necesarios
            frente a sus propios clientes antes de enviarles mensajes o almacenar sus datos en la
            plataforma.
          </p>

          <h2>7. Con quién compartimos los datos</h2>
          <p>
            No vendemos datos personales. Podemos compartirlos con proveedores que nos permiten
            operar el servicio, bajo obligaciones de confidencialidad y seguridad:
          </p>
          <ul>
            <li>Meta Platforms y WhatsApp Business Platform, para la conexión y el envío de mensajes.</li>
            <li>Supabase, para base de datos, autenticación y almacenamiento seguro.</li>
            <li>Vercel, para alojamiento y entrega de la aplicación.</li>
            <li>Proveedores de correo, soporte y pagos, cuando resulten necesarios.</li>
            <li>Autoridades competentes, cuando exista una obligación legal.</li>
          </ul>

          <h2>8. Transferencias internacionales</h2>
          <p>
            Algunos proveedores pueden estar ubicados fuera de Colombia. En esos casos adoptamos
            medidas contractuales y organizativas razonables para proteger la información y
            cumplir con la normativa aplicable sobre transferencia y transmisión de datos.
          </p>

          <h2>9. Retención</h2>
          <p>
            Conservamos los datos de la cuenta mientras la cuenta esté activa y durante el tiempo
            necesario para cumplir obligaciones legales, contables o de seguridad. Los eventos de
            mensajes se conservan por un máximo de doce (12) meses, salvo que exista una obligación
            legal o una solicitud de conservación. Los registros técnicos se conservan por un
            máximo de noventa (90) días. Cuando el titular solicita la eliminación, eliminamos o
            anonimizamos la información aplicable, salvo aquella que debamos conservar por ley.
          </p>

          <h2>10. Seguridad</h2>
          <p>
            Aplicamos medidas técnicas y organizativas razonables, incluyendo cifrado en tránsito,
            controles de acceso, aislamiento de datos por cuenta, restricción de tokens y registro
            de eventos. Ningún sistema es completamente infalible, pero trabajamos para prevenir,
            detectar y responder a incidentes de seguridad.
          </p>

          <h2>11. Tus derechos</h2>
          <p>
            Como titular puedes conocer, actualizar, rectificar y solicitar la eliminación de tus
            datos, revocar la autorización, oponerte a determinados tratamientos y presentar
            consultas o reclamos. Escríbenos a{" "}
            <a href="mailto:soporte@cositasdeliciosas.co">soporte@cositasdeliciosas.co</a>. También
            puedes presentar una reclamación ante la Superintendencia de Industria y Comercio
            (SIC) de Colombia.
          </p>
          <p>
            Para solicitar la eliminación de datos también puedes usar nuestra página{" "}
            <Link href="/data-deletion">Eliminación de Datos</Link>.
          </p>

          <h2>12. Cookies</h2>
          <p>
            Usamos cookies y almacenamiento local necesarios para mantener la sesión, recordar
            preferencias y proteger la plataforma. No usamos cookies publicitarias de terceros en
            esta aplicación.
          </p>

          <h2>13. Cambios a esta política</h2>
          <p>
            Podemos actualizar esta política para reflejar cambios en el servicio, en la ley o en
            nuestras prácticas. Publicaremos la versión vigente en esta página con su fecha de
            actualización.
          </p>

          <h2>14. Contacto</h2>
          <p>
            COSITAS DELICIOSAS S.A.S — NIT 901.237.005-3<br />
            CL 5 65 15 OF 301, Medellín, Antioquia 05001, Colombia<br />
            Correo: <a href="mailto:soporte@cositasdeliciosas.co">soporte@cositasdeliciosas.co</a>
          </p>
        </div>
      </main>

      <footer className="mt-auto w-full border-t border-white/5">
        <div className="mx-auto flex max-w-3xl justify-between px-6 py-8 text-sm text-zinc-500">
          <p>© {new Date().getFullYear()} COSITAS DELICIOSAS S.A.S</p>
          <div className="flex gap-4">
            <Link href="/data-deletion" className="transition-colors hover:text-white">
              Eliminación de Datos
            </Link>
            <Link href="/service-conditions" className="transition-colors hover:text-white">
              Condiciones del Servicio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
