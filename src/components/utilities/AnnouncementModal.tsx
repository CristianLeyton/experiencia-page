import { useEffect, useId, useRef, useState } from "react";
import { HIGHLIGHTS } from "../sections/Highlights";
import { getModalHighlight } from "../../utils/highlights";
import { IconCalendar } from "../icons/IconCalendar";
import { IconMapPin } from "../icons/IconMapPin";
import { IconTime } from "../icons/IconTime";
import { IconChebron } from "../icons/IconChebron";

/* Tiempo que la página se ve sola antes de que aparezca el modal */
const OPEN_DELAY_MS = 700;
const STORAGE_PREFIX = "anuncio-modal-visto:";

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/* sessionStorage puede no estar disponible (modo privado, bloqueos): nunca debe romper la web */
function wasSeen(key: string) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markSeen(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    /* sin almacenamiento: el estado del componente evita que se repita mientras navega */
  }
}

function supportsDialog() {
  return (
    typeof HTMLDialogElement === "function" &&
    typeof HTMLDialogElement.prototype.showModal === "function"
  );
}

export function AnnouncementModal() {
  /* Se calcula una vez al montar: la vigencia no cambia durante la visita */
  const [highlight] = useState(() => getModalHighlight(HIGHLIGHTS));
  const storageKey = highlight
    ? STORAGE_PREFIX + slugify(`${highlight.title} ${highlight.endDate ?? ""}`)
    : "";

  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  /* Programa la aparición una sola vez por visita */
  useEffect(() => {
    if (!highlight || !supportsDialog() || wasSeen(storageKey)) return;

    /* Precarga el flyer mientras la página se muestra sola */
    const preload = new Image();
    preload.src = highlight.imageSrc;

    const timer = window.setTimeout(() => {
      markSeen(storageKey);
      setIsOpen(true);
    }, OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [highlight, storageKey]);

  /* Abre el <dialog> nativo y bloquea el scroll del fondo mientras está abierto */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    /* Foco inicial en el panel (sin anillo): Tab lleva al botón principal y Shift+Tab a la X */
    panelRef.current?.focus({ preventScroll: true });

    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!highlight || !isOpen) return null;

  const { title, date, hour, location, link, imageSrc } = highlight;
  const when = [date, hour].filter(Boolean).join(" · ");
  const imageAlt = `${title}. ${when}. ${location}`;

  const close = () => dialogRef.current?.close();

  const flyer = (
    <img
      src={imageSrc}
      alt={imageAlt}
      decoding="async"
      className="block w-full h-auto rounded-lg sm:rounded"
    />
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => setIsOpen(false)}
      onClick={(event) => {
        /* Cierra al tocar el fondo: el ::backdrop (target = <dialog>) o el espacio libre junto a la X */
        const target = event.target as HTMLElement;
        if (target === event.currentTarget || target.dataset.backdrop) close();
      }}
      className="anuncio-modal m-auto w-[min(56rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-visible bg-transparent p-0 border-0 text-marfil backdrop:bg-musgo-profundo/90"
    >
      {/* La X va fuera del panel para no tapar la información del flyer */}
      <div data-backdrop="true" className="flex justify-end pb-3">
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar anuncio"
          className="grid size-10 place-items-center rounded-full bg-musgo text-marfil ring-1 ring-oro/40 transition-colors duration-200 hover:text-oro hover:ring-oro cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Panel verde noche con la luz cálida del regalo entrando desde abajo a la izquierda */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="anuncio-modal-panel outline-none max-h-[calc(100dvh-2rem-3.25rem)] overflow-y-auto rounded-2xl border border-oro/20 bg-musgo bg-[radial-gradient(120%_70%_at_0%_100%,rgb(214_132_58/0.16),transparent_60%)] p-2 pb-5 sm:p-3 sm:pb-6"
      >
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>

        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            tabIndex={-1}
            className="block"
          >
            {flyer}
          </a>
        ) : (
          flyer
        )}

        {/* En celular el flyer queda chico: los datos también van en texto */}
        <ul className="md:hidden mt-5 flex flex-col gap-2.5 px-3 font-cormorant text-lg font-medium leading-snug lining-nums text-marfil">
          <li className="flex items-start gap-2.5">
            <IconCalendar className="mt-0.5 text-ambar shrink-0" />
            <span>{date}</span>
          </li>
          {hour && (
            <li className="flex items-start gap-2.5">
              <IconTime className="mt-0.5 text-ambar shrink-0" />
              <span>{hour}</span>
            </li>
          )}
          <li className="flex items-start gap-2.5">
            <IconMapPin className="mt-0.5 text-ambar shrink-0" />
            <span>{location}</span>
          </li>
        </ul>

        {/* Filete con estrella, como el que subraya "El regalo que cambió todo" en el flyer */}
        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex w-full max-w-xs items-center gap-3 px-3 text-ambar"
        >
          <span className="h-px flex-1 bg-ambar/50" />
          <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
            <path d="M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z" />
          </svg>
          <span className="h-px flex-1 bg-ambar/50" />
        </div>

        <div className="mt-5 flex flex-col items-stretch gap-3 px-3 font-cormorant text-[0.95rem] font-bold uppercase tracking-[0.14em] lining-nums sm:flex-row sm:items-center sm:justify-center">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className="group flex items-center justify-center gap-2 rounded-full bg-oro px-7 py-3 text-tinta transition-colors duration-200 hover:bg-marfil"
            >
              Reservá tu entrada
              <IconChebron className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          )}
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-marfil/35 px-7 py-3 uppercase text-marfil/85 transition-colors duration-200 hover:border-marfil hover:text-marfil cursor-pointer"
          >
            Ahora no
          </button>
        </div>
      </div>
    </dialog>
  );
}
