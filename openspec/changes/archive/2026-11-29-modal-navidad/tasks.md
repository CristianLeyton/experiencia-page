# Tasks

## 1. Datos y vigencia compartida

- [x] 1.1 En `src/components/sections/Highlights.tsx`, agregar `modal?: boolean` al tipo `HighlightCardProps`, exportar el tipo y marcar "Experiencia Navidad" con `modal: true`; verificar con `npm run build` que compila sin errores de tipos
- [x] 1.2 Extraer el criterio de vigencia a una función exportada (por ejemplo `isHighlightActive`) y usarla en el filtro de la sección Anuncios; verificar que la sección Anuncios muestra exactamente las mismas tarjetas que antes (captura de `/#anuncios`)
- [x] 1.3 Agregar una función que devuelva el primer anuncio vigente con `modal: true`, o `null` si no hay ninguno; verificar con un chequeo rápido en consola o temporal que con `modal: true` devuelve "Experiencia Navidad" y sin ningún marcado devuelve `null`

## 2. Preparación de diseño con Impeccable

- [x] 2.1 Correr el `context` de Impeccable (`.claude/skills/impeccable/scripts/impeccable context --target src/components/sections/Highlights.tsx`) y cargar `reference/new-work.md`; si el launcher falla, seguir el fallback de la skill leyendo el contexto del proyecto directamente. Verificación: contexto cargado o fallback anotado
- [x] 2.2 Muestrear del flyer el azul noche y el dorado, declararlos como tokens en `@theme` de `src/App.css` (por ejemplo `--color-noche` y `--color-dorado`) y comprobar contraste AA del texto y del botón sobre el azul; verificación: ratios anotados con valor ≥ 4.5:1 para texto normal
- [x] 2.3 Leer `reference/craft-floor.md` de Impeccable inmediatamente antes de empezar a editar la UI del modal (grupo 3)

## 3. Componente del modal

- [x] 3.1 Crear el componente del modal (por ejemplo `src/components/utilities/AnnouncementModal.tsx`) con `<dialog>` y `showModal()`, título visualmente oculto enlazado por `aria-labelledby`, flyer enlazado al link con `width`/`height` 1600x900 y `alt` con nombre, fecha, hora y lugar, botón "Reservá tu entrada" (`target="_blank" rel="noopener noreferrer"`, que también cierra), "Ahora no" y X; verificar en el navegador que se renderiza con el anuncio de Navidad
- [x] 3.2 Ocultar el botón "Reservá tu entrada" cuando el anuncio no tiene link; verificar quitando temporalmente el link y comprobando que el modal se puede cerrar igual
- [x] 3.3 Agregar la línea de texto con fecha, hora y lugar debajo del flyer, visible solo por debajo del breakpoint `md`; verificar con capturas en 375 px (visible) y 1280 px (oculta)
- [x] 3.4 Implementar el cierre por X, "Ahora no", Esc y clic en el fondo (target igual al `<dialog>`); verificar cada uno a mano y que un clic dentro del flyer o del contenido no lo cierra
- [x] 3.5 Bloquear el scroll de `<html>` al abrir y restaurarlo en el evento `close` (cubre todas las formas de cierre); verificar que con el modal abierto la página no scrollea y al cerrarlo vuelve a scrollear
- [x] 3.6 Si `HTMLDialogElement.prototype.showModal` no existe, no renderizar el modal; verificar por lectura de código que la web sigue funcionando sin errores en ese caso

## 4. Aparición y frecuencia

- [x] 4.1 Abrir el modal 700 ms después de montar, con limpieza del timeout en el cleanup del `useEffect`; verificar en `npm run dev` (con `StrictMode`) que se abre una sola vez y alrededor de 700 ms después de cargar
- [x] 4.2 Guardar `anuncio-modal-visto:<id>` en `sessionStorage` al abrir, con `try/catch` en lecturas y escrituras; verificar que al recargar y navegar a `/servicios` no reaparece, y que en una pestaña o sesión nueva sí aparece
- [x] 4.3 Montar el modal en `src/App.tsx` junto a `Header`, fuera de `Routes`; verificar que al entrar directo por `/servicios` en una sesión nueva el modal aparece
- [x] 4.4 Verificar la vigencia: cambiando temporalmente `endDate` a una fecha pasada, el modal no aparece y la tarjeta tampoco se ve en Anuncios; después restaurar `endDate: "2026-12-21"`

## 5. Estética, movimiento y pulido

- [x] 5.1 Estilar el modal y su `::backdrop` con los tokens azul noche y dorado (independientes del tema), por encima del header, siguiendo `craft-floor.md`; verificar con capturas en modo claro y oscuro que se ven iguales y cubren el header
- [x] 5.2 Agregar las animaciones de entrada (fade y leve desplazamiento) en `src/index.css` y anularlas bajo `prefers-reduced-motion: reduce`; verificar con Playwright emulando `reducedMotion: 'reduce'` que no hay animación
- [x] 5.3 Verificar la accesibilidad con teclado: Tab recorre solo los controles del modal, el foco es visible en todos, y al cerrar el foco vuelve a la página; anotar el resultado
- [x] 5.4 Revisión visual con Impeccable: capturas en 375 px y 1280 px, en modo claro y oscuro (con `impeccable shot` o con Playwright); corregir lo que se vea y repetir hasta que no haya hallazgos

## 6. Integración final

- [x] 6.1 Correr `npm run lint` y `npm run build`; verificar que ambos terminan sin errores nuevos
- [x] 6.2 Recorrer de punta a punta todos los escenarios de `specs/anuncio-modal/spec.md` en el build de producción (`npm run preview`) y anotar que cada uno se cumple

## Workflow follow-up

- Revisar el resultado desplegado (preview de Vercel) antes de mergear.
- Archivar el change con `/opsx:archive` cuando esté mergeado.
