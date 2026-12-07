"""Da forma de "guía moderna" (igual que en Chamba al Toque) a las páginas de site/templates/info/ sin tocar su texto.

Las plantillas siguen siendo HTML simple (h1, párrafos, h2, listas): fáciles de editar.
Al generar el sitio, esta función agrega alrededor del mismo contenido:
  · encabezado con etiqueta, resumen, tiempo de lectura, fecha y número de pasos;
  · índice ("En esta guía") fijo a la derecha en computadora y plegable en celular;
  · cada h2 en su propia sección con ancla; los "1. …" como pasos numerados;
  · recuadros de alerta (estafas, cobros) y de lista de control ("pregúntate");
  · listas con "<strong>Título:</strong> texto" como tarjetas;
  · al final, guías relacionadas y un buscador.
El texto, los títulos y los enlaces no cambian (el número del paso sigue en el h2 para Google).
"""
from __future__ import annotations

import html as H
import re
import unicodedata

ICONO = {
    "guia": '<path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    "reloj": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "fecha": '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    "pasos": '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    "alerta": '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
    "check": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "lista": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 9 2 2 4-4M8 16h8"/>',
    "lupa": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>',
}
ALERTA = re.compile(r"cuidado|estafa|cobrar|cobros|pagarle|nadie te puede|errores comunes", re.I)
# "1. Título" o "Paso 1: título" se vuelven pasos numerados (el texto completo sigue en el h2 para Google)
PASO = re.compile(r"(?:Paso\s+)?(\d+)[.:]\s*(.*)", re.S | re.I)
CONTROL = re.compile(r"pregúntate|antes de postular|antes de enviar|revisa antes|en resumen|lo que te pedirán|lo que necesitas", re.I)


def svg(nombre: str, tam: int = 18) -> str:
    return (f'<svg viewBox="0 0 24 24" width="{tam}" height="{tam}" fill="none" stroke="currentColor" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
            f'focusable="false">{ICONO[nombre]}</svg>')


def ancla(texto: str) -> str:
    t = unicodedata.normalize("NFD", texto.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:60] or "seccion"


def texto_plano(fragmento: str) -> str:
    return H.unescape(re.sub(r"<[^>]+>", " ", fragmento))


def figura_foto(foto: str | None, url) -> str:
    """Foto propia del dueño del sitio dentro de la guía (espacio "<slug>" en img/fotos/)."""
    if not foto:
        return ""
    if foto.startswith("#espacio:"):
        return (f'<div class="espacio-foto g-foto"><b>{foto[9:]}</b><span>Foto dentro de la guía · 1200×675</span></div>')
    return f'<figure class="g-foto"><img src="{url(foto)}" alt="" width="1200" height="675" loading="lazy" decoding="async"></figure>'


