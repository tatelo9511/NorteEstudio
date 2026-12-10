# Norte Estudio: sitio web

## Objetivo

Sitio web estático para **Norte Estudio**, un estudio de arquitectura ficticio. El sitio presenta al estudio, muestra una galería de sus proyectos y ofrece una página de contacto. Es un proyecto de práctica: todo el contenido (nombres, textos, obras, datos de contacto) es inventado.

## Estructura

```
norte-estudio/
├── CLAUDE.md           Este archivo
├── index.html          Página única: encabezado, portada, servicios, proyectos y contacto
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

### Contenido ficticio
- No incluir datos reales de contacto: ni teléfonos, correos, direcciones ni perfiles de redes sociales reales.
- Usar marcadores evidentes, por ejemplo `contacto@ejemplo.com`, dominios reservados como `example.com`, y teléfonos o direcciones claramente inventados.
- El formulario de contacto no envía datos a ningún servicio; solo se valida en el navegador.
