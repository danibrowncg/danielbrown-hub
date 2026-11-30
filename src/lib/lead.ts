import { Globe, Bot, Smartphone, Workflow, Code2, PenLine, type LucideIcon } from "lucide-react";
import { WA_PHONE_RAW } from "@/lib/constants";

/**
 * Datos del formulario de cotización. Los usan /cotizar (la de Instagram) y
 * /servicios/cotizar: si cambia una opción o el mensaje, cambia en las dos.
 */

/** Servicios entre los que elige el visitante. El `label` viaja al mensaje. */
export const SERVICIOS: { id: string; label: string; Icon: LucideIcon; emoji: string }[] = [
  { id: "web", label: "Una página web", Icon: Globe, emoji: "🌐" },
  { id: "chatbot", label: "Un chatbot con IA", Icon: Bot, emoji: "🤖" },
  { id: "app", label: "Una aplicación", Icon: Smartphone, emoji: "📱" },
  { id: "sistema", label: "Un sistema automatizado", Icon: Workflow, emoji: "⚙️" },
  { id: "software", label: "Un software a medida", Icon: Code2, emoji: "💻" },
  // "Otro" pide escribir qué busca: lo escrito reemplaza la etiqueta en el mensaje.
  { id: "otro", label: "Otro", Icon: PenLine, emoji: "💡" },
];

/** Id de la opción que pide escribir el servicio. */
export const SERVICIO_OTRO = "otro";

/**
 * Rangos de inversión. Van sueltos, sin atarlos a un tipo de proyecto: Daniel
 * cotiza webs, chatbots y sistemas en rangos parecidos.
 *
 * No hay opción tipo "prefiero que me orientes" a propósito: sería la salida
 * fácil para no decir el presupuesto, que es justo lo que esta pregunta busca.
 */
export const PRESUPUESTOS: { id: string; label: string }[] = [
  { id: "lt300", label: "Menos de US$300" },
  { id: "300-500", label: "US$300 – 500" },
  { id: "500-800", label: "US$500 – 800" },
  { id: "800-1200", label: "US$800 – 1.200" },
  { id: "gt1200", label: "Más de US$1.200" },
];

/**
 * Lo que acompaña a la pregunta del presupuesto. Separa presupuesto y calidad
 * (nadie debe sentir que con poco recibe algo mal hecho) y le da a quien puede
 * pagar más una razón honesta para no marcar el mínimo: lo que cambia es
 * cuánto se le suma al proyecto.
 */
export const PRESUPUESTO_NOTA = {
  titulo: "La calidad es la misma con cualquier presupuesto.",
  texto:
    "Lo que cambia es cuánto le sumo a tu proyecto. Si es ajustado, me enfoco en lo esencial para que funcione bien desde el primer día. Si es mayor, añado más funciones, más detalles y más acompañamiento.",
};

export interface LeadData {
  servicio: string;
  /** Lo que escribió si eligió "Otro". */
  otro: string;
  nombre: string;
  negocio: string;
  objetivo: string;
  presupuesto: string;
}

/**
 * Mensaje-plantilla para wa.me.
 *
 * Los emojis que quedan son ETIQUETAS: cada uno marca un campo (quién, qué
 * negocio, para qué) y ayuda a leer el mensaje de un vistazo en WhatsApp. Nada
 * decorativo — el cierre iba con un corazón y se leía poco serio para un primer
 * contacto comercial.
 */
export function buildLeadMessage(data: LeadData) {
  const s = SERVICIOS.find((x) => x.id === data.servicio);
  const p = PRESUPUESTOS.find((x) => x.id === data.presupuesto);
  return [
    "¡Hola Daniel! 👋 Vengo desde tu web y quiero cotizar un proyecto.",
    "",
    `${s?.emoji ?? "💼"} *Quiero:* ${servicioTexto(data)}`,
    `👤 *Nombre:* ${data.nombre.trim()}`,
    `🏢 *Mi negocio:* ${data.negocio.trim()}`,
    `🎯 *Lo necesito para:* ${data.objetivo.trim()}`,
    `💰 *Presupuesto:* ${p?.label ?? "-"}`,
    "",
    "Quedo atento a tu respuesta.",
  ].join("\n");
}

/** Lo que quiere, en palabras: la etiqueta, o lo que escribió si eligió "Otro". */
export function servicioTexto(data: Pick<LeadData, "servicio" | "otro">) {
  if (data.servicio === SERVICIO_OTRO) return data.otro.trim() || "Otro";
  return SERVICIOS.find((x) => x.id === data.servicio)?.label ?? "un proyecto";
}

/**
 * Abre WhatsApp con el mensaje. Debe llamarse dentro del mismo clic para que
 * el bloqueador de ventanas emergentes no lo frene.
 */
export function openLeadWhatsApp(data: LeadData) {
  const phone = WA_PHONE_RAW.replace(/\D/g, "");
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(buildLeadMessage(data))}`;
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = url;
}
