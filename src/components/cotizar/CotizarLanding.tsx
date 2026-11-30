import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CornerDownLeft, Pencil } from "lucide-react";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { Highlight } from "@/components/primitives/Highlight";
import {
  SERVICIOS,
  PRESUPUESTOS,
  PRESUPUESTO_NOTA,
  SERVICIO_OTRO,
  servicioTexto,
  openLeadWhatsApp,
  type LeadData,
} from "@/lib/lead";
import danielImg from "@/assets/daniel.webp";

const EASE = [0.23, 1, 0.32, 1] as const;
const WA_GREEN = "#25D366";
const LETRAS = "ABCDEF";

/** Pasos con pregunta, en orden. 0 es la portada y TOTAL + 1 el resumen. */
const PREGUNTAS = ["servicio", "nombre", "negocio", "objetivo", "presupuesto"] as const;
const TOTAL = PREGUNTAS.length;
const RESUMEN = TOTAL + 1;

/** Tiempo para ver la opción marcada antes de pasar a la siguiente pregunta. */
const AVANCE_MS = 420;

type Campo = keyof LeadData;

const vacio: LeadData = { servicio: "", otro: "", nombre: "", negocio: "", objetivo: "", presupuesto: "" };

/** Mínimo de letras de cada respuesta escrita para dejar avanzar. */
const MINIMO: Partial<Record<Campo, number>> = { otro: 3, nombre: 2, negocio: 2, objetivo: 3 };

function listo(campo: Campo, datos: LeadData) {
  return datos[campo].trim().length >= (MINIMO[campo] ?? 1);
}

/**
 * Página de cotización a pantalla completa, una pregunta por pantalla.
 *
 * No está enlazada desde el sitio: es el filtro al que llega la gente desde
 * los DM de Instagram antes de escribirle a Daniel por WhatsApp. Por eso la
 * última pregunta es el presupuesto, y por eso la página termina abriendo
 * WhatsApp con todo ya redactado.
 *
 * La misma página vive también en /servicios/cotizar, a donde llevan los
 * botones de la landing. Ahí recibe `salida`: aparece "Volver" y el logo
 * regresa a la landing. En /cotizar no hay salida a propósito.
 */
