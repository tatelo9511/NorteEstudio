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

### Seguridad (OWASP Top 10)
Todo cambio se revisa contra la edición vigente del OWASP Top 10 (hoy la de 2025) antes de llegar a `main`. En la descripción del pull request se anota qué categorías toca el cambio y cómo se cuidaron, o "sin impacto de seguridad" si no toca ninguna.

- **A01 Control de acceso:** quién ve o cambia qué lo deciden las reglas por fila de `supabase/esquema.sql`. Toda tabla nueva lleva RLS activado y sus reglas en el mismo cambio. Nadie puede darse permisos de administrador desde el sitio.
- **A02 Configuración:** no abrir registros, permisos ni funciones de Supabase más de lo necesario. Si un cambio necesita tocar el panel de Supabase, se documenta en `supabase/GUIA.md`.
- **A03 Cadena de suministro:** se mantiene la regla de cero dependencias externas (salvo Supabase por `fetch`).
- **A04 Criptografía:** todo por HTTPS. Ninguna clave secreta, contraseña ni token en el repo ni en la historia de git.
- **A05 Inyección (XSS):** los datos que vienen de la base o de formularios se muestran con `textContent`, nunca con `innerHTML`, `insertAdjacentHTML`, `document.write` ni `eval`. En las direcciones de la API, los valores van con `encodeURIComponent`.
- **A06 Diseño inseguro:** las funciones nuevas que manejan datos de clientes se piensan primero desde "qué pasaría si alguien que no es cliente lo intenta".
- **A07 Autenticación:** las reglas de contraseña y sesión las impone Supabase, no solo el navegador.
- **A08 Integridad:** nada de scripts de otros sitios; los cambios llegan a `main` solo por pull request revisado.
- **A09 Registro y alertas:** si un cambio afecta el acceso de clientes, se indica en la guía qué revisar en los registros de Supabase.
- **A10 Errores:** los errores se muestran al usuario con mensajes simples, sin detalles técnicos, y el sitio no queda en un estado a medias.

## Versionado y rollback

El código vive en GitHub (`tatelo9511/norteestudio`). La rama `main` siempre tiene la versión publicada y estable.

- **Cambios nuevos:** cada mejora o corrección se hace en una rama aparte y llega a `main` mediante un pull request que Marcelo revisa y aprueba. Nunca se sube directo a `main`.
- **Versiones estables:** cuando `main` queda bien probado, se marca con un tag numerado (`v1.0`, `v1.1`, `v2.0`…). Cambios chicos suben el segundo número; cambios grandes, el primero.
- **Rollback:** si se detecta un fallo, se vuelve al último tag bueno. Se hace con un pull request que revierte los cambios desde ese tag (`git revert`), sin borrar historia, para que quede registro de qué se deshizo y por qué.
- Antes de crear un tag nuevo, revisar que el sitio funcione abriendo `index.html` en el navegador, en escritorio y en móvil.
