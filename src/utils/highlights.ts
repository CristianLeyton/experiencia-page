export type HighlightCardProps = {
  title: string;
  text: string;
  imageSrc: string;
  imageAlt: string;
  date: string;
  hour?: string;
  location: string;
  link?: string;
  endDate?: string | null;
  /* Si es true, el anuncio se muestra en un modal al entrar a la web (solo el primero vigente) */
  modal?: boolean;
};

/* Un anuncio está vigente si no tiene fecha de fin o si esa fecha todavía no pasó */
export function isHighlightActive(
  highlight: HighlightCardProps,
  now: Date = new Date(),
): boolean {
  return !highlight.endDate || new Date(highlight.endDate) > now;
}

/* Primer anuncio vigente marcado con `modal: true`, o null si no hay ninguno */
export function getModalHighlight(
  highlights: HighlightCardProps[],
  now: Date = new Date(),
): HighlightCardProps | null {
  return (
    highlights.find(
      (highlight) => highlight.modal && isHighlightActive(highlight, now),
    ) ?? null
  );
}
