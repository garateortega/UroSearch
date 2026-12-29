# Genera src/identidades.js: nombre, área, colores (claro/oscuro) e ícono SVG de
# cada especialidad, con control de contraste. También una hoja de vista previa.
import colorsys, math, json, sys

ESP = [  # id, nombre, área, color del catálogo, patrón para reconocer la especialidad
  ("urologia",   "UroSearch",      "Urología",                        "#025db0", r"\burolog"),
  ("plastica",   "PlasticSearch",  "Cirugía Plástica y Reconstructiva","#ee6c12", r"plastic|reconstruc"),
  ("cirugia",    "SurgicSearch",   "Cirugía",                          "#2ec46b", r"cirug"),
  ("ginecologia","GineSearch",     "Ginecología",                      "#f94d7e", r"ginec|obstet"),
  ("oftalmologia","OftalmoSearch", "Oftalmología",                     "#fd6b02", r"oftalm"),
  ("cardiologia","CardioSearch",   "Cardiología",                      "#c62828", r"cardio"),
  ("neurologia", "NeuroSearch",    "Neurología",                       "#02999e", r"neurol|neurocir"),
  ("traumatologia","TraumaSearch", "Traumatología y Ortopedia",        "#1f7a3d", r"traumat|ortop"),
  ("dermatologia","DermaSearch",   "Dermatología",                     "#f59a0c", r"dermat"),
  ("psiquiatria_infantil","InfantSearch","Psiquiatría Infantil y del Adolescente","#a347ba", r"psiqui.*(infan|adolesc|pediat|nin[oa]s)"),
  ("pediatria",  "PediSearch",     "Pediatría",                        "#faaf06", r"pediat|neonat"),
  ("anestesia",  "AnestheSearch",  "Anestesiología",                   "#fe634a", r"anestes"),
  ("psiquiatria","PsiquiSearch",   "Psiquiatría",                      "#5090d4", r"psiqui"),
  ("neumologia", "NeumoSearch",    "Neumología",                       "#01999d", r"neumol|broncopulm|respirat"),
  ("gastro",     "GastroSearch",   "Gastroenterología",                "#f85a84", r"gastro"),
  ("nefrologia", "NefroSearch",    "Nefrología",                       "#e3b505", r"nefrol"),
  ("orl",        "ORLSearch",      "Otorrinolaringología",             "#7053a0", r"otorrino|\borl\b"),
  ("endocrino",  "EndoSearch",     "Endocrinología",                   "#a17e58", r"endocrin"),
  ("hematologia","HematoSearch",   "Hematología",                      "#b3122e", r"hematol"),
  ("infecto",    "InfectoSearch",  "Enfermedades Infecciosas",         "#3fa62b", r"infec"),
  ("oncologia",  "OncoSearch",     "Oncología",                        "#689a4c", r"oncol"),
  ("radiologia", "RadioSearch",    "Radiología",                       "#4789cd", r"radiol|imagenol"),
  ("medicina_interna","MediSearch","Medicina Interna",                 "#3f51b5", r"medicina interna|internista"),
  ("urgencia",   "UrgenSearch",    "Medicina de Urgencia",             "#e65100", r"urgenci"),
  ("familiar",   "FamilySearch",  "Medicina Familiar",                "#00897b", r"familiar"),
  ("patologia",  "PatoSearch",   "Anatomía Patológica",              "#5b2a9d", r"anatomia patol|patolog"),
]

def hx(c): c = c.lstrip("#"); return tuple(int(c[i:i+2], 16) / 255 for i in (0, 2, 4))
def ah(rgb): return "#" + "".join(f"{round(max(0, min(1, v)) * 255):02x}" for v in rgb)
def lum(rgb):
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = map(f, rgb); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contraste(a, b):
    la, lb = lum(hx(a)), lum(hx(b)); return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
