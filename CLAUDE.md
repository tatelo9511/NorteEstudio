# Norte Estudio: sitio web

## Objetivo

Sitio web estático para **Norte Estudio**, un estudio de arquitectura ficticio. El sitio presenta al estudio, muestra una galería de sus proyectos y ofrece una página de contacto. Es un proyecto de práctica: todo el contenido (nombres, textos, obras, datos de contacto) es inventado.

## Estructura

```
norte-estudio/
├── CLAUDE.md           Este archivo
├── index.html          Página única: encabezado, portada, servicios, proyectos y contacto
├── clientes.html       Acceso para clientes y panel del estudio (administrador)
├── supabase/
│   ├── esquema.sql     Tablas y reglas de seguridad de la base (se ejecuta en Supabase)
│   └── GUIA.md         Pasos para configurar Supabase
├── css/
│   └── styles.css      Único archivo de estilos (variables, base, componentes)
├── js/
│   └── main.js         Menú móvil, sección activa y validación del formulario
└── img/
    ├── proyectos/      Ilustraciones SVG propias de cada obra (sin imágenes descargadas)
    └── logo.svg
```

La primera versión es una sola página con secciones. Si el sitio crece, se pueden agregar `proyectos.html`, `estudio.html` y `contacto.html` compartiendo el mismo CSS y JS.

El sitio debe funcionar abriendo `index.html` directamente en el navegador, sin servidor ni paso de compilación.

## Reglas

### Diseño adaptable (mobile first)
- Escribir los estilos base para pantallas pequeñas y ampliar con `@media (min-width: ...)`.
- Incluir `<meta name="viewport" content="width=device-width, initial-scale=1">` en cada página.
- Usar unidades relativas (`rem`, `%`, `vw`) y layouts con Flexbox o Grid; evitar anchos fijos en píxeles.
- Las imágenes deben escalar (`max-width: 100%; height: auto;`) y llevar `width` y `height` en el HTML.
- El menú de navegación debe ser usable en móvil (botón que lo despliega).

### HTML semántico
- Usar `header`, `nav`, `main`, `section`, `article`, `figure`, `figcaption` y `footer` según corresponda, en lugar de `div` genéricos.
- Un solo `h1` por página y jerarquía de encabezados sin saltos.
- Todas las imágenes con `alt` descriptivo (o `alt=""` si son decorativas).
- Formularios con `label` asociado a cada campo.
- Declarar `lang="es"` en la etiqueta `html`.

### Separación de estructura, estilos y scripts
- HTML solo para estructura y contenido: sin atributos `style` ni bloques `<style>`.
- Todos los estilos en `css/styles.css`.
- Todo el JavaScript en `js/main.js`, cargado con `<script src="js/main.js" defer>`: sin manejadores en línea (`onclick`, etc.) ni bloques `<script>` con código.
- El sitio debe seguir siendo legible y navegable si JavaScript está desactivado.

### Sin dependencias externas
- Nada de frameworks, librerías, CDN, gestores de paquetes ni herramientas de compilación.
- Sin fuentes, íconos ni scripts cargados desde servicios externos: usar fuentes del sistema y SVG locales.
- Todos los recursos (imágenes, íconos) viven dentro del proyecto.
- **Única excepción: Supabase**, para el acceso de clientes (`clientes.html`). GitHub Pages no puede guardar datos, así que el login y la base viven en Supabase. Se le habla directo con `fetch`, sin su librería ni ningún CDN.
- En el repo (que es público) solo puede ir la dirección del proyecto y la clave **pública** (`sb_publishable_...`). Nunca la clave secreta (`secret` o `service_role`) ni la contraseña de la base.
- La seguridad del acceso se define en la base (`supabase/esquema.sql`, reglas por fila), nunca solo en el navegador.

### Contenido ficticio
- No incluir datos reales de contacto: ni teléfonos, correos, direcciones ni perfiles de redes sociales reales.
- Usar marcadores evidentes, por ejemplo `contacto@ejemplo.com`, dominios reservados como `example.com`, y teléfonos o direcciones claramente inventados.
- El formulario de contacto no envía datos a ningún servicio; solo se valida en el navegador.
- Los clientes y obras que se carguen en el acceso de clientes también son inventados.

## Versionado y rollback

El código vive en GitHub (`tatelo9511/norteestudio`). La rama `main` siempre tiene la versión publicada y estable.

- **Cambios nuevos:** cada mejora o corrección se hace en una rama aparte y llega a `main` mediante un pull request que Marcelo revisa y aprueba. Nunca se sube directo a `main`.
- **Versiones estables:** cuando `main` queda bien probado, se marca con un tag numerado (`v1.0`, `v1.1`, `v2.0`…). Cambios chicos suben el segundo número; cambios grandes, el primero.
- **Rollback:** si se detecta un fallo, se vuelve al último tag bueno. Se hace con un pull request que revierte los cambios desde ese tag (`git revert`), sin borrar historia, para que quede registro de qué se deshizo y por qué.
- **Rama `musgo` (versión alternativa):** guarda la misma web con la paleta pizarra y verde musgo. Es una línea aparte y permanente: **nunca se fusiona en `main`**, que sigue siendo la versión bronce. Las mejoras de musgo se hacen en ramas chicas que llegan a `musgo` por pull request. Para sumar a musgo algo nuevo de `main`, se abre un pull request de `main` hacia `musgo`; nunca al revés.
- Antes de crear un tag nuevo, revisar que el sitio funcione abriendo `index.html` en el navegador, en escritorio y en móvil.
