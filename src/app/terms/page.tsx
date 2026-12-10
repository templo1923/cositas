import type { Metadata } from "next";

import ServiceConditionsContent from "@/components/legal/ServiceConditionsContent";

export const metadata: Metadata = {
  title: "Términos y Condiciones | Atendia",
  description:
    "Términos y condiciones de uso de la plataforma Atendia y la integración con WhatsApp Business.",
};

export default function TermsPage() {
  return (
    <ServiceConditionsContent
      backHref="/service-conditions"
      backLabel="Ir a Condiciones del Servicio"
    />
  );
}
