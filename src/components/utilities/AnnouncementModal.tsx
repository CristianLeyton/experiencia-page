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
      width={1600}
      height={900}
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
      className="anuncio-modal m-auto w-[min(56rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-visible bg-transparent p-0 border-0 text-crema backdrop:bg-noche-profundo/85"
    >
      {/* La X va fuera del panel para no tapar la información del flyer */}
      <div data-backdrop="true" className="flex justify-end pb-3">
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar anuncio"
          className="grid size-10 place-items-center rounded-full bg-noche text-dorado ring-1 ring-dorado/40 transition-colors duration-200 hover:text-crema hover:ring-dorado cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        ref={panelRef}
        tabIndex={-1}
        className="anuncio-modal-panel outline-none max-h-[calc(100dvh-2rem-3.25rem)] overflow-y-auto rounded-2xl border border-dorado/25 bg-noche p-2 sm:p-3"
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
        <ul className="md:hidden mt-4 flex flex-col gap-2 px-2 text-sm text-crema">
          <li className="flex items-start gap-2">
            <IconCalendar className="text-dorado shrink-0" />
            <span>{date}</span>
          </li>
          {hour && (
            <li className="flex items-start gap-2">
              <IconTime className="text-dorado shrink-0" />
              <span>{hour}</span>
            </li>
          )}
          <li className="flex items-start gap-2">
            <IconMapPin className="text-dorado shrink-0" />
            <span>{location}</span>
          </li>
        </ul>

        <div className="mt-4 mb-2 flex flex-col items-stretch gap-1 px-2 sm:mb-1 sm:flex-row sm:items-center sm:justify-center sm:gap-3">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className="group flex items-center justify-center gap-2 rounded-full bg-dorado px-6 py-3 font-bold text-noche transition-colors duration-200 hover:bg-crema"
            >
              Reservá tu entrada
              <IconChebron className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          )}
          <button
            type="button"
            onClick={close}
            className="rounded-full px-5 py-3 text-sm font-semibold text-crema/80 underline-offset-4 transition-colors duration-200 hover:text-crema hover:underline cursor-pointer"
          >
            Ahora no
          </button>
        </div>
      </div>
    </dialog>
  );
}
