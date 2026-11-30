# anuncio-modal Specification

## Purpose

Presentar un anuncio destacado de la iglesia (por ejemplo, un evento con entradas) en un modal que el visitante ve al entrar al sitio, con acceso directo a la acción del anuncio y sin entorpecer la navegación.

## Requirements

### Requirement: Selección del anuncio destacado
El sitio SHALL mostrar en el modal el primer anuncio de la lista de Anuncios que esté marcado como destacado para modal y siga vigente. Si ningún anuncio cumple ambas condiciones, el modal MUST NOT aparecer.

#### Scenario: Hay un anuncio destacado vigente
- **GIVEN** el anuncio "Experiencia Navidad" está marcado como destacado y su fecha de fin no pasó
- **WHEN** un visitante entra al sitio
- **THEN** el modal muestra el anuncio "Experiencia Navidad"

#### Scenario: Ningún anuncio está marcado como destacado
- **GIVEN** ningún anuncio de la lista está marcado como destacado
- **WHEN** un visitante entra al sitio
- **THEN** no aparece ningún modal

#### Scenario: Varios anuncios destacados vigentes
- **GIVEN** dos anuncios vigentes están marcados como destacados
- **WHEN** un visitante entra al sitio
- **THEN** el modal muestra solo el primero según el orden de la lista

### Requirement: Vigencia del anuncio destacado
El modal SHALL usar el mismo criterio de vigencia que la sección Anuncios: un anuncio cuya fecha de fin ya pasó MUST NOT mostrarse en el modal.

#### Scenario: El evento ya pasó
- **GIVEN** la fecha de fin del anuncio destacado ya pasó
- **WHEN** un visitante entra al sitio
- **THEN** el modal no aparece
- **AND** el anuncio tampoco aparece en la sección Anuncios

### Requirement: Aparición al entrar al sitio
El modal SHALL abrirse automáticamente alrededor de 700 ms después de que carga la página, en cualquier ruta por la que el visitante entre al sitio.

#### Scenario: Entrada por la página de inicio
- **WHEN** un visitante abre la página de inicio por primera vez en la sesión
- **THEN** la página se ve primero y el modal se abre alrededor de 700 ms después

#### Scenario: Entrada por otra ruta
- **WHEN** un visitante entra al sitio directamente por `/servicios` por primera vez en la sesión
- **THEN** el modal se abre igual que en la página de inicio

### Requirement: Una aparición por visita
El modal SHALL aparecer como máximo una vez por sesión del navegador para cada anuncio. Recargar o navegar dentro del sitio en la misma sesión MUST NOT volver a mostrarlo; una sesión nueva SHALL mostrarlo otra vez.

#### Scenario: Navegación dentro de la misma visita
- **GIVEN** el visitante ya vio el modal en esta sesión
- **WHEN** navega a otra página del sitio o recarga la página
- **THEN** el modal no vuelve a aparecer

#### Scenario: Visita posterior
- **GIVEN** el visitante vio el modal en una sesión anterior que ya terminó
- **WHEN** vuelve a entrar al sitio en una sesión nueva
- **THEN** el modal aparece de nuevo

#### Scenario: Otro anuncio destacado
- **GIVEN** el visitante ya vio en esta sesión el modal de un anuncio
- **WHEN** se publica otro anuncio destacado distinto y el visitante entra en una sesión nueva
- **THEN** el modal muestra el anuncio nuevo

#### Scenario: Almacenamiento del navegador no disponible
- **GIVEN** el navegador bloquea el almacenamiento de sesión
- **WHEN** un visitante entra al sitio
- **THEN** el sitio funciona sin errores y el modal se puede ver y cerrar normalmente

### Requirement: Contenido del modal
El modal SHALL mostrar la imagen del anuncio como elemento principal, un botón principal "Reservá tu entrada" que abre el link del anuncio en una pestaña nueva, una acción secundaria "Ahora no" y un botón de cerrar.

#### Scenario: Anuncio con link
- **GIVEN** el anuncio destacado tiene link de entradas
- **WHEN** el visitante toca "Reservá tu entrada"
- **THEN** el link de entradas se abre en una pestaña nueva

#### Scenario: Anuncio sin link
- **GIVEN** el anuncio destacado no tiene link
- **WHEN** se abre el modal
- **THEN** no se muestra el botón "Reservá tu entrada" y el modal se puede cerrar igual

### Requirement: Datos legibles en pantallas chicas
En pantallas de celular, el modal SHALL mostrar debajo de la imagen una línea de texto con la fecha, la hora y el lugar del anuncio, para que no haga falta hacer zoom sobre el flyer.

#### Scenario: Visitante en celular
- **WHEN** el modal se abre en una pantalla de celular
- **THEN** debajo del flyer se lee en texto la fecha, la hora y el lugar del evento

### Requirement: Formas de cerrar el modal
El visitante SHALL poder cerrar el modal con el botón de cerrar, con "Ahora no", con la tecla Esc o tocando el fondo oscuro fuera del contenido.

#### Scenario: Cierre tocando el fondo
- **WHEN** el visitante toca el área oscura fuera del contenido del modal
- **THEN** el modal se cierra

#### Scenario: Cierre con teclado
- **WHEN** el visitante presiona Esc con el modal abierto
- **THEN** el modal se cierra

### Requirement: Modal accesible
Mientras el modal está abierto, el foco del teclado SHALL quedar dentro del modal, la página de fondo MUST NOT poder scrollearse ni recibir foco, y el modal SHALL anunciarse a lectores de pantalla con el título del anuncio. Al cerrarse, el visitante SHALL poder seguir navegando desde donde estaba.

#### Scenario: Navegación con Tab
- **GIVEN** el modal está abierto
- **WHEN** el visitante presiona Tab repetidas veces
- **THEN** el foco recorre solo los controles del modal

#### Scenario: Scroll bloqueado
- **GIVEN** el modal está abierto
- **WHEN** el visitante intenta scrollear
- **THEN** la página de fondo no se mueve

#### Scenario: Lector de pantalla
- **WHEN** el modal se abre
- **THEN** un lector de pantalla anuncia un diálogo con el título "Experiencia Navidad" y la imagen tiene un texto alternativo con los datos del evento

### Requirement: Respeto por la preferencia de movimiento reducido
Si el visitante tiene activada la preferencia de reducir movimiento, el modal SHALL aparecer y cerrarse sin animaciones de desplazamiento ni escala.

#### Scenario: Movimiento reducido activado
- **GIVEN** el sistema del visitante tiene activado "reducir movimiento"
- **WHEN** el modal se abre
- **THEN** aparece sin animación de entrada

### Requirement: Apariencia consistente
El modal SHALL verse por encima de todo el contenido del sitio, incluido el header fijo, y SHALL adoptar la estética del flyer del anuncio (paleta, tipografía y ornamentos), igual en modo claro y en modo oscuro.

#### Scenario: Modo claro y oscuro
- **WHEN** el modal se abre con el sitio en modo claro y luego en modo oscuro
- **THEN** en ambos casos el modal tiene la misma estética del flyer y cubre el header
