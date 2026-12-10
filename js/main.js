/* Norte Estudio · scripts
   - Menú desplegable en móvil
   - Resaltado de la sección activa en el menú
   - Validación del formulario de contacto (no envía datos a ningún servicio)
   - Acceso para clientes y panel del estudio (clientes.html), conectado a Supabase
*/

// ---------- Conexión con Supabase ----------
// Dirección del proyecto y clave PÚBLICA ("publishable key"). Esta clave está
// pensada para ir en el navegador: lo que cada persona puede ver o cambiar lo
// deciden las reglas de la base (ver supabase/esquema.sql).
// NUNCA pegar acá la clave secreta ("secret" o "service_role").
var NORTE_SUPABASE = {
  url: "",   // por ejemplo: "https://abcdefghijk.supabase.co"
  clave: ""  // por ejemplo: "sb_publishable_..."
};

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

  // ---------- Acceso para clientes (clientes.html) ----------
  // Habla directo con la API de Supabase con fetch, sin librerías.
  // Toda la seguridad real está en la base: cada cliente solo puede leer
  // sus obras y solo el administrador puede cargar o cambiar datos.
  if (document.getElementById("panel-ingreso")) iniciarAcceso();

  function iniciarAcceso() {
    var ETAPAS = ["Anteproyecto", "Proyecto", "Permisos", "Obra", "Terminaciones", "Entregada"];
    var CLAVE_SESION = "norte-estudio-sesion";
    var correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function $(id) { return document.getElementById(id); }

    var estado = $("acceso-estado");
    var paneles = {
      ingreso: $("panel-ingreso"),
      cliente: $("panel-cliente"),
      admin: $("panel-admin")
    };

    if (!NORTE_SUPABASE.url || !NORTE_SUPABASE.clave) {
      $("acceso-sin-config").hidden = false;
      return;
    }

    var base = NORTE_SUPABASE.url.replace(/\/+$/, "");
    var perfil = null;
    var obrasAdmin = [];
    var clientes = [];

    function avisar(texto) { estado.textContent = texto || ""; }

    function mostrar(nombre) {
      Object.keys(paneles).forEach(function (clave) {
        paneles[clave].hidden = clave !== nombre;
      });
      $("sesion").hidden = nombre === "ingreso";
    }

    // --- Sesión guardada en este navegador ---
    function leerSesion() {
      try { return JSON.parse(localStorage.getItem(CLAVE_SESION)); } catch (e) { return null; }
    }

    function guardarSesion(datos) {
      var sesion = {
        access_token: datos.access_token,
        refresh_token: datos.refresh_token,
        expires_at: datos.expires_at || Math.floor(Date.now() / 1000) + (datos.expires_in || 3600),
        user_id: datos.user && datos.user.id
      };
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
      return sesion;
    }

    function borrarSesion() { localStorage.removeItem(CLAVE_SESION); }

    // --- Pedidos a Supabase ---
    function mensajeDeError(datos, codigo) {
      var cod = datos && (datos.error_code || datos.code || datos.error);
      if (cod === "invalid_credentials" || cod === "invalid_grant") return "Correo o contraseña incorrectos.";
      if (cod === "user_already_exists" || cod === "email_exists") return "Ya existe una cuenta con ese correo.";
      if (cod === "weak_password") return "La contraseña es muy débil: usá al menos 8 caracteres.";
      if (cod === "email_not_confirmed") return "Esa cuenta todavía no confirmó su correo.";
      if (cod === "over_request_rate_limit" || cod === "over_email_send_rate_limit" || codigo === 429) {
        return "Demasiados intentos seguidos. Esperá un momento y probá de nuevo.";
      }
      if (codigo === 401 || codigo === 403) return "No tenés permiso para hacer eso.";
      return "Algo salió mal (" + codigo + "). Probá de nuevo en un rato.";
    }

    function pedir(ruta, opciones) {
      opciones = opciones || {};
      var cabeceras = { apikey: NORTE_SUPABASE.clave, "Content-Type": "application/json" };
      if (opciones.token) cabeceras.Authorization = "Bearer " + opciones.token;
      if (opciones.prefer) cabeceras.Prefer = opciones.prefer;

      return fetch(base + ruta, {
        method: opciones.metodo || "GET",
        headers: cabeceras,
        body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined
      }).catch(function () {
        throw new Error("No hay conexión con el servidor. Revisá tu internet.");
      }).then(function (respuesta) {
        return respuesta.text().then(function (texto) {
          var datos = null;
          try { datos = texto ? JSON.parse(texto) : null; } catch (e) { datos = null; }
          if (!respuesta.ok) {
            var error = new Error(mensajeDeError(datos, respuesta.status));
            error.codigo = respuesta.status;
            throw error;
          }
          return datos;
        });
      });
    }

    // Devuelve un token vigente, renovándolo si venció.
    function tokenVigente() {
      var sesion = leerSesion();
      if (!sesion) return Promise.reject(new Error("La sesión terminó. Volvé a ingresar."));
      if (sesion.expires_at - 60 > Date.now() / 1000) return Promise.resolve(sesion.access_token);

      return pedir("/auth/v1/token?grant_type=refresh_token", {
        metodo: "POST",
        cuerpo: { refresh_token: sesion.refresh_token }
      }).then(function (datos) {
        return guardarSesion(datos).access_token;
      }, function () {
        borrarSesion();
        throw new Error("La sesión terminó. Volvé a ingresar.");
      });
    }

    function baseDatos(ruta, opciones) {
      opciones = opciones || {};
      return tokenVigente().then(function (token) {
        opciones.token = token;
        return pedir("/rest/v1/" + ruta, opciones);
      });
    }

    function fallo(error) {
      avisar(error.message);
      if (!leerSesion()) mostrar("ingreso");
    }

    function ocupado(form, si) {
      form.querySelectorAll("button, input, select, textarea").forEach(function (el) { el.disabled = si; });
    }

    // --- Formato ---
    function fecha(valor) {
      if (!valor) return "Sin fecha";
      var p = String(valor).slice(0, 10).split("-");
      return p[2] + "/" + p[1] + "/" + p[0];
    }

    function crear(etiqueta, clase, texto) {
      var el = document.createElement(etiqueta);
      if (clase) el.className = clase;
      if (texto !== undefined) el.textContent = texto;
      return el;
    }

    function dato(lista, termino, valor) {
      lista.appendChild(crear("dt", "", termino));
      lista.appendChild(crear("dd", "", valor));
    }

    // Tarjeta de una obra. nivel: "h3" o "h4" según la sección.
    function tarjetaObra(obra, nivel, cliente) {
      var li = crear("li");
      var art = crear("article", "obra");
      var cab = crear("header", "obra-cabecera");
      cab.appendChild(crear(nivel, "", obra.nombre));
      cab.appendChild(crear("p", "obra-etapa", obra.etapa));
      art.appendChild(cab);

      var pasos = crear("ol", "etapas");
      pasos.setAttribute("aria-label", "Etapas de la obra");
      var actual = ETAPAS.indexOf(obra.etapa);
      ETAPAS.forEach(function (etapa, i) {
        var paso = crear("li", i < actual ? "is-hecha" : (i === actual ? "is-actual" : ""), etapa);
        if (i === actual) paso.setAttribute("aria-current", "step");
        pasos.appendChild(paso);
      });
      art.appendChild(pasos);

      var datos = crear("dl", "obra-datos");
      if (cliente) dato(datos, "Cliente", cliente);
      dato(datos, "Próxima entrega", fecha(obra.proxima_entrega));
      dato(datos, "Última actualización", fecha(obra.actualizado));
      art.appendChild(datos);

      if (obra.notas) art.appendChild(crear("p", "obra-notas", obra.notas));

      li.appendChild(art);
      return { li: li, art: art };
    }

    // --- Usuario ---
    function cargarUsuario() {
      var sesion = leerSesion();
      avisar("Cargando…");
      return baseDatos("perfiles?select=id,nombre,correo,es_admin&id=eq." + encodeURIComponent(sesion.user_id))
        .then(function (filas) {
          perfil = filas && filas[0];
          if (!perfil) throw new Error("No encontramos tu perfil. Escribile al estudio.");
          $("sesion-nombre").textContent = perfil.nombre || perfil.correo;
          avisar("");
          return perfil.es_admin ? cargarAdmin() : cargarCliente();
        })
        .catch(fallo);
    }

    function cargarCliente() {
      mostrar("cliente");
      return baseDatos("obras?select=nombre,etapa,notas,proxima_entrega,actualizado&order=actualizado.desc")
        .then(function (obras) {
          var lista = $("lista-obras-cliente");
          lista.textContent = "";
          $("titulo-cliente").textContent = obras.length > 1 ? "Tus obras" : "Tu obra";
          $("cliente-vacio").hidden = obras.length > 0;
          obras.forEach(function (obra) { lista.appendChild(tarjetaObra(obra, "h3").li); });
        });
    }

    function cargarAdmin() {
      mostrar("admin");
      return Promise.all([
        baseDatos("perfiles?select=id,nombre,correo&es_admin=is.false&order=nombre"),
        baseDatos("obras?select=id,cliente_id,nombre,etapa,notas,proxima_entrega,actualizado&order=actualizado.desc")
      ]).then(function (res) {
        clientes = res[0];
        obrasAdmin = res[1];
        llenarClientes();
        dibujarObrasAdmin();
      });
    }

    function nombreCliente(id) {
      for (var i = 0; i < clientes.length; i++) {
        if (clientes[i].id === id) return clientes[i].nombre + " (" + clientes[i].correo + ")";
      }
      return "Cliente desconocido";
    }

    function llenarClientes() {
      var select = $("obra-cliente");
      var elegido = select.value;
      select.textContent = "";
      var vacio = crear("option", "", clientes.length ? "Elegí un cliente" : "Primero creá un cliente");
      vacio.value = "";
      select.appendChild(vacio);
      clientes.forEach(function (c) {
        var op = crear("option", "", c.nombre + " (" + c.correo + ")");
        op.value = c.id;
        select.appendChild(op);
      });
      select.value = elegido;
    }

    function dibujarObrasAdmin() {
      var lista = $("lista-obras-admin");
      lista.textContent = "";
      $("admin-vacio").hidden = obrasAdmin.length > 0;
      obrasAdmin.forEach(function (obra) {
        var t = tarjetaObra(obra, "h4", nombreCliente(obra.cliente_id));
        var acciones = crear("div", "obra-acciones");
        var editar = crear("button", "button button-outline", "Editar");
        editar.type = "button";
        editar.addEventListener("click", function () { editarObra(obra); });
        var borrar = crear("button", "button button-outline button-peligro", "Borrar");
        borrar.type = "button";
        borrar.addEventListener("click", function () { borrarObra(obra); });
        acciones.appendChild(editar);
        acciones.appendChild(borrar);
        t.art.appendChild(acciones);
        lista.appendChild(t.li);
      });
    }

    // --- Ingreso y salida ---
    $("form-ingreso").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var correo = $("ingreso-correo").value.trim();
      var clave = $("ingreso-clave").value;
      var error = $("ingreso-error");
      error.textContent = "";

      if (!correoValido.test(correo) || !clave) {
        error.textContent = "Completá tu correo y tu contraseña.";
        return;
      }

      ocupado(form, true);
      pedir("/auth/v1/token?grant_type=password", {
        metodo: "POST",
        cuerpo: { email: correo, password: clave }
      }).then(function (datos) {
        guardarSesion(datos);
        form.reset();
        return cargarUsuario();
      }).catch(function (e) {
        error.textContent = e.message;
      }).then(function () { ocupado(form, false); });
    });

    $("boton-salir").addEventListener("click", function () {
      var sesion = leerSesion();
      if (sesion) {
        pedir("/auth/v1/logout", { metodo: "POST", token: sesion.access_token }).catch(function () {});
      }
      borrarSesion();
      perfil = null;
      $("lista-obras-cliente").textContent = "";
      $("lista-obras-admin").textContent = "";
      avisar("Cerraste la sesión.");
      mostrar("ingreso");
      $("ingreso-correo").focus();
    });

    // --- Administrador: nuevo cliente ---
    $("form-cliente").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var nombre = $("cliente-nombre").value.trim();
      var correo = $("cliente-correo").value.trim();
      var clave = $("cliente-clave").value;
      var error = $("cliente-error");
      error.textContent = "";

      if (nombre.length < 2) { error.textContent = "Escribí el nombre del cliente."; return; }
      if (!correoValido.test(correo)) { error.textContent = "Revisá el formato del correo."; return; }
      if (clave.length < 8) { error.textContent = "La contraseña debe tener al menos 8 caracteres."; return; }

      // Se registra la cuenta nueva sin tocar la sesión del administrador:
      // la respuesta trae datos de ingreso del cliente, pero no se guardan.
      ocupado(form, true);
      pedir("/auth/v1/signup", {
        metodo: "POST",
        cuerpo: { email: correo, password: clave, data: { nombre: nombre } }
      }).then(function (datos) {
        var usuario = (datos && datos.user) || datos || {};
        form.reset();
        if (!usuario.email_confirmed_at && !usuario.confirmed_at) {
          avisar("Cliente creado, pero Supabase pide confirmar el correo antes de que pueda entrar. Revisá la guía de configuración.");
        } else {
          avisar("Cliente " + nombre + " creado. Ya puede ingresar con su correo y la contraseña inicial.");
        }
        return cargarAdmin();
      }).catch(function (e) {
        error.textContent = e.message;
      }).then(function () { ocupado(form, false); });
    });

    // --- Administrador: obras ---
    function limpiarObra() {
      $("form-obra").reset();
      $("obra-id").value = "";
      $("titulo-form-obra").textContent = "Cargar obra";
      $("obra-guardar").textContent = "Guardar obra";
      $("obra-cancelar").hidden = true;
      $("obra-error").textContent = "";
    }

    function editarObra(obra) {
      $("obra-id").value = obra.id;
      $("obra-cliente").value = obra.cliente_id;
      $("obra-nombre").value = obra.nombre;
      $("obra-etapa").value = obra.etapa;
      $("obra-entrega").value = obra.proxima_entrega || "";
      $("obra-notas").value = obra.notas || "";
      $("titulo-form-obra").textContent = "Editar obra";
      $("obra-guardar").textContent = "Guardar cambios";
      $("obra-cancelar").hidden = false;
      $("obra-nombre").focus();
    }

    function borrarObra(obra) {
      if (!window.confirm("¿Borrar la obra “" + obra.nombre + "”? No se puede deshacer.")) return;
      baseDatos("obras?id=eq." + encodeURIComponent(obra.id), { metodo: "DELETE", prefer: "return=minimal" })
        .then(function () {
          if ($("obra-id").value === String(obra.id)) limpiarObra();
          avisar("Obra borrada.");
          return cargarAdmin();
        })
        .catch(fallo);
    }

    $("obra-cancelar").addEventListener("click", limpiarObra);

    $("form-obra").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var id = $("obra-id").value;
      var error = $("obra-error");
      var obra = {
        cliente_id: $("obra-cliente").value,
        nombre: $("obra-nombre").value.trim(),
        etapa: $("obra-etapa").value,
        proxima_entrega: $("obra-entrega").value || null,
        notas: $("obra-notas").value.trim(),
        actualizado: new Date().toISOString()
      };
      error.textContent = "";

      if (!obra.cliente_id) { error.textContent = "Elegí a qué cliente pertenece la obra."; return; }
      if (obra.nombre.length < 2) { error.textContent = "Escribí el nombre de la obra."; return; }

      var pedido = id
        ? baseDatos("obras?id=eq." + encodeURIComponent(id), { metodo: "PATCH", cuerpo: obra, prefer: "return=minimal" })
        : baseDatos("obras", { metodo: "POST", cuerpo: obra, prefer: "return=minimal" });

      ocupado(form, true);
      pedido.then(function () {
        ocupado(form, false);
        limpiarObra();
        avisar(id ? "Cambios guardados." : "Obra cargada.");
        return cargarAdmin();
      }).catch(function (e) {
        ocupado(form, false);
        if ($("obra-id").value) $("obra-cancelar").hidden = false;
        fallo(e);
      });
    });

    // --- Arranque ---
    if (leerSesion()) {
      cargarUsuario();
    } else {
      mostrar("ingreso");
    }
  }

  // ---------- Año del pie ----------
  var year = document.getElementById("anio");
  if (year) year.textContent = String(new Date().getFullYear());
})();