def hls(h, l, s): return ah(colorsys.hls_to_rgb(h, l, s))
def oscurecer_hasta(color, fondo, minimo, smax=1.0):
    h, l, s = colorsys.rgb_to_hls(*hx(color)); s = min(s, smax)
    while contraste(hls(h, l, s), fondo) < minimo and l > 0.05: l -= 0.01
    return hls(h, l, s)
def aclarar_hasta(color, fondo, minimo):
    h, l, s = colorsys.rgb_to_hls(*hx(color))
    while contraste(hls(h, l, s), fondo) < minimo and l < 0.95: l += 0.01
    return hls(h, l, s)
def mezclar(a, b, t): A, B = hx(a), hx(b); return ah(tuple(x + (y - x) * t for x, y in zip(A, B)))

def paleta(base):
    h, l0, s0 = colorsys.rgb_to_hls(*hx(base))
    sf = min(s0, 0.55)               # fondos: saturación contenida
    claro = {
        "--fondo": hls(h, 0.945, sf), "--header-bg": hls(h, 0.895, sf), "--fondo-suave": hls(h, 0.97, sf),
        "--primario": oscurecer_hasta(base, "#ffffff", 4.6, smax=0.78),
        "--primario-osc": hls(h, 0.27, min(s0, 0.7)), "--primario-claro": hls(h, 0.68, min(s0, 0.6)),
        "--navy-fijo": hls(h, 0.17, min(s0, 0.6)), "--hoy-bg": hls(h, 0.935, sf), "--est-prog-bg": hls(h, 0.93, sf * 0.8),
        "--borde": hls(h, 0.82, sf * 0.8), "--borde-suave": hls(h, 0.89, sf * 0.8),
        "--texto": hls(h, 0.17, min(s0, 0.55)),
    }
    claro["--texto-sec"] = oscurecer_hasta(hls(h, 0.40, min(s0, 0.45)), claro["--fondo"], 4.6)
    claro["--texto-ter"] = oscurecer_hasta(hls(h, 0.55, min(s0, 0.35)), claro["--fondo"], 2.6)
    oscuro = {
        "--fondo": hls(h, 0.075, sf * 0.6), "--header-bg": hls(h, 0.105, sf * 0.6), "--fondo-suave": hls(h, 0.115, sf * 0.55),
        "--superficie": hls(h, 0.14, sf * 0.5), "--borde": hls(h, 0.24, sf * 0.45), "--borde-suave": hls(h, 0.19, sf * 0.45),
        "--primario-osc": hls(h, 0.72, min(s0, 0.55)), "--primario-claro": hls(h, 0.38, min(s0, 0.55)),
        "--navy-fijo": hls(h, 0.11, sf * 0.6), "--hoy-bg": hls(h, 0.18, sf * 0.6), "--est-prog-bg": hls(h, 0.17, sf * 0.55),
        "--texto": hls(h, 0.91, min(s0, 0.45)),
    }
    # En oscuro el color principal también es color de texto y de bordes sobre
    # las tarjetas: tono intermedio, legible sobre la tarjeta (>= 4.5) y que
    # todavía deje leer la letra blanca de los botones (>= 3, como UroSearch).
    oscuro["--primario"] = aclarar_hasta(hls(h, 0.30, min(s0, 0.7)), oscuro["--superficie"], 4.5)
    oscuro["--texto-sec"] = aclarar_hasta(hls(h, 0.70, min(s0, 0.4)), oscuro["--fondo"], 6)
    oscuro["--texto-ter"] = aclarar_hasta(hls(h, 0.52, min(s0, 0.3)), oscuro["--fondo"], 3.2)
    return claro, oscuro

def colores_icono(base):
    O = oscurecer_hasta(base, "#ffffff", 3.0)          # trazo principal: se ve sobre el disco blanco
    C = mezclar(base, "#ffffff", 0.42)                 # acento claro
    return O, C