export function CotizarLanding({ salida }: { salida?: "/servicios" } = {}) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const puedeVolver = useCanGoBack();
  // Si vino de la landing, "atrás" del historial la recupera en el mismo punto
  // del scroll; si entró directo, se navega a ella.
  const salir = () => {
    if (!salida) return;
    if (puedeVolver) router.history.back();
    else router.navigate({ to: salida });
  };
  const [paso, setPaso] = useState(0);
  // 1 avanza, -1 retrocede: decide hacia dónde se va la pregunta que sale.
  const [dir, setDir] = useState(1);
  const [datos, setDatos] = useState<LeadData>(vacio);
  // Si llegó al resumen y toca "editar", al terminar vuelve directo al resumen.
  const [editando, setEditando] = useState(false);
  const avance = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(avance.current), []);

  const ir = (destino: number) => {
    clearTimeout(avance.current);
    setDir(destino > paso ? 1 : -1);
    setPaso(destino);
  };
  const siguiente = () => ir(editando ? RESUMEN : paso + 1);
  const atras = () => {
    if (editando) {
      setEditando(false);
      ir(RESUMEN);
    } else ir(paso - 1);
  };
  const editar = (n: number) => {
    setEditando(true);
    ir(n);
  };

  const poner = (campo: Campo, valor: string) => setDatos((d) => ({ ...d, [campo]: valor }));

  /** Marca una opción y pasa sola a la siguiente pregunta. */
  const elegir = (campo: Campo, valor: string) => {
    poner(campo, valor);
    clearTimeout(avance.current);
    avance.current = setTimeout(siguiente, reduce ? 150 : AVANCE_MS);
  };

  useEffect(() => {
    if (paso === RESUMEN) setEditando(false);
  }, [paso]);

  const enPregunta = paso >= 1 && paso <= TOTAL;
  const nombreCorto = datos.nombre.trim().split(/\s+/)[0] ?? "";

  const pantalla = (() => {
    if (paso === 0) return <Portada onEmpezar={() => ir(1)} />;
    if (paso === RESUMEN)
      return <Resumen datos={datos} onEditar={editar} nombre={nombreCorto} />;

    const campo = PREGUNTAS[paso - 1];
    switch (campo) {
      case "servicio":
        return (
          <Pregunta n={paso} titulo="¿Qué quieres crear?" ayuda="Elige la opción que más se acerque.">
            <Opciones
              opciones={SERVICIOS.map((s) => ({ id: s.id, label: s.label, Icon: s.Icon }))}
              valor={datos.servicio}
              onElegir={(v) => {
                // "Otro" no avanza solo: primero tiene que escribir qué busca.
                if (v === SERVICIO_OTRO) {
                  clearTimeout(avance.current);
                  poner("servicio", v);
                } else elegir("servicio", v);
              }}
            />
            <AnimatePresence initial={false}>
              {datos.servicio === SERVICIO_OTRO ? (
                <motion.div
                  key="otro"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.35, ease: EASE }}
                  // En el móvil el campo y su botón quedan bajo el borde: se traen a la vista.
                  onAnimationComplete={() =>
                    document
                      .getElementById("cotizar-otro")
                      ?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" })
                  }
                  id="cotizar-otro"
                  className="mt-6 scroll-mb-6"
                >
                  <p className="mb-2 text-sm font-medium text-ink/60">¿Qué estás buscando?</p>
                  <Texto
                    valor={datos.otro}
                    onCambio={(v) => poner("otro", v)}
                    onListo={siguiente}
                    puede={listo("otro", datos)}
                    placeholder="Cuéntamelo en pocas palabras"
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </Pregunta>
        );
      case "nombre":
        return (
          <Pregunta n={paso} titulo="¿Cómo te llamas?">
            <Texto
              valor={datos.nombre}
              onCambio={(v) => poner("nombre", v)}
              onListo={siguiente}
              puede={listo("nombre", datos)}
              placeholder="Tu nombre"
              autoComplete="given-name"
            />
          </Pregunta>
        );
      case "negocio":
        return (
          <Pregunta
            n={paso}
            titulo={
              <>
                {nombreCorto ? <span className="block text-ink/45">Un gusto, {nombreCorto}.</span> : null}
                ¿Qué tipo de negocio tienes?
              </>
            }
          >
            <Texto
              valor={datos.negocio}
              onCambio={(v) => poner("negocio", v)}
              onListo={siguiente}
              puede={listo("negocio", datos)}
              placeholder="Restaurante, tienda de ropa, agencia…"
            />
          </Pregunta>
        );
      case "objetivo":
        return (
          <Pregunta
            n={paso}
            titulo="¿Para qué lo necesitas?"
            ayuda="Cuéntamelo con tus palabras, sin tecnicismos."
          >
            <Texto
              multilinea
              valor={datos.objetivo}
              onCambio={(v) => poner("objetivo", v)}
              onListo={siguiente}
              puede={listo("objetivo", datos)}
              placeholder="Vender online, atender clientes automático, ahorrar tiempo…"
            />
          </Pregunta>
        );
      case "presupuesto":
        return (
          <Pregunta n={paso} titulo="¿Cuánto tienes pensado invertir?">
            <NotaPresupuesto />
            <div className="mt-4">
              <Opciones
                opciones={PRESUPUESTOS}
                valor={datos.presupuesto}
                onElegir={(v) => elegir("presupuesto", v)}
              />
            </div>
          </Pregunta>
        );
    }
  })();

  const variantesPantalla: Variants = reduce
    ? {
        entra: { opacity: 0 },
        quieto: { opacity: 1, transition: { duration: 0.2 } },
        sale: { opacity: 0, transition: { duration: 0.12 } },
      }
    : {
        entra: (d: number) => ({ opacity: 0, y: d * 36 }),
        quieto: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: EASE, staggerChildren: 0.06, delayChildren: 0.04 },
        },
        sale: (d: number) => ({
          opacity: 0,
          y: d * -24,
          transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
        }),
      };

  return (
    <main className="relative isolate z-10 flex min-h-[100dvh] flex-col text-ink">
      <header className="sticky top-0 z-20 bg-background/95">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-5">
          <div className="w-24">
            <AnimatePresence initial={false}>
              {paso > 0 ? (
                <motion.button
                  key="atras"
                  type="button"
                  onClick={atras}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={2.25} />
                  Atrás
                </motion.button>
              ) : salida ? (
                <motion.button
                  key="volver"
                  type="button"
                  onClick={salir}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-ink/70 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={2.25} />
                  Volver
                </motion.button>
              ) : null}
            </AnimatePresence>
          </div>
          {salida ? (
            <Link
              to={salida}
              aria-label="Volver a la página de servicios"
              className="rounded-md font-display text-lg tracking-wider transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              Daniel Brown<span className="text-brand-grad">.</span>
            </Link>
          ) : (
            <span className="font-display text-lg tracking-wider">
              Daniel Brown<span className="text-brand-grad">.</span>
            </span>
          )}
          <div className="w-24 text-right">
            {enPregunta ? (
              <span className="font-display text-sm tracking-wider text-ink/60 tabular-nums">
                <span className="text-ink">{String(paso).padStart(2, "0")}</span> / {String(TOTAL).padStart(2, "0")}
              </span>
            ) : null}
          </div>
        </div>
        {/* Progreso: cuenta preguntas respondidas, no la pantalla en la que está. */}
        <div className="h-[3px] w-full bg-ink/[0.06]">
          <motion.div
            className="brand-grad h-full origin-left"
            initial={false}
            animate={{ scaleX: paso === 0 ? 0 : Math.min(paso - 1, TOTAL) / TOTAL + (paso === RESUMEN ? 0 : 0.5 / TOTAL) }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 24 }}
          />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-10 pt-8 sm:pt-[14vh]">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={paso}
            custom={dir}
            variants={variantesPantalla}
            initial="entra"
            animate="quieto"
            exit="sale"
          >
            {pantalla}
          </motion.section>
        </AnimatePresence>
      </div>
    </main>
  );
}

