# Proposal

## Why

El evento "Experiencia Navidad" (domingo 20/12, Teatro de la Fundación) ya está publicado en la sección Anuncios, pero esa sección queda abajo en la página de inicio y mucha gente no llega a verla. Queremos que quien entre a la web vea primero la invitación y tenga a un toque el link para reservar su entrada, mientras falten pocas semanas para el evento.

## What Changes

- Nuevo modal de anuncio destacado que aparece al entrar a la web, unos 700 ms después de que carga la página, con el flyer del evento como protagonista y estética azul noche y dorado tomada del flyer.
- El modal muestra el flyer (`navidad.jpeg`), un botón principal "Reservá tu entrada" que abre el link de entradas, una acción secundaria "Ahora no" y una X para cerrar. En pantallas chicas agrega debajo del flyer una línea de texto con fecha, hora y lugar.
- Se cierra con la X, "Ahora no", la tecla Esc o tocando el fondo oscuro. Mientras está abierto, la página de fondo no se puede scrollear ni recibe foco.
- Aparece una vez por visita: si se cierra, no vuelve a aparecer en la misma sesión del navegador (sessionStorage), pero sí en una visita posterior.
- Deja de aparecer automáticamente cuando el anuncio vence, usando el mismo `endDate` que la sección Anuncios.
- Los datos salen del array `HIGHLIGHTS` existente: se agrega un campo opcional para marcar qué anuncio se muestra como modal, así el contenido no se duplica y el mecanismo se puede reutilizar en futuros eventos.
- Respeta "reducir movimiento": sin animación de entrada cuando el usuario lo tiene activado.

## Capabilities

### New Capabilities
- `anuncio-modal`: anuncio destacado que se presenta en un modal al entrar al sitio; cubre qué anuncio se elige, cuándo y con qué frecuencia aparece, su contenido, cómo se cierra, cuándo deja de mostrarse y su comportamiento accesible.

### Modified Capabilities
<!-- No hay specs existentes en el proyecto. -->

## Impact

- `src/components/sections/Highlights.tsx`: el tipo `HighlightCardProps` gana un campo opcional para marcar el anuncio del modal; se exporta lo necesario para reutilizar los datos y el criterio de vigencia. La sección Anuncios se sigue viendo igual.
- Nuevo componente del modal en `src/components/` y montaje en `src/App.tsx` (aparece en la ruta por la que se entre).
- Estilos y animaciones en `src/index.css` si hacen falta.
- Sin dependencias nuevas: se usa el elemento nativo `<dialog>`.
- El modal debe quedar por encima del header fijo (`z-20`).
