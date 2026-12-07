/* Interacciones de la interfaz de Licitar Hoy (misma base que Chamba al Toque): desplegable, menú lateral,
   cabecera, cargador, pantalla de entrada, desplazamiento suave y efectos. Ver _interfaz.html */
(function () {
  /* ---------- Desplegable accesible (patrón combobox + listbox) ---------- */
  var n = 0, movil = matchMedia("(max-width:599px)");
  document.querySelectorAll("select[data-desplegable]").forEach(function (sel) {
    var id = "dsp" + (++n), activo = -1, visibles = [], etq = sel.dataset.etiqueta || "Departamento";
    var caja = document.createElement("div"); caja.className = "dsp";
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "dsp-btn"; btn.id = id + "b";
    btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = (sel.dataset.icono === "tipo" ? '<svg class="dsp-pin" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="2"/></svg>' : '<svg class="dsp-pin" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>') + '<span class="dsp-txt"></span><svg class="dsp-flecha" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var panel = document.createElement("div"); panel.className = "dsp-panel"; panel.hidden = true;
    var filtro = document.createElement("input"); filtro.type = "text"; filtro.className = "dsp-filtro";
    filtro.placeholder = sel.dataset.filtro || "Escribe un departamento…"; filtro.setAttribute("role", "combobox");
    filtro.setAttribute("aria-controls", id + "l"); filtro.setAttribute("aria-expanded", "true");
    filtro.setAttribute("aria-autocomplete", "list"); filtro.setAttribute("aria-label", "Filtrar: " + etq.toLowerCase()); filtro.autocomplete = "off";
    var lista = document.createElement("ul"); lista.className = "dsp-lista"; lista.id = id + "l"; lista.setAttribute("role", "listbox");
    lista.setAttribute("aria-label", etq);
    var vacio = document.createElement("p"); vacio.className = "dsp-vacio"; vacio.textContent = sel.dataset.vacio || "No hay un departamento con ese nombre."; vacio.hidden = true;
    var items = Array.prototype.map.call(sel.options, function (o, i) {
      var li = document.createElement("li"); li.id = id + "o" + i; li.setAttribute("role", "option"); li.dataset.i = i;
      li.innerHTML = '<span></span>' + (o.dataset.n ? '<small>' + Number(o.dataset.n).toLocaleString("en-US") + '</small>' : '');
      li.firstChild.textContent = o.text;
      lista.appendChild(li); return li;
    });
    panel.append(filtro, lista, vacio); caja.append(btn, panel);
    sel.classList.add("dsp-nativo"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    sel.after(caja);
    var lbl = document.querySelector('label[for="' + sel.id + '"]'); if (lbl) lbl.htmlFor = btn.id;
    btn.setAttribute("aria-label", etq + ": " + sel.options[sel.selectedIndex].text);

    function pintar() {
      var o = sel.options[sel.selectedIndex];
      btn.querySelector(".dsp-txt").textContent = o.text;
      btn.setAttribute("aria-label", etq + ": " + o.text);
      caja.classList.toggle("dsp-elegido", !!sel.value);
      items.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false"); });
    }
    function marcar(k) {
      if (activo >= 0 && visibles[activo]) visibles[activo].classList.remove("dsp-activo");
      activo = Math.max(0, Math.min(k, visibles.length - 1));
      var li = visibles[activo]; if (!li) { filtro.removeAttribute("aria-activedescendant"); return; }
      li.classList.add("dsp-activo"); filtro.setAttribute("aria-activedescendant", li.id);
      li.scrollIntoView({ block: "nearest" });
    }
    function filtrar() {
      var t = filtro.value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
      visibles = items.filter(function (li) {
        var ok = !t || li.textContent.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().indexOf(t) > -1;
        li.hidden = !ok; li.classList.remove("dsp-activo"); return ok;
      });
      vacio.hidden = visibles.length > 0; activo = -1;
      marcar(t ? 0 : Math.max(0, visibles.indexOf(items[sel.selectedIndex])));
    }
    function colocar() {
      if (movil.matches) { panel.style.cssText = ""; return; }
      var r = btn.getBoundingClientRect();
      panel.style.cssText = "position:absolute;top:" + (r.bottom + scrollY + 8) + "px;left:" + (r.left + scrollX) + "px;right:auto;width:" + Math.max(r.width, 280) + "px";
    }
    addEventListener("resize", function () { if (!panel.hidden) colocar(); });
    function abrir() {
      if (!panel.hidden) return;
      // el panel vive en <body> mientras está abierto: así no lo recorta el héroe ni lo tapan otras secciones
      document.body.appendChild(panel); colocar();
      if (movil.matches) document.documentElement.classList.add("dsp-modal");
      panel.hidden = false; caja.classList.add("dsp-abierto"); btn.setAttribute("aria-expanded", "true");
      filtro.value = ""; filtrar();
      // en táctil no se abre el teclado de golpe: el foco va a la lista, no al campo
      if (matchMedia("(hover:hover)").matches) filtro.focus(); else lista.tabIndex = -1, lista.focus({ preventScroll: true });
    }
    function cerrar(volver) {
      if (panel.hidden) return;
      panel.hidden = true; caja.classList.remove("dsp-abierto");
      document.documentElement.classList.remove("dsp-modal"); if (panel.parentNode !== caja) caja.appendChild(panel); btn.setAttribute("aria-expanded", "false");
      if (volver) btn.focus();
    }
    function elegir(li) {
      sel.selectedIndex = +li.dataset.i; pintar(); cerrar(true);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    btn.addEventListener("click", function () { panel.hidden ? abrir() : cerrar(true); });
    btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); abrir(); } });
    filtro.addEventListener("input", filtrar);
    function teclas(e) {
      if (e.key === "ArrowDown") { e.preventDefault(); marcar(activo + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); marcar(activo - 1); }
      else if (e.key === "Home" && e.target === lista) { e.preventDefault(); marcar(0); }
      else if (e.key === "End" && e.target === lista) { e.preventDefault(); marcar(visibles.length - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (visibles[activo]) elegir(visibles[activo]); }
      else if (e.key === "Escape") { e.preventDefault(); cerrar(true); }
      else if (e.key === "Tab") cerrar(false);
    }
    filtro.addEventListener("keydown", teclas); lista.addEventListener("keydown", teclas);
    lista.addEventListener("click", function (e) { var li = e.target.closest("li"); if (li) elegir(li); });
    lista.addEventListener("mousemove", function (e) { var li = e.target.closest("li"); if (li && visibles.indexOf(li) !== activo) marcar(visibles.indexOf(li)); });
    document.addEventListener("pointerdown", function (e) { if (!caja.contains(e.target) && !panel.contains(e.target)) cerrar(false); });
    sel.addEventListener("change", pintar);   // si otro script cambia el valor (p. ej. /buscar/ al leer la URL)
    sel.form && sel.form.addEventListener("reset", function () { setTimeout(pintar); });
    pintar(); setTimeout(pintar, 0);
  });

  /* ---------- Menú lateral (cajón) ---------- */
  var cajon = document.getElementById("cajon"), hamb = document.querySelector(".cab-hamburguesa"), antes = null;
  if (cajon && hamb) {
    var abrirM = function (buscar) {
      antes = document.activeElement; cajon.hidden = false;
      requestAnimationFrame(function () { cajon.classList.add("cajon-abierto"); });
      document.documentElement.classList.add("cajon-activo"); hamb.setAttribute("aria-expanded", "true");
      var f = buscar ? cajon.querySelector(".cajon-buscar input") : cajon.querySelector(".cab-icono");
      setTimeout(function () { f.focus(); }, buscar ? 260 : 0);
    };
    var cerrarM = function () {
      if (cajon.hidden) return;
      cajon.classList.remove("cajon-abierto"); document.documentElement.classList.remove("cajon-activo");
      hamb.setAttribute("aria-expanded", "false");
      setTimeout(function () { cajon.hidden = true; }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 280);
      if (antes && antes.focus) antes.focus();
    };
    document.querySelectorAll("[data-abrir-menu]").forEach(function (b) { b.addEventListener("click", function () { abrirM(b.dataset.abrirMenu === "buscar"); }); });
    cajon.querySelectorAll("[data-cerrar-menu]").forEach(function (b) { b.addEventListener("click", cerrarM); });
    cajon.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); cerrarM(); return; }
      if (e.key !== "Tab") return;   // el foco no sale del menú mientras está abierto
      var f = Array.prototype.filter.call(cajon.querySelectorAll("a[href],button,input,summary"), function (x) { return x.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    matchMedia("(min-width:1080px)").addEventListener("change", function (m) { if (m.matches) cerrarM(); });
    addEventListener("pageshow", function () { cajon.classList.remove("cajon-abierto"); cajon.hidden = true; document.documentElement.classList.remove("cajon-activo"); });
  }

  /* ---------- Cabecera: sombra al bajar, barra de avance y (celular y tablet) se oculta al bajar ---------- */
  var cab = document.querySelector(".cab"), ultimo = scrollY, chico = matchMedia("(max-width:1079px)"), pendiente = 0;
  function cabecera() {
    pendiente = 0;
    var y = scrollY, alto = document.documentElement.scrollHeight - innerHeight;
    cab.style.setProperty("--avance", alto > 0 ? Math.min(1, y / alto).toFixed(4) : 0);
    cab.classList.toggle("cab-flotando", y > 10);
    if (!chico.matches || document.documentElement.classList.contains("cajon-activo")) { cab.classList.remove("cab-oculta"); ultimo = y; return; }
    if (Math.abs(y - ultimo) < 8) return;
    cab.classList.toggle("cab-oculta", y > ultimo && y > 160);
    ultimo = y;
  }
  if (cab) {
    addEventListener("scroll", function () { if (!pendiente) pendiente = requestAnimationFrame(cabecera); }, { passive: true });
    addEventListener("resize", function () { if (!pendiente) pendiente = requestAnimationFrame(cabecera); });
    cabecera();
  }

  /* ---------- Cargador al navegar ---------- */
  var html = document.documentElement, t1, t2;
  function cargando() {
    html.classList.add("navegando");
    clearTimeout(t1); clearTimeout(t2);
    t1 = setTimeout(function () { html.classList.add("navegando-lento"); }, 350);
    t2 = setTimeout(listo, 12000);   // red muy lenta o navegación cancelada: no dejar el velo puesto
  }
  function listo() { clearTimeout(t1); clearTimeout(t2); html.classList.remove("navegando", "navegando-lento"); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self" || a.hasAttribute("download")) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    cargando();
  });
  document.addEventListener("submit", function (e) { setTimeout(function () { if (!e.defaultPrevented) cargando(); }, 0); });
  addEventListener("pageshow", listo);   // al volver con "atrás" (caché del navegador)
  addEventListener("pagehide", function () { setTimeout(listo, 50); });
})();