# ── Íconos (viewBox 0 0 50 50, disco blanco con borde del color) ──
def disco(O): return f'<circle cx="25" cy="25" r="23.5" fill="#fff" stroke="{O}" stroke-width="2"/>'
def espejo(s): return f'<g transform="translate(50 0) scale(-1 1)">{s}</g>'
def P(d, **k): return f'<path d="{d}" ' + " ".join(f'{a.replace("_", "-")}="{v}"' for a, v in k.items()) + "/>"
def circ(cx, cy, r, **k): return f'<circle cx="{cx}" cy="{cy}" r="{r}" ' + " ".join(f'{a.replace("_", "-")}="{v}"' for a, v in k.items()) + "/>"
def rect(x, y, w, h, **k): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" ' + " ".join(f'{a.replace("_", "-")}="{v}"' for a, v in k.items()) + "/>"
L = dict(fill="none", stroke_linecap="round", stroke_linejoin="round")

def glifo(id_, O, C):
    W = "#fff"
    if id_ == "ginecologia":
        cuerpo = P("M20.5 20.5 Q25 18.2 29.5 20.5 L28.4 30.5 Q27.4 33.8 25 33.8 Q22.6 33.8 21.6 30.5 Z", fill=O)
        return (cuerpo + P("M23 23.2 L27 23.2 L25 28.6 Z", fill=W) + rect(23.5, 33, 3, 5.2, rx=1.3, fill=O)
                + P("M21 22 C17.5 19.2 14.2 18.6 13.2 22.2", stroke=O, stroke_width=2.1, **L)
                + P("M29 22 C32.5 19.2 35.8 18.6 36.8 22.2", stroke=O, stroke_width=2.1, **L)
                + circ(13.4, 25.6, 2.8, fill=C) + circ(36.6, 25.6, 2.8, fill=C))
    if id_ == "oftalmologia":
        return (P("M9.5 25 Q25 12 40.5 25 Q25 38 9.5 25 Z", fill=W, stroke=O, stroke_width=2.4, stroke_linejoin="round")
                + circ(25, 25, 6.6, fill=C, stroke=O, stroke_width=1.6) + circ(25, 25, 3, fill=O) + circ(23.6, 23.6, 1.1, fill=W))
    if id_ == "cardiologia":
        return (P("M25 37.5 C14 29.5 10.8 23.6 13.4 18.6 C15.9 14 21.6 14.4 25 18.6 C28.4 14.4 34.1 14 36.6 18.6 C39.2 23.6 36 29.5 25 37.5 Z", fill=O)
                + P("M13.8 25.2 H19.6 L21.8 21 L25 30.2 L27.6 22.2 L29.2 25.2 H36.2", stroke=W, stroke_width=1.9, **L))
    if id_ == "neurologia":
        mitad = (P("M24.3 13.6 C19.2 13.2 14.6 15.8 14 20.4 C11.8 22.6 12.2 27.2 14.4 28.8 C14.4 32.8 18.4 35.8 22 34.8 C22.9 35.8 23.8 36.2 24.3 36.2 Z", fill=O)
                 + P("M18.2 18.8 C20.4 18.8 21.4 21 20.4 23", stroke=W, stroke_width=1.3, **L)
                 + P("M15.8 25.4 C18.4 24.8 20.6 26.4 20 29.4", stroke=W, stroke_width=1.3, **L)
                 + P("M22.4 27.6 C21 30.2 19.4 31.4 17.6 31.4", stroke=W, stroke_width=1.3, **L))
        return mitad + espejo(mitad.replace(O, C)) if False else mitad + espejo(mitad)
    if id_ == "traumatologia":
        return (rect(22.4, 9.2, 5.2, 11, rx=1.2, fill=O) + circ(21.4, 22.4, 4.2, fill=O) + circ(28.6, 22.4, 4.2, fill=O)
                + rect(18.4, 27.6, 13.2, 3.6, rx=1.6, fill=O) + rect(22.4, 30.4, 5.2, 10.6, rx=1.2, fill=O)
                + rect(29.4, 31.4, 1.8, 8.8, rx=0.9, fill=C) + P("M24.8 24.6 C24.8 25.4 25.2 25.4 25.2 24.6", stroke=W, stroke_width=1, **L)
                + '<ellipse cx="33.4" cy="24.2" rx="2.1" ry="2.7" fill="' + C + '"/>')
    if id_ == "dermatologia":
        # dermatoscopio sobre un lunar de bordes irregulares
        return (P("M32.2 32.2 L39.6 39.6", stroke=O, stroke_width=5, **L) + circ(22.6, 22.6, 12.4, fill=W, stroke=O, stroke_width=2.8)
                + P("M17 19.6 C17.6 16.4 21.4 15.6 24 16.8 C27 16.4 29.2 18.8 28.4 21.6 C29.6 24.4 27.8 27.6 24.8 27.4 C22.6 29.4 18.6 28.6 18 25.8 C15.8 24.4 15.6 21.4 17 19.6 Z", fill=C)
                + P("M20 21.4 C20.6 19.2 23.6 18.8 25 20.4 C26.6 21.6 26 24.6 23.8 25 C21.6 25.8 19.2 23.8 20 21.4 Z", fill=O))
    if id_ == "pediatria":
        return (circ(14.3, 26.5, 2.4, fill=C, stroke=O, stroke_width=1.5) + circ(35.7, 26.5, 2.4, fill=C, stroke=O, stroke_width=1.5)
                + circ(25, 26.5, 10.8, fill=C, stroke=O, stroke_width=1.9)
                + P("M24.4 16 C22.6 12.8 27.8 11.6 27 15.2", stroke=O, stroke_width=1.6, **L)
                + circ(21.2, 25.4, 1.25, fill=O) + circ(28.8, 25.4, 1.25, fill=O)
                + P("M21.4 29.6 Q25 33.2 28.6 29.6", stroke=O, stroke_width=1.7, **L)
                + circ(18.6, 29.2, 1.7, fill=O, opacity=0.3) + circ(31.4, 29.2, 1.7, fill=O, opacity=0.3))
    if id_ == "anestesia":
        jer = (rect(17, 21.6, 15.5, 6.8, rx=1.2, fill=W, stroke=O, stroke_width=2) + rect(17.9, 22.5, 6.6, 5, fill=C)
               + P("M32.5 25 H37.6", stroke=O, stroke_width=2.2, **L) + rect(37.4, 21, 2.4, 8, rx=0.8, fill=O)
               + rect(14.6, 23.4, 2.6, 3.2, rx=0.6, fill=O) + P("M14.6 25 H8.6", stroke=O, stroke_width=1.4, **L)
               + "".join(P(f"M{x} 21.8 V24.2", stroke=O, stroke_width=1, **L) for x in (20.5, 23.5, 26.5, 29.5)))
        return f'<g transform="rotate(-45 25 25)">{jer}</g>'
    if id_ == "psiquiatria":
        return (P("M30.6 39.4 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 L35.4 25.6 C35.6 18 30.2 12.4 23.2 12.4 C16.6 12.4 12 17.5 12 23.6 C12 28.1 14.5 31.1 17 33.1 V39.4", stroke=O, stroke_width=2.1, **L)
                + P("M18.6 23.5 C17.1 22.5 17.6 19.5 19.6 19.3 C19.9 17 22.9 16.3 24.1 17.8 C25.6 16.2 28.7 17.2 28.5 19.6 C30.5 20.2 30.4 23.6 28.5 24.2 C28.5 26.4 25.7 27.3 24.3 25.8 C22.9 27.2 19.8 26.4 19.9 24.4 Z", fill=C, stroke=O, stroke_width=1.3, stroke_linejoin="round")
                + P("M23.9 19.6 C23.2 21 24.8 22 24 23.6", stroke=O, stroke_width=1, **L))
    if id_ == "neumologia":
        pulmon = (P("M21.6 17.4 C17 17.9 13 23.4 12.5 30.4 C12.2 34.9 14.5 37.9 18 37.7 C21 37.5 22.6 35.9 22.6 32.4 V18.9 C22.6 18 22.3 17.4 21.6 17.4 Z", fill=O)
                  + P("M24.6 21.8 C23.6 24 21.6 25 19.6 26.8", stroke=W, stroke_width=1.5, **L)
                  + P("M21 25.4 C19.6 28 18.4 30.2 18.2 33", stroke=W, stroke_width=1.2, **L))
        return P("M25 10.8 V22.2", stroke=O, stroke_width=2.6, **L) + pulmon + espejo(pulmon)
    if id_ == "gastro":
        return (P("M15.8 32.2 C15.8 29.8 34.2 29.8 34.2 32.2 C34.2 34.6 15.8 34.6 15.8 37 C15.8 39.4 34.2 39.4 34.2 37", stroke=C, stroke_width=2.8, **L)
                + P("M22 10.6 V15.4 C22 18 17.4 18.6 16.4 22.6 C15.4 26.6 19 29.6 23.6 28.6 C28.6 27.6 31.6 23 31.1 18.4 C30.8 15.4 28 14.4 26.5 15.9 C25.6 16.8 25.6 18.4 25.6 18.9 V10.6 Z", fill=O))
    if id_ == "nefrologia":
        rinon = P("M19 12.8 C13.4 12.8 10.9 17.9 11.4 23 C11.9 28.6 15.4 31.6 19 30.6 C21.5 29.9 21.6 27 20.6 25 C19.8 23.3 20.1 21.5 21.1 20.3 C22.7 18.3 22.6 12.8 19 12.8 Z", fill=O)
        uret = P("M20.8 24.6 C24.4 27 24.2 33 24.4 39.6", stroke=O, stroke_width=1.7, **L)
        return rinon + uret + espejo(rinon.replace(f'fill="{O}"', f'fill="{C}"') + uret.replace(f'stroke="{O}"', f'stroke="{C}"'))
    if id_ == "orl":
        return (P("M30.6 39.4 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 L35.4 25.6 C35.6 18 30.2 12.4 23.2 12.4 C16.6 12.4 12 17.5 12 23.6 C12 28.1 14.5 31.1 17 33.1 V39.4 Z", fill=O)
                + P("M35.4 25.6 C31.2 24.8 27.8 26.2 27.3 29.6 C26.9 32.4 28.2 34.8 28.4 39.4 H30.6 V34.6 C32.6 34.6 34.6 34.1 34.9 32.1 L35.1 29.6 L37.2 29.1 Z", fill=C)
                + P("M22.2 20.4 C18.4 19.8 17.6 26 20.6 27.4", stroke=C, stroke_width=2.2, **L)
                + P("M21.6 22.6 C20.4 22.6 20.2 24.6 21.2 25", stroke=C, stroke_width=1.3, **L))
    if id_ == "endocrino":
        lobulo = P("M23.6 26 C22.2 20 18.2 13.6 15.2 15 C12.2 16.4 12.6 24 14.1 29 C15.6 34 19.1 37 21.6 34.6 C23.1 33.1 24.1 30 23.6 26 Z", fill=O)
        puntos = circ(17.4, 22, 1.1, fill=C) + circ(18.6, 28.6, 1.1, fill=C) + circ(16, 26, 0.9, fill=C)
        return lobulo + puntos + espejo(lobulo + puntos) + rect(21.6, 26.4, 6.8, 5, rx=2.2, fill=O)
    if id_ == "hematologia":
        return (P("M25 8.8 C25 8.8 13.8 22 13.8 29.6 C13.8 35.8 18.8 40.8 25 40.8 C31.2 40.8 36.2 35.8 36.2 29.6 C36.2 22 25 8.8 25 8.8 Z", fill=O)
                + circ(28.6, 31.2, 4.3, fill=W) + circ(28.6, 31.2, 1.9, fill=C) + circ(21.4, 33.8, 2.7, fill=W) + circ(21.4, 33.8, 1.1, fill=C)
                + circ(23.2, 26.4, 2.2, fill=W))
    if id_ == "infecto":
        s = ""
        for i in range(8):
            a = math.radians(i * 45 + 22.5); x1, y1 = 25 + 7 * math.cos(a), 25 + 7 * math.sin(a); x2, y2 = 25 + 11 * math.cos(a), 25 + 11 * math.sin(a)
            s += P(f"M{x1:.2f} {y1:.2f} L{x2:.2f} {y2:.2f}", stroke=O, stroke_width=1.9, **L) + circ(round(25 + 12.2 * math.cos(a), 2), round(25 + 12.2 * math.sin(a), 2), 1.9, fill=O)
        return s + circ(25, 25, 7.6, fill=O) + circ(22.8, 23.2, 1.7, fill=C) + circ(27.4, 27, 1.3, fill=C) + circ(27, 22.2, 1, fill=C)
    if id_ == "oncologia":
        s = circ(25, 25, 2.7, fill=O)
        for c in (-150, -30, 90):
            a1, a2 = math.radians(c - 30), math.radians(c + 30); r1, r2 = 4.6, 12.6
            p = lambda r, a: f"{25 + r * math.cos(a):.2f} {25 + r * math.sin(a):.2f}"
            s += P(f"M{p(r1, a1)} L{p(r2, a1)} A{r2} {r2} 0 0 1 {p(r2, a2)} L{p(r1, a2)} A{r1} {r1} 0 0 0 {p(r1, a1)} Z", fill=O)
        return s
    if id_ == "radiologia":
        return (rect(11, 15, 22, 15.6, rx=2, fill=W, stroke=O, stroke_width=2) + P("M22 18.6 L16.6 26.8 A8.4 8.4 0 0 0 27.4 26.8 Z", fill=C)
                + rect(19.6, 30.6, 4.8, 3, fill=O) + rect(16.6, 33.4, 10.8, 1.9, rx=0.95, fill=O)
                + P("M36 20.6 C38.6 20.6 39.6 22.2 39.6 24.8 L39.1 31 C39.1 32.6 37 32.6 37 31 L36.5 25.9 C35 25.4 34.5 22.2 36 20.6 Z", fill=O)
                + P("M38.1 32.4 C38.1 36.4 33.6 37.6 30.6 36.4", stroke=O, stroke_width=1.2, **L))
    if id_ in ("plastica", "cirugia"):
        bisturi = (P("M14.4 35.6 L29.2 20.8 L31.4 23 L16.6 37.8 Z", fill=C)
                   + P("M29.2 20.8 C31 16.2 34.8 12.6 38.2 11.8 C37.4 15.2 33.8 19 31.4 23 Z", fill=O))
        if id_ == "plastica":   # perfil con la marcación previa a la cirugía
            return (P("M18.4 40.2 C18.8 36.6 17.6 34.4 15.4 31.4 C10.6 24.6 12.6 10.8 24.4 10.8 C31.4 10.8 34.6 15 34.6 19.2 C34.6 21.4 34.4 22.4 35.6 24.4 L37.8 27.8 C38.4 28.9 37.6 29.5 36 29.7 L36.3 31.5 L35.2 32.3 L35.6 33.8 C35.8 36.2 33.6 36.8 29.6 36.2 L29.2 40.2 Z", fill=O)
                    + P("M24.4 10.8 C12.6 10.8 10.6 24.6 15.4 31.4 C17.4 28.6 18.4 27 18.2 23.6 C22.4 23.2 28.6 20.6 30.4 13 C28.8 11.6 26.8 10.8 24.4 10.8 Z", fill=C)
                    + P("M29.2 22.6 Q30.8 21.4 32.4 22.6", stroke=W, stroke_width=1.5, **L)
                    + P("M20.4 26.8 C20.8 31.4 24.6 34.2 32.6 34", stroke=W, stroke_width=1.6, stroke_dasharray="2.2 2.4", **L)
                    + P("M27.2 25 C26.6 27.4 28.4 29.8 31.6 30.2", stroke=W, stroke_width=1.5, stroke_dasharray="1.8 2.2", **L))
        clip = '<clipPath id="cv-surgic-clip"><circle cx="25" cy="25" r="22.3"/></clipPath>'
        olas = (f'<g clip-path="url(#cv-surgic-clip)">' + P("M0 36 C8 31 16 41 25 36 C34 31 42 41 50 36 V50 H0 Z", fill=O)
                + P("M0 40.5 C8 36 16 45 25 40.5 C34 36 42 45 50 40.5 V50 H0 Z", fill=C) + "</g>")
        return clip + olas + bisturi
    if id_ == "medicina_interna":
        return (P("M17 11.6 V20.6 C17 26.6 21.4 29.4 24.4 29.4 C27.4 29.4 31.8 26.6 31.8 20.6 V11.6", stroke=O, stroke_width=2.2, **L)
                + circ(17, 11.4, 1.7, fill=O) + circ(31.8, 11.4, 1.7, fill=O)
                + P("M24.4 29.4 V32.4 C24.4 37.4 29 38.8 32.4 37.2", stroke=O, stroke_width=2.2, **L)
                + circ(34.6, 33.2, 4.3, fill=C, stroke=O, stroke_width=2) + circ(34.6, 33.2, 1.5, fill=O))
    if id_ == "urgencia":   # estrella de seis puntas con un pulso
        brazos = "".join(f'<rect x="21.6" y="10.6" width="6.8" height="28.8" rx="1.4" fill="{O}" transform="rotate({a} 25 25)"/>' for a in (0, 60, 120))
        return brazos + P("M15.6 25 H20.6 L22.8 20.4 L26 30 L28.2 25 H34.4", stroke=W, stroke_width=2, **L)
    if id_ == "familiar":   # casa con dos adultos y un niño
        def persona(x, y, r, c):
            a = r * 1.5
            return circ(x, y, r, fill=c) + P(f"M{x - a:.1f} {y + r * 4:.1f} V{y + r * 2.7:.1f} A{a:.1f} {a:.1f} 0 0 1 {x + a:.1f} {y + r * 2.7:.1f} V{y + r * 4:.1f} Z", fill=c)
        return (P("M9.8 24.4 L25 11 L40.2 24.4", stroke=O, stroke_width=2.4, **L) + P("M13.6 21.6 V38.6 H36.4 V21.6", stroke=O, stroke_width=2.2, **L)
                + persona(19.4, 25.4, 2.4, O) + persona(30.6, 25.4, 2.4, O) + persona(25, 29.6, 1.8, C))
    if id_ == "psiquiatria_infantil":   # cabeza de niño con un corazón
        return (circ(25, 25.6, 13, fill=W, stroke=O, stroke_width=2.1) + P("M24.2 12.8 C22 8.8 28.6 7.8 27.4 12", stroke=O, stroke_width=1.8, **L)
                + P("M12.2 24 C9.6 23.6 9.6 28.6 12.4 28.2", stroke=O, stroke_width=1.8, **L) + P("M37.8 24 C40.4 23.6 40.4 28.6 37.6 28.2", stroke=O, stroke_width=1.8, **L)
                + P("M25 33.4 C18.6 29 17 25.8 18.6 23 C20.1 20.5 23.3 20.8 25 23.2 C26.7 20.8 29.9 20.5 31.4 23 C33 25.8 31.4 29 25 33.4 Z", fill=C, stroke=O, stroke_width=1.5, stroke_linejoin="round"))
    if id_ == "patologia":   # microscopio
        return (P("M20.4 12.6 L25.6 10.6 L31.2 25 L26 27 Z", fill=O) + rect(27, 27, 4.2, 3, rx=0.8, fill=C, transform="rotate(-21 29 28.5)")
                + P("M29.6 17.4 C38 19.4 39.4 30.4 32.4 36.2", stroke=O, stroke_width=2.4, **L) + rect(17.4, 31, 13.4, 2.2, rx=1, fill=C)
                + rect(14.6, 36, 21.4, 3.2, rx=1.5, fill=O))
    raise KeyError(id_)

