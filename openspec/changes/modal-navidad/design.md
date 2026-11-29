# Design

## Context

- Los anuncios viven en el array `HIGHLIGHTS` de `src/components/sections/Highlights.tsx`. La vigencia se calcula en línea dentro de `Highlights()` con `endDate === null || new Date(endDate) > new Date()`.
- El header es `fixed` con `z-20`. La app se arma en `src/App.tsx` (`Header`, `Routes`, `Footer`) dentro de `BrowserRouter` y `StrictMode`.
- El tema claro u oscuro se controla con la clase `.dark` en `<html>`; los tokens de color están en `@theme` dentro de `src/App.css` y las fuentes y animaciones en `src/index.css`.
- No hay modales, librerías de UI ni tests en el proyecto. La verificación disponible es `npm run build`, `npm run lint` y revisión visual.
- El flyer `navidad.jpeg` mide 1600x900 y ya contiene título, fecha, hora y lugar sobre un fondo azul noche con tipografía dorada.

Motivación y alcance: ver `proposal.md`. Comportamiento esperado: ver `specs/anuncio-modal/spec.md`.

## Goals / Non-Goals

**Goals:**
- Un único componente de modal genérico, alimentado por los datos de `HIGHLIGHTS`, que sirva también para futuros eventos sin tocar código (solo datos).
- Accesibilidad resuelta con lo que ya da la plataforma, sin dependencias nuevas.
- Resultado visual pulido según el flujo de Impeccable, verificado con capturas en celular y escritorio y en ambos temas.

**Non-Goals:**
- Panel o CMS para administrar el modal.
- Métricas o tracking de clics.
- Rediseñar la sección Anuncios o las tarjetas existentes.
- Mostrar más de un anuncio a la vez (carrusel) en el modal.

## Decisions

### 1. Marcar el anuncio con un campo opcional en `HIGHLIGHTS`
Se agrega `modal?: boolean` a `HighlightCardProps` y `modal: true` a "Experiencia Navidad". Se extrae el criterio de vigencia a una función exportada (por ejemplo `isHighlightActive`) que usan tanto la sección Anuncios como el modal, y se exportan el tipo y el array.
- *Alternativa descartada:* un archivo de configuración aparte para el modal. Duplicaría título, fechas y link, y se desincronizaría.
- *Alternativa descartada:* elegir el anuncio por título. Es frágil y no reutilizable.

### 2. Elemento nativo `<dialog>` con `showModal()`
`showModal()` coloca el diálogo en la *top layer*: queda por encima del header sin pelear con `z-index`, vuelve inerte el resto de la página (foco atrapado y fondo no interactivo), cierra con Esc (evento `cancel`) y devuelve el foco al elemento anterior al cerrar. El diálogo se etiqueta con `aria-labelledby` apuntando a un título visualmente oculto con el nombre del anuncio, porque el título visible ya está en el flyer.
- *Alternativa descartada:* un `div` con `role="dialog"` y focus trap manual. Es más código y más fácil de romper.
- *Alternativa descartada:* una librería de modales. Sería una dependencia nueva para un solo uso.

### 3. Cierre por fondo, botones y CTA
El clic se escucha en el propio `<dialog>`: si el `target` es el diálogo (el área del `::backdrop`/padding y no el contenido interno), se cierra. Para eso el contenido va en un contenedor interno que ocupa toda la caja visible. La X y "Ahora no" llaman a `close()`. El botón "Reservá tu entrada" es un `<a target="_blank" rel="noopener noreferrer">` y además cierra el modal, para que al volver a la pestaña la web esté despejada. El flyer también enlaza al mismo link, como en la tarjeta de Anuncios.

### 4. Scroll bloqueado mientras está abierto
`<dialog>` no bloquea el scroll del documento por sí solo. Al abrir se aplica `overflow: hidden` a `<html>` y se restaura el valor anterior al cerrar (incluido el cierre por Esc vía el evento `close`).

