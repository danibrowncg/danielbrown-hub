import { motion, useReducedMotion, type Variants } from "motion/react";
import { LinkButton } from "./LinkButton";
import {
  InstagramIcon,
  TikTokIcon,
  YouTubeIcon,
  WhatsAppIcon,
} from "./BrandIcons";
import {
  IG_URL,
  TT_URL,
  YT_URL,
  WA_URL,
  COMMUNITY_WA_URL,
  RECURSOS_GRATUITOS_URL,
  FORMACION_URL,
} from "@/lib/constants";
import danielImg from "@/assets/daniel.webp";

const socials = [
  { label: "Instagram", href: IG_URL, Icon: InstagramIcon },
  { label: "TikTok", href: TT_URL, Icon: TikTokIcon },
  { label: "YouTube", href: YT_URL, Icon: YouTubeIcon },
  { label: "WhatsApp", href: WA_URL, Icon: WhatsAppIcon },
];

const EASE = [0.23, 1, 0.32, 1] as const;

/** Rótulo entre filetes: separa los dos caminos sin añadir altura a la página. */
function SectionLabel({ children, variants }: { children: string; variants: Variants }) {
  return (
    <motion.div variants={variants} className="flex items-center gap-3">
      <span aria-hidden="true" className="h-px flex-1 bg-ink/15" />
      <h2 className="font-sans text-[11px] font-semibold uppercase leading-none tracking-[0.24em] text-ink/70">
        {children}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 bg-ink/15" />
    </motion.div>
  );
}

export function HubLanding() {
  const reduce = useReducedMotion();

  const fadeUp = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  });

  const listContainer: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.42 } },
  };
  const listItem: Variants = {
    hidden: { opacity: 0, y: 16, scale: reduce ? 1 : 0.97 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, ease: EASE },
    },
  };

  return (
    <main className="relative isolate z-10 flex min-h-[100dvh] flex-col items-center justify-center px-5 py-6 text-ink sm:py-14">
      {/* Sin tarjeta contenedora a propósito: el contenido respira directo sobre
          el fondo. Un marco extra aquí competía con los botones, que son lo
          único que esta página necesita que se mire. */}
      <div className="relative z-10 flex w-full max-w-[26rem] flex-col items-center">
        {/* Avatar: anillo cónico orbitando + flotación */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative"
        >
          <motion.span
            aria-hidden="true"
            className="absolute -inset-1 -z-10 rounded-full bg-ink/10 blur-2xl"
            animate={reduce ? undefined : { opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="relative grid h-20 w-20 place-items-center rounded-full sm:h-[7.5rem] sm:w-[7.5rem]"
            animate={reduce ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Anillo cónico que gira */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, var(--ink) 70deg, transparent 150deg, transparent 210deg, color-mix(in oklab, var(--ink) 55%, transparent) 280deg, transparent 340deg)",
                animation: reduce ? undefined : "spin-slow 6s linear infinite",
              }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-[3px] rounded-full bg-ink"
            />
            <div
              className="relative h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full sm:h-28 sm:w-28"
              style={{ isolation: "isolate" }}
            >
              <img
                src={danielImg}
                alt="Daniel Brown"
                className="h-full w-full object-cover"
                width={112}
                height={112}
                decoding="async"
                fetchPriority="high"
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Disponibilidad */}
        <motion.div
          {...fadeUp(0.1)}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white shadow-[0_8px_24px_-12px_rgba(13,0,38,0.5)] sm:mt-5"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-neon" />
          </span>
          Disponible para nuevos proyectos
        </motion.div>

        {/* Nombre */}
        <motion.h1
          {...fadeUp(0.16)}
          className="mt-2 font-display text-3xl tracking-wide text-brand-grad sm:mt-3 sm:text-5xl"
        >
          Daniel Brown
        </motion.h1>

        {/* Tagline */}
        <motion.p
          {...fadeUp(0.22)}
          className="mt-1.5 max-w-[22rem] text-center text-[13px] leading-snug text-ink/70 sm:mt-3 sm:text-base sm:leading-relaxed"
        >
          Diseño web y sistemas con IA para negocios.
          <br />
          Aprende a dominar Claude y la IA en tu día a día.
        </motion.p>

        {/* Redes */}
        <motion.div {...fadeUp(0.32)} className="mt-3 flex items-center gap-3 sm:mt-6">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-ink/[0.03] text-ink/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon className="h-5 w-5" />
            </a>
          ))}
        </motion.div>

        {/* Botones principales */}
        <motion.nav
          aria-label="Enlaces principales"
          variants={listContainer}
          initial="hidden"
          animate="show"
          className="mt-4 flex w-full flex-col sm:mt-8"
        >
          <SectionLabel variants={listItem}>Para tu negocio</SectionLabel>
          <div className="mt-2.5 sm:mt-3.5">
            <LinkButton
              variants={listItem}
              to="/servicios"
              color="white"
              title="Contratar mis servicios"
              compact
            />
          </div>

          <div className="mt-4 sm:mt-6">
            <SectionLabel variants={listItem}>Para aprender</SectionLabel>
          </div>
          <div className="mt-3.5 flex flex-col gap-2 sm:gap-3">
            {/* El único amarillo y el único que titila: es el que debe destacar. */}
            <LinkButton variants={listItem} href={RECURSOS_GRATUITOS_URL} title="Recursos gratuitos" pulse />
            <LinkButton
              variants={listItem}
              href={FORMACION_URL}
              color="white"
              title="Formación profesional"
              compact
            />
            <LinkButton
              variants={listItem}
              href={COMMUNITY_WA_URL}
              color="white"
              title="Comunidad gratuita"
              compact
            />
          </div>
        </motion.nav>

        {/* Footer */}
        <motion.footer
          {...fadeUp(0.8)}
          className="mt-4 text-center text-xs text-ink/45 sm:mt-10"
        >
          © {new Date().getFullYear()} Daniel Brown · @danielbrown.ia
        </motion.footer>
      </div>
    </main>
  );
}