# Logo propio de SurgicSearch (el mismo de marcas/surgicsearch/favicon.svg).
LOGO_SURGICSEARCH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="24" fill="#f0faf7"/><clipPath id="cv-surgic-clip"><circle cx="25" cy="25" r="24"/></clipPath><g clip-path="url(#cv-surgic-clip)"><path d="M0 40 C16 44 26 33 50 35 V50 H0 Z" fill="#0b783e"/><path d="M0 42 C18 45 28 36 50 37" stroke="#f0faf7" stroke-width=".4" fill="none"/><path d="M0 45 C20 47 26 39 50 40.4 V50 H0 Z" fill="#82b98f" stroke="#f0faf7" stroke-width=".6"/></g><circle cx="25" cy="25" r="24.1" fill="none" stroke="#0b783e" stroke-width="1.6"/><path d="M22 25 L24.2 27 C22.8 28 22.3 28.9 22.2 30.2 L17.2 35.4 C15 37.6 12.6 38.1 9.6 37.7 L20.9 27.5 Z" fill="#82b98f"/><path d="M17.2 32.2 L21.2 28.1" stroke="#f0faf7" stroke-width=".9" stroke-linecap="round"/><path d="M24.6 24 L37 11.3" stroke="#0b783e" stroke-width="4.3" stroke-linecap="round"/><path d="M25.8 19.4 L29.2 22.6 M27.8 17.4 L31.1 20.6 M29.7 15.5 L32.8 18.6" stroke="#f0faf7" stroke-width=".6"/></svg>'