### 5. Una vez por sesión con `sessionStorage`
La clave es `anuncio-modal-visto:<id>`, donde `<id>` se deriva del anuncio (título normalizado + `endDate`), así otro anuncio destacado vuelve a mostrarse. Se marca como visto **al abrirse**, no al cerrarse, para que una recarga con el modal abierto no lo repita. Toda lectura o escritura va en `try/catch`; si el almacenamiento falla, el modal se muestra igual y el estado del componente evita que se repita mientras el usuario navega, porque el componente vive en `App` y no se desmonta al cambiar de ruta.
- *Alternativa descartada:* `localStorage`, que lo muestra una sola vez para siempre. El usuario eligió una vez por visita.

### 6. Momento de aparición
Un `setTimeout` de 700 ms en un `useEffect` al montar, con limpieza en el cleanup (necesario por el doble montaje de `StrictMode` en desarrollo). No se espera al video del Hero: el retraso es para que la página se vea primero, no para que termine de cargar todo.

### 7. Montaje en `App.tsx`
Se monta junto a `Header`, fuera de `Routes`, para cumplir "en cualquier ruta por la que se entre". Esto incluye la página 404; se acepta porque la invitación sigue siendo útil ahí.

### 8. Estética y movimiento
- Paleta propia del modal, independiente del tema: un azul noche y un dorado muestreados del flyer, declarados como tokens en `@theme` (por ejemplo `--color-noche` y `--color-dorado`). Los valores exactos se toman del flyer durante la implementación y se validan por contraste (texto dorado y botón sobre el azul con ratio AA como mínimo).
- El fondo (`::backdrop`) es azul noche translúcido con un leve desenfoque, en vez de negro genérico.
- La imagen se carga sin `loading="lazy"` y con `width`/`height` 1600x900 para evitar saltos de layout. El texto alternativo incluye nombre, fecha, hora y lugar.
- La línea de datos para celular se arma desde `date`, `hour` y `location` del anuncio y se oculta desde el breakpoint `md`.
- La entrada es un fade más un leve desplazamiento hacia arriba, en el diálogo y el fondo, con keyframes en `index.css`. Bajo `@media (prefers-reduced-motion: reduce)` se anulan las animaciones. El cierre es instantáneo.
- El detalle visual final (tipografías, radios, sombras, tamaño máximo, espaciados) se resuelve siguiendo Impeccable: correr su `context`, leer `craft-floor.md` antes de editar UI y verificar con capturas.

## Risks / Trade-offs

- [La fecha `endDate` se interpreta en UTC: `"2026-12-21"` vence el 20/12 a las 21:00 de Argentina] → Se hereda el criterio actual a propósito, para que el modal y la sección Anuncios se comporten igual. Igual es posterior al evento (10:30 hs).
- [En celular el flyer 16:9 queda bajo y sus letras se leen chicas] → La línea de texto con fecha, hora y lugar debajo del flyer.
- [Un modal al entrar puede molestar o percibirse como publicidad] → Retraso de 700 ms, una vez por sesión, varias formas de cerrarlo y desaparición automática al vencer.
- [Navegadores sin `<dialog>` (Safari anterior a 15.4)] → Son una porción ínfima. Si `showModal` no existe, no se muestra el modal y la web funciona igual.
- [Modo privado o almacenamiento bloqueado] → `try/catch` más el estado en memoria (decisión 5).
- [Sin tests automatizados] → Verificación manual guiada en `tasks.md`: build, lint y capturas con Playwright o Impeccable en 375 px y 1280 px, en modo claro y oscuro.

## Migration Plan

- Se despliega como cualquier cambio en Vercel al mergear.
- Rollback sin revertir código: quitar `modal: true` del anuncio (o esperar a que venza) deja de mostrar el modal.
- Para futuros eventos: agregar `modal: true` al anuncio correspondiente.

## Open Questions

- ¿La entrada es gratuita o paga? No cambia nada: "Reservá tu entrada" sirve en ambos casos. Si fuera paga y se prefiere "Comprá tu entrada", es solo un cambio de texto.
