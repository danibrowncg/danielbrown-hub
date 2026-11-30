import { createFileRoute } from "@tanstack/react-router";
import { CotizarLanding } from "@/components/cotizar/CotizarLanding";

const TITLE = "Cotiza tu proyecto · Daniel Brown";
const DESC =
  "Cuéntale a Daniel Brown sobre tu proyecto en 5 preguntas y recibe una propuesta a la medida de tu negocio.";

/**
 * Formulario de cotización a pantalla completa.
 *
 * No se enlaza desde ninguna página del sitio: Daniel lo comparte por los DM de
 * Instagram como filtro antes de pasar a WhatsApp. Por eso va con `noindex`.
 */
export const Route = createFileRoute("/cotizar")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/cotizar" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "/cotizar" }],
  }),
  component: CotizarLanding,
});