/* Índice de las guías: marca la sección que se está leyendo */
(function () {
  var enlaces = document.querySelectorAll(".g-indice a, .g-indice-movil a");
  if (!enlaces.length || !("IntersectionObserver" in window)) return;
  var secciones = Array.prototype.map.call(document.querySelectorAll(".g-indice a"), function (a) {
    return document.getElementById(a.getAttribute("href").slice(1));
  }).filter(Boolean);
  var obs = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      enlaces.forEach(function (a) { a.classList.toggle("g-activo", a.getAttribute("href") === "#" + e.target.id); });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  secciones.forEach(function (s) { obs.observe(s); });
  document.querySelectorAll(".g-indice-movil a").forEach(function (a) {
    a.addEventListener("click", function () { a.closest("details").open = false; });
  });
})();

// Desplazamiento suave y progresivo con la rueda del mouse (v18, más marcado en v24): la página
// acelera y frena con inercia en vez de saltar. Solo en computadora (en celular el desplazamiento
// nativo ya es suave). Respeta "reducir movimiento" y no toca listas con su propio scroll
// (desplegable, menú lateral). Teclado, barra de desplazamiento y enlaces siguen siendo nativos.
(function () {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var html = document.documentElement, reducir = matchMedia("(prefers-reduced-motion:reduce)");
  var meta = scrollY, actual = scrollY, anim = 0, antes = 0;
  var SUAVIDAD = 0.085;   // fracción del camino por cuadro a 60 fps: más bajo = más largo y suave
  function tieneScrollPropio(el, dy) {
    for (; el && el.nodeType === 1 && el !== document.body && el !== html; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) &&
          (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
    }
    return false;
  }
  function parar() { if (anim) cancelAnimationFrame(anim); anim = 0; actual = meta = scrollY; }
  function paso(t) {
    // igual de suave a 60, 120 o 144 Hz
    var dt = antes ? Math.min(64, t - antes) : 16.7; antes = t;
    actual += (meta - actual) * (1 - Math.pow(1 - SUAVIDAD, dt / 16.7));
    if (Math.abs(meta - actual) < 0.5) { actual = meta; anim = 0; }
    scrollTo({ top: actual, behavior: "instant" });
    if (anim) anim = requestAnimationFrame(paso);
  }
  addEventListener("wheel", function (e) {
    if (reducir.matches || e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (html.classList.contains("cajon-activo") || html.classList.contains("dsp-modal") ||
        (e.target.closest && e.target.closest(".dsp-panel,.cajon")) || tieneScrollPropio(e.target, e.deltaY)) return;
    var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    e.preventDefault();
    if (!anim) { actual = meta = scrollY; antes = 0; }
    meta = Math.max(0, Math.min(html.scrollHeight - innerHeight, meta + dy));
    if (!anim) anim = requestAnimationFrame(paso);
  }, { passive: false });
  // Si la persona usa el teclado, la barra o un enlace, manda ella: se corta la inercia
  addEventListener("keydown", function (e) { if (/^(Arrow|Page|Home|End| $)/.test(e.key)) parar(); });
  addEventListener("pointerdown", parar);
  addEventListener("hashchange", parar);
  addEventListener("scroll", function () { if (!anim) actual = meta = scrollY; }, { passive: true });
})();

// v24: pantalla de entrada (ver base.html) y desplazamiento suave de anclas solo después de cargar,
// para que al recargar la página vuelva exactamente donde estaba, sin moverse sola.
(function () {
  var html = document.documentElement;
  function quitarIntro() {
    if (!html.classList.contains("intro")) return;
    html.classList.add("intro-fuera");
    setTimeout(function () { html.classList.remove("intro", "intro-fuera"); }, 700);
  }
  if (html.classList.contains("intro")) {
    // se ve al menos ~0,9 s (lo que tarda la barra) y nunca más de 3 s
    var salir = function () { setTimeout(quitarIntro, Math.max(0, 950 - performance.now())); };
    if (document.readyState === "complete") salir(); else addEventListener("load", salir);
    setTimeout(quitarIntro, 3000);
  }
  addEventListener("pageshow", function (e) { if (e.persisted) html.classList.remove("intro", "intro-fuera"); });
  function suave() { setTimeout(function () { html.classList.add("suave"); }, 150); }
  if (document.readyState === "complete") suave(); else addEventListener("load", suave);
})();

// v22: efectos de la interfaz. Todo es decorativo: si algo falla, la página funciona igual.
(function () {
  var reducir = matchMedia("(prefers-reduced-motion:reduce)").matches;
  // Luz que sigue al mouse en tarjetas
  if (matchMedia("(hover:hover)").matches) {
    document.addEventListener("pointermove", function (e) {
      var t = e.target.closest && e.target.closest(".tarjeta,.guias a,.ex-card,.g-rel a,.deps a,.cifras li");
      if (!t) return;
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", e.clientX - r.left + "px");
      t.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }
  if (reducir || !("IntersectionObserver" in window)) return;
  // Aparecer al bajar, con un pequeño escalonado entre tarjetas vecinas
  var sel = ".bloque>.sec-cab,.rejilla>.tarjeta,.ex-card,.guias>li,.deps>li,.entidades>li,.ventajas>li,.toca-promo,.pz-cta,.l-cierran,.o-seccion,.bloque-acerca";
  var obs = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("visto");
      obs.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(sel).forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.9) return; // lo que ya se ve al cargar no se anima
    var i = Array.prototype.indexOf.call(el.parentNode.children, el) % 6;
    el.style.setProperty("--retraso", i * 0.06 + "s");
    el.classList.add("revelar");
    obs.observe(el);
  });
  // Cifras de "Hoy en el Estado" que cuentan hasta su valor
  document.querySelectorAll(".cifras b").forEach(function (b) {
    var txt = b.textContent.trim(), fin = parseInt(txt.replace(/,/g, ""), 10);
    if (!(fin > 0) || !/^[\d,]+$/.test(txt)) return;
    var t0 = null, dur = 900;
    function paso(t) {
      t0 = t0 || t;
      var k = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      b.textContent = v.toLocaleString("en-US");
      if (k < 1) requestAnimationFrame(paso); else b.textContent = txt;
    }
    requestAnimationFrame(paso);
  });
})();

/* Ver como lista o tarjetas. La preferencia se guarda y se aplica en <head> (atributo data-v en <html>)
   antes de pintar, así la página no salta al recargar. */
(function () {
  var d = document.documentElement, grupos = document.querySelectorAll("[data-vista-para]");
  if (!grupos.length) return;
  function actual(r) {
    var v = d.getAttribute("data-v");
    return v === "lista" || v === "tarjetas" ? v : (r && r.getAttribute("data-vista")) || "tarjetas";
  }
  function pintar() {
    grupos.forEach(function (g) {
      var m = actual(document.getElementById(g.getAttribute("data-vista-para")));
      g.querySelectorAll("button[data-v]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === m ? "true" : "false"); });
    });
  }
  grupos.forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-v]");
      if (!b) return;
      d.setAttribute("data-v", b.getAttribute("data-v"));
      try { localStorage.setItem("lh-vista", b.getAttribute("data-v")); } catch (x) {}
      pintar();
    });
  });
  pintar();
})();
