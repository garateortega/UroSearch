import json, re, sys, cairosvg
from xml.sax.saxutils import escape
filas = json.load(open(sys.argv[1], encoding="utf-8")); salida = sys.argv[2]
URO = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23.5" fill="#fff" stroke="{o}" stroke-width="2"/>'
 '<path d="M 15 11 C 10 11, 8 14, 8 19 C 8 24, 10 27, 15 27 C 17.5 27, 19 26, 19.5 24 C 20 21, 20 16, 19.5 13.5 C 19 12, 17.5 11, 15 11 Z" fill="{o}"/>'
 '<path d="M 17 27 C 19 30, 16 33, 18.5 36 C 21 39, 23 40, 25 42" stroke="{o}" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
 '<path d="M 35 11 C 40 11, 42 14, 42 19 C 42 24, 40 27, 35 27 C 32.5 27, 31 26, 30.5 24 C 30 21, 30 16, 30.5 13.5 C 31 12, 32.5 11, 35 11 Z" fill="{c}"/>'
 '<path d="M 33 27 C 31 30, 34 33, 31.5 36 C 29 39, 27 40, 25 42" stroke="{c}" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
 '<path d="M 19 43 C 19 41.5, 21 40.5, 25 40.5 C 22 42, 28 45.5, 25 47 C 21 47, 19 45.5, 19 43 Z" fill="{o}"/>'
 '<path d="M 31 43 C 31 41.5, 29 40.5, 25 40.5 C 22 42, 28 45.5, 25 47 C 29 47, 31 45.5, 31 43 Z" fill="{c}"/></svg>')
cw, ch, cols = 230, 250, 6
n = len(filas); rows = (n + cols - 1) // cols
partes = []
for tema in ("claro", "oscuro"):
    for i, f in enumerate(filas):
        p = f[tema]; x = (i % cols) * cw; y = (i // cols) * ch + (0 if tema == "claro" else rows * ch + 20)
        sup = p.get("--superficie", "#ffffff")
        svg = f["svg"] or URO.format(o="#1a4a7c", c="#7ec0e8")
        interior = re.sub(r"^<svg[^>]*>|</svg>$", "", svg).replace('id="cv-', f'id="cv{i}{tema}-').replace('url(#cv-', f'url(#cv{i}{tema}-')
        partes.append(f'<g transform="translate({x},{y})"><rect x="6" y="6" width="{cw-12}" height="{ch-12}" rx="14" fill="{p["--fondo"]}" stroke="{p["--borde"]}"/>'
            f'<rect x="6" y="6" width="{cw-12}" height="92" rx="14" fill="{p["--header-bg"]}"/>'
            f'<svg x="{cw/2-34}" y="18" width="68" height="68" viewBox="0 0 50 50">{interior}</svg>'
            f'<text x="{cw/2}" y="122" text-anchor="middle" font-family="Georgia" font-style="italic" font-weight="bold" font-size="21" fill="{p["--texto"]}">{escape(f["nombre"])}</text>'
            f'<text x="{cw/2}" y="143" text-anchor="middle" font-family="DejaVu Sans" font-size="10.5" fill="{p["--texto-sec"]}">Asistente Clínico de</text>'
            f'<text x="{cw/2}" y="157" text-anchor="middle" font-family="DejaVu Sans" font-size="10.5" fill="{p["--texto-sec"]}">{escape(f["area"])}</text>'
            f'<rect x="28" y="172" width="{cw-56}" height="30" rx="7" fill="{p["--primario"]}"/>'
            f'<text x="{cw/2}" y="192" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="12" fill="#ffffff">Iniciar sesión</text>'
            f'<rect x="28" y="208" width="{cw-56}" height="26" rx="7" fill="{sup}" stroke="{p["--primario"]}"/>'
            f'<text x="{cw/2}" y="225" text-anchor="middle" font-family="DejaVu Sans" font-size="11" fill="{p["--primario"]}">Chat · Logbook</text></g>')
W, H = cols * cw, rows * ch * 2 + 20
doc = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#888"/>{"".join(partes)}</svg>'
cairosvg.svg2png(bytestring=doc.encode(), write_to=salida, output_width=W, output_height=H)
print("ok", W, H)
