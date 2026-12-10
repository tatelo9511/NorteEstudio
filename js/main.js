/* Norte Estudio · scripts
   - Menú desplegable en móvil
   - Resaltado de la sección activa en el menú
   - Validación del formulario de contacto (no envía datos a ningún servicio)
*/
(function () {
  "use strict";

  // Indica a los estilos que JavaScript está disponible.
  document.documentElement.classList.add("js");

  // ---------- Menú móvil ----------
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  var toggleLabel = toggle ? toggle.querySelector(".visually-hidden") : null;

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    if (toggleLabel) toggleLabel.textContent = open ? "Cerrar menú" : "Abrir menú";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Cierra el menú al elegir un enlace.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    // Cierra el menú con la tecla Escape.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // ---------- Sección activa en el menú ----------
  var links = document.querySelectorAll(".nav-list a[href^='#']");

  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (link) {
      byId[link.getAttribute("href").slice(1)] = link;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.removeAttribute("aria-current"); });
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  // ---------- Formulario de contacto ----------
  var form = document.querySelector(".contact-form");

  if (form) {
    var status = form.querySelector(".form-status");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var rules = {
      nombre: function (value) {
        return value.length >= 2 ? "" : "Escribe tu nombre.";
      },
      correo: function (value) {
        if (!value) return "Escribe tu correo electrónico.";
        return emailPattern.test(value) ? "" : "Revisa el formato del correo.";
      },
      mensaje: function (value) {
        return value.length >= 10 ? "" : "El mensaje debe tener al menos 10 caracteres.";
      }
    };

    function validateField(field) {
      var check = rules[field.name];
      if (!check) return true;
      var message = check(field.value.trim());
      var errorEl = document.getElementById(field.id + "-error");
      if (errorEl) errorEl.textContent = message;
      if (message) {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", field.id + "-error");
      } else {
        field.removeAttribute("aria-invalid");
      }
      return !message;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";

      var fields = form.querySelectorAll("input, textarea");
      var firstInvalid = null;

      fields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Sitio ficticio: no se envía nada, solo se confirma en pantalla.
      form.reset();
      status.textContent = "Gracias. Tu mensaje se ha validado correctamente (demostración: no se ha enviado).";
    });

    // Revalida al corregir un campo que tenía error.
    form.addEventListener("input", function (event) {
      if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
    });
  }

  // ---------- Año del pie ----------
  var year = document.getElementById("anio");
  if (year) year.textContent = String(new Date().getFullYear());
})();
