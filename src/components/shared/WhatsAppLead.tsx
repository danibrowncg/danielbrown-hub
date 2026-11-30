import { createContext, useContext, useEffect, useCallback, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";

const LeadContext = createContext<{ openLead: () => void }>({
  openLead: () => {},
});

/** Lleva al formulario de cotización, que termina en WhatsApp. */
export const useWhatsAppLead = () => useContext(LeadContext);

/**
 * Envuelve la landing de servicios: todos sus botones de acción llevan a
 * /servicios/cotizar, el formulario a pantalla completa (antes abrían un modal).
 *
 * Precarga esa ruta al montar para que el salto sea inmediato.
 */
export function WhatsAppLeadProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const openLead = useCallback(() => {
    router.navigate({ to: "/servicios/cotizar" });
  }, [router]);

  useEffect(() => {
    const id = setTimeout(() => router.preloadRoute({ to: "/servicios/cotizar" }).catch(() => {}), 2500);
    return () => clearTimeout(id);
  }, [router]);

  return <LeadContext.Provider value={{ openLead }}>{children}</LeadContext.Provider>;
}