def enriquecer(pagina: str, *, es_guia: bool, fecha_txt: str, relacionadas: list[dict], url, imagen: str | None = None,
               ceja: str | None = None, nombre_indice: str | None = None, foto: str | None = None,
               lateral: str = "") -> str:
    m = re.search(r'<article class="texto">(.*?)</article>', pagina, re.S)
    if not m:
        return pagina
    cuerpo = m.group(1)
    h1 = re.search(r"<h1>.*?</h1>", cuerpo, re.S)
    if not h1:
        return pagina
    resto = cuerpo[h1.end():]
    intro = ""
    mi = re.match(r"\s*(<p>.*?</p>)", resto, re.S)
    if mi:
        intro, resto = mi.group(1), resto[mi.end():]

    trozos = re.split(r"(<h2(?:\s+id=\"[^\"]*\")?>.*?</h2>)", resto, flags=re.S)
    previo, secciones, usados = trozos[0], [], set()
    for i in range(1, len(trozos), 2):
        propio = re.match(r'<h2\s+id="([^"]*)"', trozos[i])  # un id ya escrito en la plantilla se respeta
        titulo = re.sub(r"</?h2[^>]*>", "", trozos[i]).strip()
        secciones.append([titulo, trozos[i + 1], propio.group(1) if propio else None])

    palabras = len(texto_plano(cuerpo).split())
    minutos = max(1, round(palabras / 200))
    pasos = sum(1 for t, _, _ in secciones if PASO.match(texto_plano(t)))

    indice, html_secc = [], []
    for titulo, contenido, propio in secciones:
        plano = texto_plano(titulo).strip()
        idx = base = propio or ancla(plano)
        n = 2
        while idx in usados:
            idx, n = f"{base}-{n}", n + 1
        usados.add(idx)
        num = PASO.match(titulo)
        clases, marca = ["g-sec"], ""
        if num:
            clases.append("g-paso")
            marca = f'<span class="g-num" aria-hidden="true">{num.group(1)}</span>'
            resto = num.group(2)[:1].upper() + num.group(2)[1:]  # "Paso 2: la inscripción" -> "La inscripción"
            h2 = f'<h2>{marca}<span class="oculto">{num.group(0)[:num.start(2)]}</span>{resto}</h2>'
            corto = resto
        else:
            if ALERTA.search(plano):
                clases.append("g-alerta")
                marca = f'<span class="g-ico" aria-hidden="true">{svg("alerta", 20)}</span>'
            elif CONTROL.search(plano):
                clases.append("g-control")
                marca = f'<span class="g-ico" aria-hidden="true">{svg("lista", 20)}</span>'
            h2 = f"<h2>{marca}{titulo}</h2>"
            corto = titulo
        # listas "<li><strong>Algo:</strong> texto" → tarjetas
        contenido = re.sub(r"<ul>(\s*<li><strong>)", r'<ul class="g-items">\1', contenido)
        if "g-control" in clases:
            contenido = contenido.replace("<ul>", '<ul class="g-checks">', 1)
        h2 = h2.replace("<h2>", '<h2 id="' + idx + '-t">', 1)
        html_secc.append(f'<section class="{" ".join(clases)}" id="{idx}" aria-labelledby="{idx}-t">'
                         f'{h2}{contenido.strip()}</section>')
        indice.append(f'<li><a href="#{idx}">{"<b>" + num.group(1) + "</b>" if num else ""}'
                      f'<span>{texto_plano(corto).strip()}</span></a></li>')

    meta = [f'<li>{svg("reloj", 16)}{minutos} min de lectura</li>']
    if fecha_txt:
        meta.append(f'<li>{svg("fecha", 16)}Actualizada el {fecha_txt}</li>')
    if pasos:
        meta.append(f'<li>{svg("pasos", 16)}{pasos} {"pasos" if pasos > 1 else "paso"}</li>')
    ceja = (f'{svg("guia", 16)}{ceja or "Guía para proveedores"}' if es_guia or ceja else f'{svg("info", 16)}Información')
    lista_indice = "".join(indice)
    nombre_indice = nombre_indice or ("En esta guía" if es_guia else "En esta página")
    tiene_indice = len(indice) >= 3

    rel = ""
    if es_guia and relacionadas:
        tarjetas = "".join(
            f'<li><a href="{url(g["path"])}">'
            + (f'<span class="g-rel-img"><img src="{url(g["img"])}" alt="" width="480" height="300" loading="lazy" decoding="async"></span>'
               if g.get("img") else f'<span class="g-rel-ico">{svg("guia", 20)}</span>')
            + f'<b>{H.escape(g["h1"])}</b><span>{H.escape(g["desc"])}</span></a></li>' for g in relacionadas)
        rel = (f'<section class="g-rel" aria-labelledby="g-rel-t"><h2 id="g-rel-t">Sigue aprendiendo</h2>'
               f'<ul>{tarjetas}</ul></section>'
               f'<section class="g-buscar" aria-label="Buscar licitaciones"><div><p class="g-buscar-tit">¿Listo para participar?</p>'
               f'<p>Busca licitaciones vigentes por lo que vendes, la entidad o el lugar.</p></div>'
               f'<form action="{url("/buscar/")}" method="get" role="search"><input name="q" type="search" '
               f'placeholder="Ej.: computadoras, Arequipa…" aria-label="Buscar licitaciones" autocomplete="off">'
               f'<button type="submit">{svg("lupa", 18)}Buscar</button></form></section>')

    nuevo = (
        '<div class="g-progreso" aria-hidden="true"></div>'
        f'<article class="texto guia{" guia-con-indice" if tiene_indice else ""}">'
        f'<header class="g-cab{" g-cab-con-img" if imagen else ""}"><div class="g-cab-txt"><p class="g-ceja">{ceja}</p>{h1.group(0)}'
        + intro.replace("<p>", '<p class="g-intro">', 1) + f'<ul class="g-meta">{"".join(meta)}</ul></div>'
        + (f'<figure class="g-cab-img"><img src="{url(imagen)}" alt="" width="480" height="300" fetchpriority="high"></figure>'
           if imagen else "") + "</header>"
        + (f'<details class="g-indice-movil"><summary>{nombre_indice} ({len(indice)})</summary>'
           f'<ol class="g-indice-lista">{lista_indice}</ol></details>' if tiene_indice else "")
        + '<div class="g-cuerpo"><div class="g-contenido">'
        + figura_foto(foto, url) + previo.strip() + "".join(html_secc) + rel + "</div>"
        + (f'<aside class="g-indice" aria-label="{nombre_indice}"><p class="g-indice-tit">{nombre_indice}</p>'
           f'<ol class="g-indice-lista">{lista_indice}</ol>{lateral}</aside>' if tiene_indice else "")
        + "</div></article>")
    return pagina[:m.start()] + nuevo + pagina[m.end():]
