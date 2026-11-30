import { createFileRoute } from "@tanstack/react-router";
import { CotizarLanding } from "@/components/cotizar/CotizarLanding";

const TITLE = "Cotiza tu proyecto · Daniel Brown";
const DESC =
  "Cuéntale a Daniel Brown sobre tu proyecto en 5 preguntas y recibe una propuesta a la medida de tu negocio.";

/**
 * El formulario de cotización de la landing de servicios: la misma página que
 * /cotizar, pero con "Volver" para regresar a la landing. Los botones de
 * /servicios traen aquí.
 *
 * El guion bajo de `servicios_` la saca del layout de /servicios: comparte la
 * dirección, no la página.
 */
export const Route = createFileRoute("/servicios_/cotizar")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex, follow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "/servicios/cotizar" },
    ],
    links: [{ rel: "canonical", href: "/servicios/cotizar" }],
  }),
  component: () => <CotizarLanding salida="/servicios" />,
});
