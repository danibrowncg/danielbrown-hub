
interface BlobProps {
  className?: string;
  delay?: number;
}

export function GradientBlob({ className, delay = 0 }: BlobProps) {
  // La deriva va en CSS (`blob-drift`): corre en el compositor. Con motion
  // se recalculaba en JavaScript en cada cuadro, para un adorno de fondo.
  return (
    <div
      aria-hidden
      className={`blob-drift pointer-events-none absolute rounded-full blur-3xl ${className ?? ""}`}
      style={{
        // Lavado de color suave (violeta→teal) para el fondo claro.
        background:
          "radial-gradient(circle at 30% 30%, color-mix(in oklab, var(--violet) 22%, transparent), transparent 62%), radial-gradient(circle at 70% 70%, color-mix(in oklab, var(--teal) 20%, transparent), transparent 62%)",
        animationDelay: `${delay}s`,
      }}
    />
  );
}