def icono(id_, base):
    if id_ == "cirugia": return LOGO_SURGICSEARCH
    O, C = colores_icono(base)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">{disco(O)}{glifo(id_, O, C)}</svg>'

if __name__ == "__main__":
    salida = sys.argv[1]
    filas, avisos = [], []
    for id_, nombre, area, base, patron in ESP:
        claro, oscuro = paleta(base)
        O, C = colores_icono(base)
        chk = [("blanco sobre botón (claro)", contraste("#ffffff", claro["--primario"]), 4.5),
               ("texto sobre fondo (claro)", contraste(claro["--texto"], claro["--fondo"]), 7),
               ("texto secundario (claro)", contraste(claro["--texto-sec"], claro["--fondo"]), 4.5),
               ("blanco sobre botón (oscuro)", contraste("#ffffff", oscuro["--primario"]), 3.0),
               ("color principal sobre tarjeta (oscuro)", contraste(oscuro["--primario"], oscuro["--superficie"]), 4.5),
               ("texto sobre fondo (oscuro)", contraste(oscuro["--texto"], oscuro["--fondo"]), 7),
               ("texto secundario (oscuro)", contraste(oscuro["--texto-sec"], oscuro["--fondo"]), 4.5)]
        for n, v, m in chk:
            if v < m: avisos.append(f"{nombre}: {n} {v:.2f} < {m}")
        filas.append(dict(id=id_, nombre=nombre, area=area, patron=patron, color=base, iconoOsc=O, iconoClaro=C,
                          claro=claro, oscuro=oscuro, svg=None if id_ == "urologia" else icono(id_, base),
                          contraste=round(min(v / m for _, v, m in chk), 2)))
    json.dump(filas, open(salida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(filas)} identidades · avisos de contraste: {len(avisos)}")
    for a in avisos: print("  ", a)