/** Cada hijo directo de una pantalla entra escalonado (lo marca el padre). */
const hijo: Variants = {
  entra: { opacity: 0, y: 14 },
  quieto: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

function Portada({ onEmpezar }: { onEmpezar: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial="entra"
      animate="quieto"
      variants={{ quieto: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
      className="flex flex-col items-start"
    >
      <motion.div variants={hijo} className="flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src={danielImg}
            alt="Daniel Brown"
            width={52}
            height={52}
            decoding="async"
            fetchPriority="high"
            className="h-[3.25rem] w-[3.25rem] rounded-full object-cover ring-2 ring-ink/10"
          />
          <span
            className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full ring-2 ring-background"
            style={{ backgroundColor: WA_GREEN }}
          >
            <span className="h-2.5 w-2.5 animate-ping rounded-full opacity-60" style={{ backgroundColor: WA_GREEN }} />
          </span>
        </div>
        <div>
          <p className="font-display text-lg tracking-wide">Daniel Brown</p>
          <p className="text-xs text-ink/60">Diseño web y sistemas con IA</p>
        </div>
      </motion.div>

      <motion.h1
        variants={hijo}
        className="mt-8 font-display text-[clamp(2.75rem,13vw,5rem)] uppercase leading-[0.9] tracking-tight"
      >
        Cotiza tu
        <br />
        <Highlight delay={0.55}>proyecto</Highlight>
      </motion.h1>

      <motion.p variants={hijo} className="mt-5 max-w-md text-base leading-relaxed text-ink/70 sm:text-lg">
        Respóndeme 5 preguntas rápidas y te preparo una propuesta a la medida de tu negocio.
      </motion.p>

      <motion.div variants={hijo} className="mt-8 flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
        <motion.button
          type="button"
          onClick={onEmpezar}
          whileHover={reduce ? undefined : { scale: 1.03, y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 340, damping: 24 }}
          style={reduce ? undefined : { animation: "pulse-neon 2.2s ease-in-out infinite" }}
          className="group relative inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-neon px-9 font-display text-lg uppercase tracking-wider text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:w-auto"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
          />
          <span className="relative">Empezar</span>
          <ArrowRight className="relative h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} />
        </motion.button>
        <p className="text-sm text-ink/60">Toma menos de un minuto</p>
      </motion.div>
    </motion.div>
  );
}

function Pregunta({
  n,
  titulo,
  ayuda,
  children,
}: {
  n: number;
  titulo: ReactNode;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <>
      <motion.p
        variants={hijo}
        className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.3em] text-ink"
      >
        <span aria-hidden="true" className="brand-grad h-[3px] w-6 rounded-full" />
        Pregunta {n} de {TOTAL}
      </motion.p>
      <motion.h1
        variants={hijo}
        className="mt-4 font-display text-[clamp(2.1rem,9.5vw,3.5rem)] uppercase leading-[0.95] tracking-tight"
      >
        {titulo}
      </motion.h1>
      {ayuda ? (
        <motion.p variants={hijo} className="mt-3 text-base text-ink/60">
          {ayuda}
        </motion.p>
      ) : null}
      <motion.div variants={hijo} className="mt-7">
        {children}
      </motion.div>
    </>
  );
}

function Opciones({
  opciones,
  valor,
  onElegir,
}: {
  opciones: { id: string; label: string; Icon?: typeof Check }[];
  valor: string;
  onElegir: (id: string) => void;
}) {
  const reduce = useReducedMotion();

  // Atajo de teclado: A, B, C… marcan la opción, como en los formularios
  // de una pregunta por pantalla. Solo en escritorio tiene sentido, pero no
  // estorba en móvil.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Escribiendo (p. ej. en "Otro") las letras son texto, no atajos.
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      const i = LETRAS.indexOf(e.key.toUpperCase());
      if (i >= 0 && i < opciones.length) onElegir(opciones[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opciones, onElegir]);

  return (
    <motion.div
      role="radiogroup"
      className="grid gap-2 sm:grid-cols-2 sm:gap-2.5"
      initial="entra"
      animate="quieto"
      variants={{ quieto: { transition: { staggerChildren: 0.05, delayChildren: 0.18 } } }}
    >
      {opciones.map((o, i) => {
        const activo = valor === o.id;
        return (
          <motion.button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => onElegir(o.id)}
            variants={hijo}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            className={`group relative flex min-h-[3.25rem] items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-[background-color,border-color,color,box-shadow] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${
              opciones.length % 2 === 1 && i === opciones.length - 1 ? "sm:col-span-2" : ""
            } ${
              activo
                ? "border-ink bg-ink text-white shadow-[0_16px_34px_-18px_rgba(13,0,38,0.75)]"
                : "border-ink/12 bg-white/70 text-ink hover:border-ink/40 hover:bg-white"
            }`}
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs font-bold transition-colors duration-200 ${
                activo ? "border-neon bg-neon text-ink" : "border-ink/15 text-ink/50 group-hover:border-ink/40"
              }`}
            >
              {LETRAS[i]}
            </span>
            {o.Icon ? (
              <o.Icon
                className={`h-5 w-5 shrink-0 transition-colors ${activo ? "text-neon" : "text-ink/40"}`}
                strokeWidth={1.75}
              />
            ) : null}
            <span className="flex-1 text-[15px] font-medium leading-tight">{o.label}</span>
            <AnimatePresence>
              {activo ? (
                <motion.span
                  initial={reduce ? { opacity: 0 } : { scale: 0, rotate: -45 }}
                  animate={reduce ? { opacity: 1 } : { scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.45 }}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neon"
                >
                  <Check className="h-3.5 w-3.5 text-ink" strokeWidth={3} />
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

function Texto({
  valor,
  onCambio,
  onListo,
  puede,
  placeholder,
  autoComplete,
  multilinea = false,
}: {
  valor: string;
  onCambio: (v: string) => void;
  onListo: () => void;
  puede: boolean;
  placeholder: string;
  autoComplete?: string;
  multilinea?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  // Enfoca el campo cuando la pregunta termina de entrar.
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), reduce ? 0 : 380);
    return () => clearTimeout(t);
  }, [reduce]);

  const onKeyDown = (e: KeyboardEvent) => {
    // Enter avanza; en el texto largo, Shift+Enter hace salto de línea.
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (puede) onListo();
    }
  };

  const clase =
    "peer w-full resize-none border-0 bg-transparent pb-3 font-sans text-2xl font-medium text-ink placeholder:text-ink/25 focus:outline-none sm:text-3xl";

  return (
    <div>
      <div className="relative">
        {multilinea ? (
          <textarea
            ref={ref}
            rows={3}
            value={valor}
            onChange={(e) => onCambio(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className={`${clase} leading-snug`}
          />
        ) : (
          <input
            ref={ref}
            type="text"
            value={valor}
            onChange={(e) => onCambio(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            autoComplete={autoComplete}
            enterKeyHint="next"
            className={clase}
          />
        )}
        {/* Línea base y, encima, el trazo que se dibuja al enfocar. */}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-ink/12" />
        <span
          aria-hidden="true"
          className="brand-grad absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] peer-focus:scale-x-100"
        />
      </div>

      <div className="mt-6 flex items-center gap-4">
        <motion.button
          type="button"
          onClick={onListo}
          disabled={!puede}
          animate={{ opacity: puede ? 1 : 0.4 }}
          whileHover={puede && !reduce ? { scale: 1.03, y: -1 } : undefined}
          whileTap={puede && !reduce ? { scale: 0.97 } : undefined}
          transition={{ type: "spring", stiffness: 340, damping: 24 }}
          className={`inline-flex h-12 items-center gap-2 rounded-full px-7 font-display text-base uppercase tracking-wider transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${
            puede ? "bg-ink text-white" : "cursor-not-allowed bg-ink/80 text-white"
          }`}
        >
          Continuar
          <ArrowRight className={`h-4 w-4 ${puede ? "text-neon" : ""}`} strokeWidth={2.5} />
        </motion.button>
        <span className="hidden items-center gap-1.5 text-xs text-ink/50 sm:inline-flex">
          o pulsa <kbd className="inline-flex items-center gap-1 rounded-md border border-ink/15 bg-white px-1.5 py-0.5 font-sans font-semibold text-ink/70">Enter <CornerDownLeft className="h-3 w-3" /></kbd>
        </span>
      </div>
    </div>
  );
}

function NotaPresupuesto() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-white shadow-[0_20px_40px_-26px_rgba(13,0,38,0.8)] sm:p-5">
      <span aria-hidden="true" className="brand-grad absolute inset-y-0 left-0 w-1" />
      <p className="text-[15px] font-semibold leading-snug text-neon">{PRESUPUESTO_NOTA.titulo}</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-white/75 sm:text-sm">{PRESUPUESTO_NOTA.texto}</p>
    </div>
  );
}

function Resumen({
  datos,
  nombre,
  onEditar,
}: {
  datos: LeadData;
  nombre: string;
  onEditar: (paso: number) => void;
}) {
  const reduce = useReducedMotion();
  const filas: { paso: number; etiqueta: string; valor: string }[] = [
    { paso: 1, etiqueta: "Quiero", valor: servicioTexto(datos) },
    { paso: 2, etiqueta: "Nombre", valor: datos.nombre.trim() },
    { paso: 3, etiqueta: "Negocio", valor: datos.negocio.trim() },
    { paso: 4, etiqueta: "Lo necesito para", valor: datos.objetivo.trim() },
    { paso: 5, etiqueta: "Presupuesto", valor: PRESUPUESTOS.find((p) => p.id === datos.presupuesto)?.label ?? "" },
  ];

  return (
    <>
      <motion.div variants={hijo} className="grid h-14 w-14 place-items-center rounded-full bg-ink">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="var(--neon)"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
          />
        </svg>
      </motion.div>

      <motion.h1
        variants={hijo}
        className="mt-6 font-display text-[clamp(2.1rem,9.5vw,3.5rem)] uppercase leading-[0.95] tracking-tight"
      >
        {nombre ? `Listo, ${nombre}` : "Listo"}
      </motion.h1>
      <motion.p variants={hijo} className="mt-3 text-base text-ink/60">
        Revisa tus respuestas y envíamelas por WhatsApp.
      </motion.p>

      <motion.ul variants={hijo} className="mt-6 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white/80">
        {filas.map((f) => (
          <li key={f.paso}>
            <button
              type="button"
              onClick={() => onEditar(f.paso)}
              className="group flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-ink/[0.03] focus-visible:bg-ink/[0.03] focus-visible:outline-none"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50">
                  {f.etiqueta}
                </span>
                <span className="mt-0.5 block break-words text-[15px] font-medium text-ink">{f.valor}</span>
              </span>
              <Pencil
                aria-hidden="true"
                className="mt-1 h-4 w-4 shrink-0 text-ink/30 transition-colors group-hover:text-ink"
              />
            </button>
          </li>
        ))}
      </motion.ul>

      <motion.div variants={hijo} className="mt-6">
        <motion.button
          type="button"
          onClick={() => openLeadWhatsApp(datos)}
          whileHover={reduce ? undefined : { scale: 1.02, y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 340, damping: 24 }}
          style={reduce ? undefined : { animation: "pulse-neon 2.2s ease-in-out infinite" }}
          className="group relative inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-neon px-6 font-display text-lg uppercase tracking-wider text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%]"
          />
          <svg viewBox="0 0 24 24" fill="currentColor" className="relative h-6 w-6" aria-hidden="true">
            <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4 0-.1-.3-.2-.6-.4z" />
          </svg>
          <span className="relative">Enviar por WhatsApp</span>
        </motion.button>
        <p className="mt-3 text-center text-xs text-ink/60">
          Se abre WhatsApp con tu mensaje ya redactado, listo para enviar.
        </p>
      </motion.div>
    </>
  );
}
