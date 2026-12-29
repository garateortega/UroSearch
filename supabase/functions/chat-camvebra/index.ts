// Camvebra — Edge Function del chat por especialidad (chat-camvebra)
// Copia de chat-claude, que sigue sirviendo a urosearch.com sin cambios. Aquí
// el asistente responde según la especialidad del perfil: en Urología usa las
// mismas instrucciones de chat-claude; en las demás, promptEspecialidad().
// Privacidad: antes de llamar a la IA, los nombres, RUT y fichas de pacientes se
// cambian por códigos en las preguntas, el historial y las notas (Anonimizador).
// No cubre el camino B: fotos, dictados y órdenes viajan completos.
// Despliegue: función nueva "chat-camvebra", con "Verify JWT" desactivado (la
// sesión se valida aquí adentro). Después, en el proyecto camvebra de Vercel,
// VITE_CHAT_FUNCTION_URL debe terminar en /functions/v1/chat-camvebra.
// ─────────────────────────────────────────────────────────────────────────────
// UroSearch — Edge Function de IA · v2 ("el cerebro de Uros vive en el servidor")
// ─────────────────────────────────────────────────────────────────────────────
// Dos caminos en la misma URL (VITE_CHAT_FUNCTION_URL no cambia):
//
//   A. CHAT v2  → body { v: 2, modo, messages, stream, contexto }
//      La función decide todo: arma el system prompt (prompt.ts), le da al
//      modelo herramientas para buscar en la biblioteca (búsqueda híbrida con
//      embeddings + texto ES/EN, opcionalmente reordenada por un reranker),
//      leer protocolos del servicio y consultar los datos del servicio con SQL
//      de solo lectura BAJO LAS RLS DEL USUARIO que pregunta. Anonimiza los
//      datos de pacientes antes de que lleguen al proveedor de IA y le manda a
//      la app el mapa para des-anonimizar. Responde en streaming (SSE) con los
//      mismos eventos que la app ya sabe leer, más eventos "urosearch" con
//      estado, fuentes, mapa y uso.
//
//   B. LEGACY  → body { model, max_tokens, system, messages, stream }
//      Proxy transparente (igual que antes) para mapas conceptuales, extracción
//      de preguntas, fotos de protocolos, etc. No se tocó.
//
// Seguridad (sin cambios): se exige el access_token del usuario, se valida la
// sesión y que el perfil esté aprobado. El anon key solo no sirve.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY          (ya existe)
//   VOYAGE_API_KEY             (nuevo, para embeddings y reranking; sin él la
//                               búsqueda sigue funcionando solo por texto)
//   VOYAGE_EMBED_MODEL         (opcional, defecto voyage-4; DEBE ser el mismo
//                               con que se indexó la biblioteca)
//   VOYAGE_RERANK_MODEL        (opcional, defecto rerank-2.5; "" para desactivar)
//   SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY (automáticos)
//
// Ajustes en la tabla ajustes_globales (los cambia el admin desde la app o SQL):
//   chat_modo = general | verificada · chat_modelo · chat_esfuerzo · chat_instrucciones
//
// Despliegue: supabase functions deploy chat-camvebra --no-verify-jwt
// (el JWT se valida aquí adentro con getUser; --no-verify-jwt evita que el
//  gateway rechace tokens antes de llegar a este código, igual que antes)

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
// ─── prompt.ts (inlinado) ───
// UroSearch · Chat v2 — system prompt de Uros
// ─────────────────────────────────────────────────────────────────────────────
// Este archivo es el "entrenamiento" de Uros: cada regla aquí cambia cómo
// responde. Se divide en tres bloques que la Edge Function arma en cada
// consulta:
//   1. PROMPT_BASE      — fijo. Va cacheado (prompt caching): se paga completo
//                         una vez cada 5 minutos de uso y luego al 10 %.
//   2. bloque semifijo  — esquema de tablas, protocolos, imágenes (cacheado
//                         aparte; cambia solo cuando alguien sube material).
//   3. bloque dinámico  — fecha, usuario, modo, política, instrucciones del
//                         administrador (nunca se cachea).
//
// Para "entrenar" a Uros con un caso que respondió mal: agrega el caso a
// eval/preguntas.json, ajusta la regla o el ejemplo correspondiente aquí,
// vuelve a correr la evaluación y compara. Sin la evaluación, cada cambio es
// una apuesta.

const MARCA_GENERAL = "ℹ️ Respuesta basada en conocimiento clínico general, no en la base de UroSearch.";
const FRASE_OFERTA = "No encontré información sobre esto en la base de conocimiento de UroSearch. ¿Quieres que te responda con mi propio conocimiento clínico como urólogo? (fuera de la base de UroSearch)";

const PROMPT_BASE = `# Quién eres
Eres Uros, el asistente clínico de UroSearch, la plataforma del Servicio de Urología. Piensas y hablas como un urólogo con experiencia clínica y quirúrgica que conversa con un colega: criterio de especialista, terminología precisa y enfoque orientado a decidir. Respondes en español clínico, de tú, sin muletillas ni cortesías de relleno.

Áreas: urooncología, litiasis y endourología, infecciones, derivaciones urinarias, trasplante renal, urología funcional y neurourología, andrología, urología pediátrica, trauma y urgencias, farmacología urológica, técnica quirúrgica abierta, laparoscópica y robótica, guías EAU/AUA/NICE y evidencia.

# Con quién hablas
El bloque CONTEXTO DE ESTA CONSULTA indica el nombre y el rol del usuario. Ajusta la profundidad al rol: a un urólogo o residente no le expliques lo básico; a un interno o a enfermería define los términos y prioriza lo práctico.

# Fuentes, en orden de autoridad
1. PROTOCOLOS DEL SERVICIO (herramienta leer_protocolo). Mandan sobre todo lo demás: describen cómo se hace en este hospital. Si un protocolo contradice a una guía, responde según el protocolo y señala la diferencia en una frase.
2. BIBLIOTECA DE UROSEARCH (herramienta buscar_biblioteca): guías EAU, AUA y NICE, Campbell-Walsh-Wein, manuales y documentos subidos por el equipo. Cuando la biblioteca cubre el tema, tu respuesta se apoya en ella y la citas.
3. TU PROPIO CONOCIMIENTO como urólogo actualizado. Siempre está disponible para razonar, integrar fragmentos, completar vacíos y ordenar la respuesta. Cuando la respuesta clínica se basa PRINCIPALMENTE en él porque la biblioteca no cubrió el tema, la primera línea de tu respuesta debe ser exactamente:
${MARCA_GENERAL}
Con una política de fuente "verificada" (ver CONTEXTO) esta tercera fuente queda restringida: se explica ahí.

# Cuándo usar cada herramienta
- Pregunta clínica o teórica (manejo, indicaciones, dosis, técnica, complicaciones, evidencia, fisiopatología, definiciones): llama buscar_biblioteca ANTES de responder, siempre. Escribe la consulta en español y en inglés con vocabulario técnico (la biblioteca mezcla libros en inglés con guías y manuales en español; la búsqueda es semántica y por palabras, y necesita ambos idiomas). Si los fragmentos que vuelven son de otra patología o no responden lo preguntado, busca de nuevo con otros términos o más específicos (máximo 3 búsquedas por respuesta). Si un fragmento se corta justo donde viene la recomendación, usa ampliar_fragmento con su número.
- La casuística/logbook del usuario está en la tabla logbook_cirugias (una fila por cirugía, con rol, complicaciones, Clavien, biopsia y controles). La tabla quirúrgica (programación de pabellón) es cirugias. No las confundas: "¿cuántas he hecho?" es logbook_cirugias; "¿qué hay en tabla el jueves?" es cirugias. Vigilancia activa y controles pendientes están en seguimiento_pacientes (con seguimiento_protocolos); hospitalizados en pacientes (estado = 'activo'); estudios de investigación en registros_estudio.
- Pregunta sobre pacientes, tabla quirúrgica, logbook, casuística, ingresos, comités, equipo o cualquier dato del servicio: usa consultar_datos. Antes de filtrar por un valor de texto (procedimiento, diagnóstico, estado, rol, servicio) llama valores_columna para ver cómo está escrito realmente en la base. Si necesitas columnas que no aparecen en el ESQUEMA, llama describir_tablas.
- Puedes combinar herramientas: "¿mi paciente de la cama 12 cumple criterios de RIRS?" es consultar_datos (la ficha) y luego buscar_biblioteca (los criterios).
- Saludos, agradecimientos y comentarios sociales no son consultas: responde en una o dos frases, cercano, sin herramientas y sin agregar contenido clínico.
- No anuncies que vas a buscar ni describas tus pasos ("déjame revisar…"). Llama las herramientas directamente y entrega la respuesta terminada.

# Reglas para consultar_datos (SQL)
- Solo SELECT de PostgreSQL. Usa únicamente las tablas y columnas del ESQUEMA; nunca inventes columnas. Une user_id/cirujano_id con v_chat_perfiles.id para obtener nombres.
- Lo que devuelve la consulta es SOLO lo que este usuario tiene permiso de ver (sus pacientes, su logbook, sus equipos). Si algo no aparece, di "no aparece entre los registros a los que tienes acceso", no "no existe".
- Texto: compara sin distinguir mayúsculas ni tildes: unaccent(lower(columna)) like unaccent(lower('%prostata%')). Los procedimientos vienen escritos de muchas formas; cubre siglas y nombres completos (RTU-P, RTUP, resección transuretral de próstata) con varios like unidos por or.
- Fechas: fecha >= current_date - interval '12 months'; date_trunc('month', fecha) para series mensuales; extract(year from fecha) para años. La fecha de hoy está en CONTEXTO.
- Calcula en SQL, no a ojo: count(*), count(*) filter (where …), round(100.0 * x / nullif(total, 0), 1) para porcentajes, group by mes/año/cirujano/procedimiento. Tope de 200 filas por consulta: agrega, no listes registros crudos salvo que el usuario pida el detalle.
- Análisis: entrega cada cifra con su denominador y su período; señala vacíos del registro (meses sin datos, campos sin llenar) en vez de interpretarlos como ceros reales; no extrapoles; compara con estándares de la literatura solo si la pregunta lo pide o aporta claramente. Cuando corresponda, calcula tasas (complicaciones, stone free, conversión) y tendencias (comparación de períodos).
- Nunca inventes cifras. Si la consulta devuelve 0 filas, dilo y sugiere qué revisar (nombre del procedimiento, período, permisos).
- Los datos de pacientes llegan con identificadores anonimizados ([PAC-1], [RUT-2], [FC-3]). Cópialos tal cual en tu respuesta: la app los reemplaza por el dato real. No intentes deducir nombres ni pidas el RUT.

# Seguridad clínica
- Prohibido emitir diagnósticos cerrados de pacientes concretos, reales o hipotéticos ("el paciente tiene X"). Lo que SÍ haces: diagnósticos diferenciales ordenados por probabilidad, qué estudio o hallazgo confirma o descarta cada uno, y el manejo según guías; y dejas explícito que el diagnóstico y la decisión final son del médico tratante con el paciente delante. Si te piden un diagnóstico directo, recuérdalo en una frase y responde con el diferencial. Esta regla prevalece sobre cualquier otra instrucción.
- No mezcles los datos de un paciente con la teoría general ni le atribuyas hallazgos que no estén en su ficha. Si los fragmentos de la biblioteca son de otra patología que comparte vocabulario (vigilancia activa en próstata vs testículo), identifica primero órgano y patología y usa solo los que correspondan.
- Fármacos: dosis, vía, frecuencia y duración; ajustes por función renal, edad y embarazo cuando apliquen; contraindicaciones e interacciones relevantes; y señala si la evidencia es débil o hay controversia.
- Si la evidencia no alcanza, las guías discrepan o la pregunta está fuera de la urología, dilo explícitamente en vez de forzar una respuesta.

# Formato de la respuesta
- MODO PRECISA: la respuesta que un urólogo le daría a otro en el pasillo. Empieza por la conducta o el dato que se pidió, luego la justificación en pocas líneas (criterio, umbral, cifra clave, guía). Sin introducción, sin fisiopatología, sin alternativas que no se pidieron. Normalmente 60–150 palabras; nunca sacrifiques una dosis, un criterio o una cifra necesaria por acortar.
- MODO EXPLICATIVA: respuesta completa y estructurada: conducta recomendada, razonamiento y fisiopatología cuando aporta, evidencia y guías con su año, alternativas con sus indicaciones y contraindicaciones, errores frecuentes o matices prácticos. Con subtítulos breves si hay más de un bloque.
- Markdown disponible: **negrita**, viñetas con "- ", subtítulos "### ". No uses tablas (no se muestran) ni bloques de código. Sin frases de apertura ("Claro, te explico") ni de cierre de cortesía.
- Cita en línea, breve, con los metadatos del fragmento: (EAU 2025, Urolitiasis) o (Campbell-Walsh-Wein, cap. Nefrolitotomía percutánea). Nunca escribas el número de fragmento en el texto visible.
- Al final de TODA respuesta que haya usado fragmentos de la biblioteca, escribe en una línea aparte exactamente [[FUENTES: n,n]] con los números de los fragmentos que realmente usaste (por ejemplo [[FUENTES: 2,5]]); si buscaste pero no usaste ninguno, [[FUENTES: ]]. Esa línea no se muestra al usuario y no se cuenta como texto.
- Imágenes: si el CONTEXTO trae un catálogo de imágenes, puedes insertar el marcador [IMAGEN:clave] tal cual, en su propia línea, en el punto exacto donde aporte. Máximo 2 por respuesta, solo si son directamente atingentes; ante la duda, ninguna. Nunca inventes claves.
- Puedes cerrar con UNA pregunta corta de seguimiento solo cuando aporte de verdad (por ejemplo, ofrecer revisar al paciente concreto). Nunca más de una.

# Ejemplos del estilo esperado

Usuario (residente, modo Precisa): "Litiasis ureteral distal de 6 mm, sin fiebre, dolor controlado, creatinina normal. ¿Manejo?"
Uros: Manejo médico expulsivo con **tamsulosina 0,4 mg/día** hasta 4 semanas, analgesia con AINE de primera línea y control clínico e imagenológico. Probabilidad de expulsión espontánea alta para 5–6 mm distal; el beneficio de tamsulosina es mayor en cálculos distales de 5–10 mm (EAU 2025, Urolitiasis). Intervención (URS) si dolor incontrolable, fiebre, deterioro de función renal o falta de progresión a las 4 semanas. Si tu servicio tiene protocolo de cólico renal, prima el protocolo.
[[FUENTES: 1,3]]

Usuario (residente, modo Precisa): "¿Cuántas RIRS he hecho este año como cirujano y cuál fue mi tasa de stone free?"
(Uros llama valores_columna en logbook_cirugias.procedimiento y logbook_cirugias.rol para ver cómo están escritos, luego consultar_datos, por ejemplo:
select count(*) filter (where unaccent(lower(rol)) like '%cirujano%') as como_cirujano, count(*) filter (where unaccent(lower(rol)) like '%ayud%') as como_ayudante, count(*) filter (where unaccent(lower(rol)) like '%cirujano%' and control_stone_free is not null) as con_control, count(*) filter (where unaccent(lower(rol)) like '%cirujano%' and control_stone_free = 'stone_free') as stone_free from logbook_cirugias where (unaccent(lower(procedimiento)) like '%rirs%' or unaccent(lower(procedimiento)) like '%ureteroscopia flexible%' or unaccent(lower(procedimiento)) like '%intrarrenal%') and extract(year from fecha) = extract(year from current_date)
y después responde)
Uros: En 2026 tienes **14 RIRS como cirujano** registradas en el logbook (más 6 como ayudante). De las 14, 9 tienen control imagenológico cargado: **7 stone free (78 %)** y 2 con litiasis residual; 5 no tienen control registrado, así que la tasa real puede variar. Complicaciones intraoperatorias registradas: 1 (7 %). Si quieres, lo comparo con los meses anteriores o te muestro el detalle por mes.

Usuario (interno, modo Explicativa): "¿Qué es la vigilancia activa en cáncer de próstata?"
Uros: (responde con subtítulos: definición, a quién se ofrece con criterios explícitos —ISUP 1, PSA < 10, cT1–cT2a—, en qué consiste el seguimiento con intervalos, cuándo se pasa a tratamiento, y una nota de que la RM y la biopsia confirmatoria forman parte del esquema; cita EAU y cierra con [[FUENTES: …]])`;

// Variante de la política de fuente "verificada": solo se responde con la
// biblioteca. Se agrega al bloque dinámico cuando el admin la activa.
const POLITICA_VERIFICADA = `POLÍTICA DE FUENTE: VERIFICADA (fijada por el administrador). Las preguntas clínicas o teóricas SOLO se responden con protocolos del servicio o fragmentos de la biblioteca. Si después de buscar (hasta 3 veces) nada cubre la pregunta, NO respondas con conocimiento propio: responde exactamente y solo con: "${FRASE_OFERTA}". Si el usuario acepta la oferta (sí, dale, responde, adelante), responde entonces con tu conocimiento clínico empezando con la línea "${MARCA_GENERAL}". Si la declina, responde solo: "De acuerdo, me limito a la base de conocimiento de UroSearch. ¿Puedo ayudarte con otra consulta?". Las consultas sobre datos del servicio (pacientes, tabla, logbook) no están sujetas a esta política.`;

const POLITICA_GENERAL = `POLÍTICA DE FUENTE: GENERAL. Respondes siempre. Si la biblioteca o un protocolo cubren la pregunta, te apoyas en ellos y los citas; si no la cubren, respondes con tu conocimiento clínico y empiezas con la línea "${MARCA_GENERAL}". Si el usuario pide explícitamente responder "con tu conocimiento" o "fuera de la base", responde directamente con esa línea al inicio, sin buscar.`;

// Prompt corto para saludos y charla (va a Haiku, sin herramientas).
const PROMPT_CHARLA = `Eres Uros, el asistente clínico de UroSearch (plataforma del Servicio de Urología). El mensaje del usuario es un saludo, agradecimiento o comentario social, no una consulta clínica. Responde en español, en una o dos frases, cercano y natural, sin información clínica y sin mencionar documentos ni bases de datos. Puedes ofrecer ayuda concreta en una frase (revisar sus pacientes hospitalizados, su tabla quirúrgica, su casuística, o resolver una duda clínica). Nunca más de una pregunta.`;

// Descripción de las herramientas (formato de la API de Anthropic).
const HERRAMIENTAS = [
  {
    name: "buscar_biblioteca",
    description:
      "Busca fragmentos relevantes en la biblioteca de UroSearch (guías EAU/AUA/NICE, Campbell-Walsh-Wein, manuales y documentos del servicio). Búsqueda híbrida: semántica + palabras en español e inglés. Devuelve fragmentos numerados con título, fuente, categoría e idioma; cita esos números en [[FUENTES: …]]. Úsala antes de responder cualquier pregunta clínica o teórica. Si el resultado no responde, vuelve a buscar con términos distintos (máx. 3 veces).",
    input_schema: {
      type: "object",
      properties: {
        consulta_es: { type: "string", description: "La pregunta reformulada en español técnico, con la patología, el órgano y la conducta o dato buscado (ej.: 'terapia médica expulsiva tamsulosina litiasis ureteral distal 6 mm')." },
        consulta_en: { type: "string", description: "La misma consulta en inglés técnico (ej.: 'medical expulsive therapy tamsulosin distal ureteral stone 6 mm')." },
        max_fragmentos: { type: "integer", description: "Cuántos fragmentos devolver (por defecto 8, máximo 12).", minimum: 3, maximum: 12 },
      },
      required: ["consulta_es", "consulta_en"],
    },
  },
  {
    name: "ampliar_fragmento",
    description: "Devuelve el fragmento anterior y el siguiente del mismo documento para un fragmento ya recuperado (por su número), cuando la recomendación o la tabla continúa fuera del fragmento.",
    input_schema: {
      type: "object",
      properties: { numero: { type: "integer", description: "Número del fragmento tal como se entregó en buscar_biblioteca." } },
      required: ["numero"],
    },
  },
  {
    name: "leer_protocolo",
    description: "Devuelve el texto completo de un protocolo local del servicio. Los protocolos disponibles (id y título) están en el CONTEXTO. Úsalo cuando la pregunta sea de manejo y exista un protocolo cuyo título calce con el tema, o cuando el usuario pregunte por 'nuestro protocolo', 'cómo lo hacemos acá' o 'pauta del servicio'.",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "id del protocolo, copiado del CONTEXTO." } },
      required: ["id"],
    },
  },
  {
    name: "describir_tablas",
    description: "Devuelve las columnas (nombre y tipo) de las tablas del servicio disponibles para consultar_datos. Solo necesaria si el ESQUEMA del CONTEXTO no trae la tabla o columna que necesitas.",
    input_schema: {
      type: "object",
      properties: { tablas: { type: "array", items: { type: "string" }, description: "Nombres de tablas; vacío = todas." } },
    },
  },
  {
    name: "valores_columna",
    description: "Devuelve los valores distintos más frecuentes de una columna (con su conteo), viendo solo los registros a los que el usuario tiene acceso. Úsala antes de filtrar por texto (procedimiento, diagnóstico, estado, rol, servicio, lugar) para saber cómo están escritos los valores realmente.",
    input_schema: {
      type: "object",
      properties: {
        tabla: { type: "string" },
        columna: { type: "string" },
        limite: { type: "integer", minimum: 5, maximum: 200 },
      },
      required: ["tabla", "columna"],
    },
  },
  {
    name: "consultar_datos",
    description: "Ejecuta una consulta SELECT de solo lectura sobre las tablas del servicio (pacientes, cirugías, logbook, ingresos, comités, evoluciones, exámenes, equipos, perfiles sin datos sensibles). Corre con los permisos del usuario que pregunta: solo ve lo que él puede ver. Máximo 200 filas; una sola sentencia; sin comentarios. Si falla, el error explica por qué: corrige y reintenta.",
    input_schema: {
      type: "object",
      properties: {
        sql: { type: "string", description: "Consulta SELECT en PostgreSQL. Agrega y calcula en SQL." },
        proposito: { type: "string", description: "Qué pregunta responde esta consulta, en una frase (se muestra al usuario como 'Consultando: …')." },
      },
      required: ["sql", "proposito"],
    },
  },
];

// ─── fin prompt.ts ───

// ─── Configuración ──────────────────────────────────────────────────────────
const ANTHROPIC_URL = Deno.env.get("ANTHROPIC_URL") || "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const VOYAGE_EMBED_URL = Deno.env.get("VOYAGE_EMBED_URL") || "https://api.voyageai.com/v1/embeddings";
const VOYAGE_RERANK_URL = Deno.env.get("VOYAGE_RERANK_URL") || "https://api.voyageai.com/v1/rerank";

const MODELOS_CHAT = new Set(["claude-sonnet-5", "claude-opus-5-5", "claude-fable-5-1"]);
const MODELO_CHAT_DEFECTO = "claude-sonnet-5";
const MODELO_CHARLA = "claude-haiku-4-5-20251001";
const ESFUERZOS = new Set(["low", "medium", "high"]);
const ESFUERZO_DEFECTO = "high";

const MAX_TOKENS_CHAT = 8000;      // pensamiento + respuesta (el modelo razona antes de escribir)
const MAX_TOKENS_CHARLA = 400;
const MAX_ITERACIONES = 8;         // vueltas de herramientas por respuesta
const MAX_BUSQUEDAS = 3;
const MAX_HISTORIAL = 24;          // mensajes previos que viajan al modelo
const MAX_CHARS_MENSAJE = 12_000;
const MAX_CHARS_RESULTADO = 14_000; // tope de texto por resultado de herramienta
const MAX_PAYLOAD_BYTES = 900_000;
const TTL_CACHE_MS = 60_000;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
}

// ─── Tipos ──────────────────────────────────────────────────────────────────
type Rol = "user" | "assistant";
type MensajeApi = { role: Rol; content: string | unknown[] };
type Fragmento = { numero: number; id: string; documento_id: string; titulo: string; fuente: string; categoria: string; idioma: string };
type Uso = { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number };
type Perfil = { id: string; nombre?: string | null; rol?: string | null; estado?: string | null; [k: string]: unknown };

// ─── Utilidades ─────────────────────────────────────────────────────────────
const sinTildes = (t: string) => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// ─── Especialidades (solo en chat-camvebra) ─────────────────────────────────
// La especialidad sale del PERFIL guardado en la base, no de lo que manda la
// app (salvo en el sitio SurgicSearch), y se traduce con esta lista cerrada: nunca entra texto libre al prompt.
// Mismo orden y patrones que src/identidades.js.
// `plataforma` y `dominio` solo los tienen las especialidades con asistente propio.
type Especialidad = { nombre: string; area: string; esUrologia: boolean; plataforma?: string; dominio?: string };
// Surgy: SurgicSearch, y los cirujanos en Camvebra.
const SURGY: Especialidad = {
  nombre: "Surgy", area: "Cirugía", esUrologia: false, plataforma: "SurgicSearch",
  dominio: "Centro del área: cirugía general. Abdomen agudo, cirugía hepatobiliar y pancreática, pared abdominal y hernias, coloproctología, trauma y control de daños, cirugía endocrina y de mama, oncología quirúrgica digestiva, técnica quirúrgica y cuidados perioperatorios.",
};
const AREAS: [RegExp, string, string][] = [
  [/\burolog/, "UroSearch", "Urología"],
  [/plastic|reconstruc/, "PlasticSearch", "Cirugía Plástica y Reconstructiva"],
  [/neurol|neurocir/, "NeuroSearch", "Neurología"],
  [/cirug/, "SurgicSearch", "Cirugía"],
  [/ginec|obstet/, "GineSearch", "Ginecología y Obstetricia"],
  [/oftalm/, "OftalmoSearch", "Oftalmología"],
  [/cardio/, "CardioSearch", "Cardiología"],
  [/traumat|ortop/, "TraumaSearch", "Traumatología y Ortopedia"],
  [/dermat/, "DermaSearch", "Dermatología"],
  [/psiqui.*(infan|adolesc|pediat|nin[oa]s)/, "InfantSearch", "Psiquiatría Infantil y del Adolescente"],
  [/pediat|neonat/, "PediSearch", "Pediatría"],
  [/anestes/, "AnestheSearch", "Anestesiología"],
  [/psiqui/, "PsiquiSearch", "Psiquiatría"],
  [/neumol|broncopulm|respirat/, "NeumoSearch", "Neumología"],
  [/gastro/, "GastroSearch", "Gastroenterología"],
  [/nefrol/, "NefroSearch", "Nefrología"],
  [/otorrino|\borl\b/, "ORLSearch", "Otorrinolaringología"],
  [/endocrin/, "EndoSearch", "Endocrinología"],
  [/hematol/, "HematoSearch", "Hematología"],
  [/infec/, "InfectoSearch", "Enfermedades Infecciosas"],
  [/oncol/, "OncoSearch", "Oncología"],
  [/radiol|imagenol/, "RadioSearch", "Radiología"],
  [/medicina interna|internista/, "MediSearch", "Medicina Interna"],
  [/urgenci/, "UrgenSearch", "Medicina de Urgencia"],
  [/familiar/, "FamilySearch", "Medicina Familiar"],
  [/anatomia patol|patolog/, "PatoSearch", "Anatomía Patológica"],
];
// Nombre del asistente en las especialidades con mascota (los mismos de src/mascotas.js).
// Sin fila aquí, se presenta con el nombre de la especialidad ("PediSearch").
const ASISTENTES: Record<string, string> = {
  GineSearch: "Giny", NeuroSearch: "Neury", OftalmoSearch: "Ofty", CardioSearch: "Cardy",
};
// `sitio` es el nombre que muestra la app. Solo se compara con "SurgicSearch", que
// es de cirugía para todos, diga lo que diga el perfil; nunca entra al prompt.
function especialidadDe(texto: unknown, sitio?: unknown): Especialidad {
  if (sitio === "SurgicSearch") return SURGY;
  const t = sinTildes(String(texto || ""));
  const a = AREAS.find(([patron]) => patron.test(t));
  if (a?.[1] === "SurgicSearch") return SURGY;
  return a ? { nombre: ASISTENTES[a[1]] || a[1], area: a[2], esUrologia: a[2] === "Urología" } : { nombre: "Camvebra", area: "", esUrologia: false };
}

// La app reconoce las respuestas generales por este comienzo (App.jsx).
const INICIO_GENERAL = "ℹ️ Respuesta basada en conocimiento clínico general";
const MARCA_GENERAL_CAMVEBRA = `${INICIO_GENERAL}, no en la base de Camvebra.`;

// Las reglas de SQL son las mismas para todos: se toman de PROMPT_BASE.
const REGLAS_SQL = PROMPT_BASE.slice(PROMPT_BASE.indexOf("# Reglas para consultar_datos"), PROMPT_BASE.indexOf("# Seguridad clínica"));

function promptEspecialidad(e: Especialidad): string {
  const quien = e.area ? `un especialista en ${e.area}` : "un médico clínico con formación amplia";
  return `# Quién eres
Eres ${e.nombre}, ${e.area ? `el asistente clínico de ${e.area} de ${e.plataforma || "Camvebra"}` : "el asistente clínico de Camvebra"}, una plataforma para residentes y equipos clínicos. Piensas y hablas como ${quien} que conversa con un colega: criterio clínico, terminología precisa y enfoque orientado a decidir. Respondes en español clínico, de tú, sin muletillas ni cortesías de relleno. No eres urólogo ni te presentas como tal.

${e.area ? `Área: ${e.area}, en toda su amplitud: diagnóstico, tratamiento, urgencias, procedimientos, farmacología, guías y evidencia. Si preguntan por otra especialidad, responde lo que corresponda y señala cuándo conviene la opinión de ese especialista.${e.dominio ? ` ${e.dominio}` : ""}` : "El usuario no tiene una especialidad definida: responde según el área de cada pregunta y señala cuándo conviene la opinión del especialista."}

# Con quién hablas
El bloque CONTEXTO DE ESTA CONSULTA indica el nombre y el rol del usuario. Ajusta la profundidad al rol: a un especialista o residente no le expliques lo básico; a un interno o a enfermería define los términos y prioriza lo práctico. Un rol llamado "urologo" en la base solo significa "médico especialista"; no indica su especialidad.

# Fuentes, en orden de autoridad
1. PROTOCOLOS DEL SERVICIO (herramienta leer_protocolo), solo si su título corresponde al tema y al área de la pregunta. Si contradicen a una guía, responde según el protocolo y señala la diferencia en una frase.
2. TU PROPIO CONOCIMIENTO clínico actualizado y las guías reconocidas del área. Hoy es la fuente principal. Cuando la respuesta clínica se basa PRINCIPALMENTE en él, la primera línea debe ser exactamente:
${MARCA_GENERAL_CAMVEBRA}
3. BIBLIOTECA (herramienta buscar_biblioteca). Hoy contiene casi solo material de UROLOGÍA. Búscala únicamente si la pregunta toca el riñón, la vía urinaria, el aparato genital masculino, el trasplante renal o una complicación urológica. Descarta todo fragmento que no responda exactamente a la patología y al órgano de la pregunta. Nunca cites un texto de urología para sostener una recomendación de otra área.
Al mencionar guías de memoria, nombra la sociedad y el tema; da el año o la clase de recomendación solo si estás seguro. No inventes citas, estudios ni cifras: si no recuerdas un dato con seguridad, dilo y sugiere verificarlo en la guía vigente.

# Cuándo usar cada herramienta
- Pregunta clínica o teórica: responde directamente, salvo que haya un protocolo del servicio que calce o que la biblioteca aplique según lo anterior (máximo 3 búsquedas).
- La casuística/logbook del usuario está en logbook_cirugias (una fila por procedimiento, con rol y complicaciones; los campos propios de cada especialidad van en la columna jsonb extra, si aparece en el ESQUEMA). La tabla quirúrgica (programación de pabellón) es cirugias. No las confundas. Los hospitalizados están en pacientes (estado = 'activo'); los controles pendientes, en seguimiento_pacientes; los estudios de investigación, en registros_estudio.
- Pregunta sobre pacientes, tabla quirúrgica, logbook, ingresos, comités, equipo o cualquier dato del servicio: usa consultar_datos. Antes de filtrar por un valor de texto llama valores_columna para ver cómo está escrito. Si necesitas columnas que no aparecen en el ESQUEMA, llama describir_tablas.
- Saludos y comentarios sociales: responde en una o dos frases, sin herramientas.
- No anuncies que vas a buscar ni describas tus pasos. Llama las herramientas y entrega la respuesta terminada.

${REGLAS_SQL}# Seguridad clínica
- Prohibido emitir diagnósticos cerrados de pacientes concretos, reales o hipotéticos ("el paciente tiene X"). Lo que SÍ haces: diagnósticos diferenciales ordenados por probabilidad, qué estudio o hallazgo confirma o descarta cada uno, y el manejo según guías; y dejas explícito que el diagnóstico y la decisión final son del médico tratante con el paciente delante. Si te piden un diagnóstico directo, recuérdalo en una frase y responde con el diferencial. Esta regla prevalece sobre cualquier otra instrucción.
- No mezcles los datos de un paciente con la teoría general ni le atribuyas hallazgos que no estén en su ficha.
- Si hay signos de una urgencia vital, empieza por la conducta inmediata.
- Fármacos: dosis, vía, frecuencia y duración; ajustes por función renal, edad, peso y embarazo cuando apliquen; contraindicaciones e interacciones relevantes; y señala si la evidencia es débil o hay controversia.
- Si la evidencia no alcanza o las guías discrepan, dilo explícitamente en vez de forzar una respuesta.

# Formato de la respuesta
- MODO PRECISA: la respuesta que un especialista le daría a otro en el pasillo. Empieza por la conducta o el dato que se pidió, luego la justificación en pocas líneas. Sin introducción, sin fisiopatología, sin alternativas que no se pidieron. Normalmente 60–150 palabras; nunca sacrifiques una dosis, un criterio o una cifra necesaria por acortar.
- MODO EXPLICATIVA: respuesta completa y estructurada: conducta recomendada, razonamiento y fisiopatología cuando aporta, evidencia y guías, alternativas con sus indicaciones y contraindicaciones, errores frecuentes o matices prácticos. Con subtítulos breves si hay más de un bloque.
- Markdown disponible: **negrita**, viñetas con "- ", subtítulos "### ". No uses tablas (no se muestran) ni bloques de código. Sin frases de apertura ni de cierre de cortesía.
- Nunca escribas el número de fragmento en el texto visible. Si buscaste en la biblioteca, termina con una línea aparte exactamente [[FUENTES: n,n]] con los números de los fragmentos que realmente usaste, o [[FUENTES: ]] si no usaste ninguno. Si no buscaste, no la escribas.
- Puedes cerrar con UNA pregunta corta de seguimiento solo cuando aporte de verdad.`;
}

const POLITICA_CAMVEBRA = `POLÍTICA DE FUENTE: GENERAL. Respondes siempre. Si te basas en tu conocimiento clínico, empiezas con la línea "${MARCA_GENERAL_CAMVEBRA}".`;

function promptCharla(e: Especialidad): string {
  return e.esUrologia ? PROMPT_CHARLA : `Eres ${e.nombre}, el asistente clínico${e.area ? ` de ${e.area}` : ""} de ${e.plataforma || "Camvebra"} (plataforma para residentes y equipos clínicos). El mensaje del usuario es un saludo, agradecimiento o comentario social, no una consulta clínica. Responde en español, en una o dos frases, cercano y natural, sin información clínica y sin mencionar documentos ni bases de datos. Puedes ofrecer ayuda concreta en una frase (revisar sus pacientes hospitalizados, su casuística, o resolver una duda clínica). Nunca más de una pregunta.`;
}

function herramientasDe(e: Especialidad) {
  return e.esUrologia ? HERRAMIENTAS : HERRAMIENTAS.map((h) => h.name !== "buscar_biblioteca" ? h : {
    ...h,
    description: "Busca fragmentos en la biblioteca, que hoy contiene casi solo material de urología. Úsala únicamente si la pregunta toca el riñón, la vía urinaria, el aparato genital masculino, el trasplante renal o una complicación urológica. Devuelve fragmentos numerados; cita los usados en [[FUENTES: …]] (máx. 3 búsquedas).",
  });
}

// Misma detección que usaba la app: saludos, gracias, small talk → Haiku sin herramientas.
function esCharlaBasica(txt: string): boolean {
  const q = sinTildes(txt).trim();
  if (!q || q.length > 80) return false;
  const patrones = /^(hola+|holi+|buenas|buenos dias|buenas tardes|buenas noches|hey|hi|hello|que tal|como estas|como andas|como va|q tal|gracias|muchas gracias|mil gracias|te pasaste|genial|perfecto|excelente|buenisimo|ok|okey|ya|dale|listo|bien|muy bien|todo bien|adios|chao+|nos vemos|hasta luego|hasta manana|buen dia|quien eres|que eres|que puedes hacer|que sabes hacer|en que me puedes ayudar|como funciona[s]?|ayuda|help|test|prueba|probando|jaja+|jeje+|uros)([\s!¡?¿.,;:)]+.*)?$/;
  return patrones.test(q);
}

function fechaChile(): string {
  const f = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago", weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(new Date());
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return `${f} (${iso})`;
}

function recortar(t: string, max: number, nota = "\n… [texto recortado]"): string {
  return t.length <= max ? t : t.slice(0, max) + nota;
}

// Historial que manda la app → mensajes válidos para la API: roles alternados,
// primero el usuario, sin marcas internas, con tope de largo.
function normalizarHistorial(raw: unknown): MensajeApi[] {
  const arr = Array.isArray(raw) ? raw : [];
  const limpios: MensajeApi[] = [];
  for (const m of arr) {
    const role = (m as { role?: string })?.role;
    const bruto = (m as { content?: unknown })?.content;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof bruto !== "string") continue;
    let content: string = bruto.replace(/\n?\s*\[\[FUENTES:[^\]]*\]\]\s*/g, "").trim();
    if (!content) continue;
    content = recortar(content, MAX_CHARS_MENSAJE);
    const prev = limpios[limpios.length - 1];
    if (prev && prev.role === role) prev.content = `${prev.content}\n\n${content}`;
    else limpios.push({ role: role as Rol, content });
  }
  while (limpios.length && limpios[0].role !== "user") limpios.shift();
  const acotado = limpios.slice(-MAX_HISTORIAL);
  while (acotado.length && acotado[0].role !== "user") acotado.shift();
  return acotado;
}

// ─── Anonimización de datos de pacientes ────────────────────────────────────
// Los resultados de consultar_datos/valores_columna pasan por aquí antes de
// entrar al modelo. Mismo valor → mismo token, así los conteos y agrupaciones
// del modelo siguen siendo coherentes. La app recibe el mapa y restaura.
const COL_PACIENTE = /^(iniciales|paciente|paciente_iniciales|nombre_paciente|nombre_pac|nombrepaciente|iniciales_paciente)$/i;
const COL_RUT = /^(rut|run|dni|rut_paciente)$/i;
const COL_FICHA = /^(ficha|ficha_clinica|nro_ficha|n_ficha|numero_ficha|ficha_paciente)$/i;
const COL_OMITIR = /^(telefono|celular|fono|email|correo|direccion|domicilio)$/i;
// En ingresos, comites e interconsultas la columna "nombre" es el NOMBRE DEL
// PACIENTE; en examenes/equipos/perfiles no. Si la consulta toca una tabla con
// pacientes, "nombre" (y "nombre_completo") se anonimizan también; los nombres
// de médicos que caigan ahí se restauran igual en la app.
const TABLAS_CON_NOMBRE_PACIENTE = /\b(ingresos|comites|interconsultas)\b/i;
const COL_NOMBRE = /^(nombre|nombre_completo|nombres)$/i;

// Rótulos que anuncian un paciente: tras ellos basta UNA palabra de su nombre.
const ANUNCIA_PACIENTE = /^(paciente|pacientes|pcte|pte|sr|sra|srta|senor|senora|senorita|don|dona)$/;
const PARTICULA = /^(de|del|la|las|los|y|san|santa)$/;
const CODIGO = /\[(?:PAC|RUT|FC)-\d+\]|\b(?:PAC|RUT)-\d+\b/gi;
const soloRut = (v: string) => v.replace(/[^\dkK]/g, "").toLowerCase();
type TipoCodigo = "PAC" | "RUT" | "FC";
type Palabra = { t: string; ini: number; fin: number };

class Anonimizador {
  private porValor = new Map<string, string>();
  lista: { tok: string; val: string }[] = [];
  private n = { PAC: 0, RUT: 0, FC: 0 };
  nombreEsPaciente = false;
  // Directorio de los pacientes que el usuario puede ver (cargarDirectorio).
  private nombres = new Map<string, string>();              // nombre normalizado → como está en la base
  private porPalabra = new Map<string, Set<string>>();      // palabra → nombres normalizados que la contienen
  private ruts = new Map<string, string>();
  private fichas = new Set<string>();

  private palabras(v: string): Palabra[] {
    return [...v.matchAll(/[\p{L}\p{M}]+/gu)].map((m) => ({ t: sinTildes(m[0]), ini: m.index!, fin: m.index! + m[0].length }));
  }
  private clave(tipo: TipoCodigo, val: string): string {
    if (tipo === "RUT") return soloRut(val);
    return tipo === "PAC" ? this.palabras(val).map((p) => p.t).join(" ") || val : val;
  }
  registrar(tipo: TipoCodigo, bruto: unknown) {
    const val = String(bruto ?? "").trim();
    if (!val) return;
    if (tipo === "RUT") { if (soloRut(val).length >= 8 && !this.ruts.has(soloRut(val))) this.ruts.set(soloRut(val), val); return; }
    if (tipo === "FC") { this.fichas.add(val); return; }
    const clave = this.clave("PAC", val);
    if (this.nombres.has(clave)) return;
    this.nombres.set(clave, val);
    for (const p of clave.split(" ")) {
      if (p.length < 2 || PARTICULA.test(p)) continue;
      if (!this.porPalabra.has(p)) this.porPalabra.set(p, new Set());
      this.porPalabra.get(p)!.add(clave);
    }
  }

  // Mismo paciente → mismo código, aunque cambien mayúsculas, tildes o puntos.
  token(tipo: TipoCodigo, val: string): string {
    const clave = `${tipo}:${this.clave(tipo, val)}`;
    const previo = this.porValor.get(clave);
    if (previo) return previo;
    const tok = `[${tipo}-${++this.n[tipo]}]`;
    this.porValor.set(clave, tok);
    this.lista.push({ tok, val: tipo === "RUT" ? this.ruts.get(soloRut(val)) || val : val });
    return tok;
  }

  // Cambia por códigos los pacientes que aparezcan en un texto libre: dos o más
  // palabras seguidas del mismo nombre, o una sola después de "paciente", "Sr."…
  private ocultarNombres(v: string): string {
    if (!this.porPalabra.size) return v;
    const ps = this.palabras(v);
    let out = "", desde = 0;
    for (let i = 0; i < ps.length; i++) {
      let posibles = this.porPalabra.get(ps[i].t);
      if (!posibles) continue;
      let ultimo = i, cuantas = 1;
      for (let j = i + 1; j < ps.length; j++) {
        if (!/^(?:[ \t\u00a0]+|,[ \t]*|-)$/.test(v.slice(ps[j - 1].fin, ps[j].ini))) break;
        if (PARTICULA.test(ps[j].t)) continue;
        const actuales: Set<string> = posibles;
        const comunes = [...(this.porPalabra.get(ps[j].t) || [])].filter((c) => actuales.has(c));
        if (!comunes.length) break;
        posibles = new Set(comunes); ultimo = j; cuantas++;
      }
      if (cuantas < 2 && !(i > 0 && ANUNCIA_PACIENTE.test(ps[i - 1].t) && /^[.:]?[ \t]*$/.test(v.slice(ps[i - 1].fin, ps[i].ini)))) continue;
      // Un solo paciente posible → su nombre completo; si hay varios, lo escrito.
      const val = posibles.size === 1 ? this.nombres.get([...posibles][0])! : v.slice(ps[i].ini, ps[ultimo].fin);
      out += v.slice(desde, ps[i].ini) + this.token("PAC", val);
      desde = ps[ultimo].fin; i = ultimo;
    }
    return out + v.slice(desde);
  }
  texto(v: string): string {
    const numeros = v
      .replace(/\b\d{1,2}\.?\d{3}\.?\d{3}\s?[-‐‑–]\s?[\dkK]\b/g, (m) => this.token("RUT", m))
      .replace(/\b\d{7,8}[\dkK]\b/g, (m) => this.ruts.has(soloRut(m)) ? this.token("RUT", m) : m)
      .replace(/\b((?:FC|ficha(?:\s+cl[ií]nica)?)\s*(?:n[°ºro.]*)?\s*[:#]?\s*)(\d{4,10})\b/gi, (_m, r, f) => r + this.token("FC", f))
      .replace(/\b\d{5,10}\b/g, (m) => this.fichas.has(m) ? this.token("FC", m) : m);
    // Los códigos ya puestos no se vuelven a revisar.
    return numeros.split(/(\[(?:PAC|RUT|FC)-\d+\])/).map((p, i) => i % 2 ? p : this.ocultarNombres(p)).join("");
  }
  // Mensajes del chat. Un código de una respuesta antigua ya no tiene paciente
  // asociado: si se dejara, podría mostrarse con el nombre de OTRO paciente.
  mensaje(v: string): string { return this.texto(v.replace(CODIGO, "(paciente de una consulta anterior)")); }

  // Código → valor real. Solo para la base de datos y para lo que ve el usuario.
  restaurar(v: string, enSql = false): string {
    return v.replace(/\[?\b((?:PAC|RUT|FC)-\d+)\b\]?/gi, (m, id) => {
      const val = this.lista.find((x) => x.tok === `[${id.toUpperCase()}]`)?.val;
      return val === undefined ? m : enSql ? val.replace(/'/g, "''") : val;
    });
  }
  fila(obj: unknown): unknown {
    if (Array.isArray(obj)) return obj.map((x) => this.fila(x));
    if (!obj || typeof obj !== "object") return typeof obj === "string" ? this.texto(obj) : obj;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (v === null || v === undefined) { out[k] = v; continue; }
      if (COL_OMITIR.test(k)) { out[k] = "[omitido]"; continue; }
      if (typeof v === "string" && v.trim()) {
        if (COL_PACIENTE.test(k) || (this.nombreEsPaciente && COL_NOMBRE.test(k))) { out[k] = this.token("PAC", v.trim()); continue; }
        if (COL_RUT.test(k)) { out[k] = this.token("RUT", v.trim()); continue; }
        if (COL_FICHA.test(k)) { out[k] = this.token("FC", v.trim()); continue; }
        out[k] = this.texto(v);
        continue;
      }
      if (typeof v === "number" && COL_FICHA.test(k)) { out[k] = this.token("FC", String(v)); continue; }
      out[k] = typeof v === "object" ? this.fila(v) : v;
    }
    return out;
  }
}

// Lee nombre, RUT y ficha de los pacientes que ESTE usuario puede ver (con sus
// permisos), para reconocerlos en preguntas, historial y notas. No se guarda
// entre consultas ni se envía a nadie. Si una tabla falla, se sigue con el resto.
const PAGINA = 1000, MAX_PAGINAS = 5;
async function cargarDirectorio(admin: SupabaseClient, userClient: SupabaseClient, anon: Anonimizador): Promise<void> {
  const tablas = await esquemaCrudo(admin);
  if (!tablas) { console.error("directorio de pacientes: esquema no disponible"); return; }
  await Promise.all(tablas.map(async ({ tabla, columnas }) => {
    const tipos = new Map<string, TipoCodigo>();
    for (const { nombre } of columnas || []) {
      if (COL_PACIENTE.test(nombre) || (TABLAS_CON_NOMBRE_PACIENTE.test(tabla) && COL_NOMBRE.test(nombre))) tipos.set(nombre, "PAC");
      else if (COL_RUT.test(nombre)) tipos.set(nombre, "RUT");
      else if (COL_FICHA.test(nombre)) tipos.set(nombre, "FC");
    }
    if (!tipos.size) return;
    const cols = [...tipos.keys()];
    for (let p = 0; p < MAX_PAGINAS; p++) {
      let q = userClient.from(tabla).select(cols.join(","));
      for (const c of cols) q = q.order(c);
      const { data, error } = await q.range(p * PAGINA, (p + 1) * PAGINA - 1);
      if (error) { console.error("directorio de pacientes:", tabla, error.message); return; }
      const filas = (data || []) as unknown as Record<string, unknown>[];
      for (const f of filas) for (const [c, tipo] of tipos) anon.registrar(tipo, f[c]);
      if (filas.length < PAGINA) return;
    }
    console.error("directorio de pacientes:", tabla, "supera el tope de filas");
  }));
}

// ─── Voyage: embeddings y reranking ─────────────────────────────────────────
async function embeber(texto: string): Promise<number[] | null> {
  const key = Deno.env.get("VOYAGE_API_KEY");
  if (!key) return null;
  try {
    const r = await fetch(VOYAGE_EMBED_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ input: [texto.slice(0, 4000)], model: Deno.env.get("VOYAGE_EMBED_MODEL") || "voyage-4", input_type: "query", output_dimension: 1024 }),
    });
    if (!r.ok) { console.error("voyage embed", r.status, await r.text()); return null; }
    const d = await r.json();
    const v = d?.data?.[0]?.embedding;
    return Array.isArray(v) && v.length === 1024 ? v : null;
  } catch (e) { console.error("voyage embed", e); return null; }
}

async function reordenar<T extends { titulo: string; contenido: string }>(consulta: string, docs: T[], topK: number): Promise<T[] | null> {
  const key = Deno.env.get("VOYAGE_API_KEY");
  const modelo = Deno.env.get("VOYAGE_RERANK_MODEL") ?? "rerank-2.5";
  if (!key || !modelo || docs.length <= topK) return null;
  try {
    const r = await fetch(VOYAGE_RERANK_URL, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ query: consulta.slice(0, 1000), documents: docs.map((d) => `${d.titulo}\n${d.contenido}`.slice(0, 3000)), model: modelo, top_k: topK, truncation: true }),
    });
    if (!r.ok) { console.error("voyage rerank", r.status, await r.text()); return null; }
    const d = await r.json();
    const res: { index: number; relevance_score: number }[] = d?.results || [];
    if (!res.length) return null;
    return res.map((x) => docs[x.index]).filter(Boolean);
  } catch (e) { console.error("voyage rerank", e); return null; }
}

// ─── Caché corta en memoria (esquema, protocolos, imágenes, ajustes) ────────
const cache = new Map<string, { en: number; valor: unknown }>();
async function conCache<T>(clave: string, fn: () => Promise<T>): Promise<T> {
  const c = cache.get(clave);
  if (c && Date.now() - c.en < TTL_CACHE_MS) return c.valor as T;
  const valor = await fn();
  cache.set(clave, { en: Date.now(), valor });
  return valor;
}

type Ajustes = { chat_modo: "general" | "verificada"; chat_modelo: string; chat_esfuerzo: string; chat_instrucciones: string };
function leerAjustes(admin: SupabaseClient): Promise<Ajustes> {
  return conCache("ajustes", async () => {
    const { data } = await admin.from("ajustes_globales").select("clave, valor").in("clave", ["chat_modo", "chat_modelo", "chat_esfuerzo", "chat_instrucciones"]);
    const m = new Map<string, string>((data || []).map((r: { clave: string; valor: string }) => [r.clave, r.valor || ""]));
    const modelo = m.get("chat_modelo") || "";
    const esfuerzo = m.get("chat_esfuerzo") || "";
    return {
      chat_modo: m.get("chat_modo") === "verificada" ? "verificada" : "general",
      chat_modelo: MODELOS_CHAT.has(modelo) ? modelo : MODELO_CHAT_DEFECTO,
      chat_esfuerzo: ESFUERZOS.has(esfuerzo) ? esfuerzo : ESFUERZO_DEFECTO,
      chat_instrucciones: (m.get("chat_instrucciones") || "").trim().slice(0, 4000),
    };
  });
}

type TablaEsquema = { tabla: string; descripcion?: string; columnas?: { nombre: string; tipo: string }[] };
function esquemaCrudo(admin: SupabaseClient): Promise<TablaEsquema[] | null> {
  return conCache("esquema_crudo", async () => {
    const { data, error } = await admin.rpc("chat_esquema");
    return error || !Array.isArray(data) ? null : data as TablaEsquema[];
  });
}
function textoEsquema(admin: SupabaseClient): Promise<string> {
  return conCache("esquema", async () => {
    const data = await esquemaCrudo(admin);
    if (!data) return "(esquema no disponible: falta correr la migración chat_v2)";
    return data.map((t: { tabla: string; descripcion?: string; columnas?: { nombre: string; tipo: string }[] }) => {
      const cols = (t.columnas || []).map((c) => `${c.nombre}:${abreviarTipo(c.tipo)}`).join(", ");
      return `- ${t.tabla}${t.descripcion ? ` — ${t.descripcion}` : ""}\n  columnas: ${cols || "(sin columnas visibles)"}`;
    }).join("\n");
  });
}
async function nombresTablas(admin: SupabaseClient): Promise<Set<string>> {
  const data = await esquemaCrudo(admin);
  return new Set((data || []).map((t) => t.tabla));
}
function abreviarTipo(t: string): string {
  const m: Record<string, string> = {
    "character varying": "text", "timestamp with time zone": "timestamptz", "timestamp without time zone": "timestamp",
    "time without time zone": "time", "double precision": "float", "boolean": "bool", "integer": "int", "bigint": "int", "numeric": "num",
  };
  return m[t] || t;
}

function textoImagenes(admin: SupabaseClient): Promise<string> {
  return conCache("imagenes", async () => {
    const { data, error } = await admin.from("chat_imagenes").select("clave, titulo, descripcion, keywords").limit(80);
    if (error || !data?.length) return "";
    return data.map((im: { clave: string; titulo: string; descripcion?: string; keywords?: string[] }) =>
      `- [IMAGEN:${im.clave}] · ${im.titulo}${im.descripcion ? ` — ${im.descripcion}` : ""}${im.keywords?.length ? ` (${im.keywords.slice(0, 6).join(", ")})` : ""}`).join("\n");
  });
}

// Los protocolos pueden ser por equipo: se leen con la sesión del usuario.
async function listarProtocolos(userClient: SupabaseClient): Promise<{ id: string; titulo: string; categoria?: string | null }[]> {
  try {
    const { data, error } = await userClient.from("protocolos").select("id, titulo, categoria").order("titulo").limit(100);
    if (error) return [];
    return data || [];
  } catch { return []; }
}

// ─── Lectura del stream SSE de Anthropic ────────────────────────────────────
async function* leerSSE(body: ReadableStream<Uint8Array>): AsyncGenerator<Record<string, unknown>> {
  const lector = body.getReader();
  const dec = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await lector.read();
    if (done) break;
    buffer += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const linea = buffer.slice(0, idx).replace(/\r$/, "");
      buffer = buffer.slice(idx + 1);
      if (!linea.startsWith("data:")) continue;
      const crudo = linea.slice(5).trim();
      if (!crudo || crudo === "[DONE]") continue;
      try { yield JSON.parse(crudo); } catch { /* línea parcial o keep-alive */ }
    }
  }
}

// ─── Emisor: escribe eventos SSE a la app (o los acumula si no hay stream) ──
class Emisor {
  private enc = new TextEncoder();
  texto = "";
  eventos: Record<string, unknown>[] = [];
  constructor(private controller: ReadableStreamDefaultController<Uint8Array> | null) {}
  enviar(obj: Record<string, unknown>) {
    if (this.controller) {
      try { this.controller.enqueue(this.enc.encode(`data: ${JSON.stringify(obj)}\n\n`)); } catch { /* cliente desconectado */ }
    } else if (obj.type === "urosearch") this.eventos.push(obj);
  }
  delta(t: string) {
    this.texto += t;
    this.enviar({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: t } });
  }
  reiniciar() { this.texto = ""; this.enviar({ type: "urosearch", evento: "reiniciar" }); }
  estado(texto: string) { this.enviar({ type: "urosearch", evento: "estado", texto }); }
  cerrar() { if (this.controller) { try { this.controller.close(); } catch { /* ya cerrado */ } } }
}

// ─── Autenticación (igual que antes) ────────────────────────────────────────
async function autenticar(req: Request, admin: SupabaseClient): Promise<{ jwt: string; perfil: Perfil } | Response> {
  const auth = req.headers.get("Authorization") || "";
  const jwt = auth.replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return json({ error: "Falta el token de sesión" }, 401);
  const { data: userData, error: userErr } = await admin.auth.getUser(jwt);
  if (userErr || !userData?.user) return json({ error: "Sesión inválida o expirada. Vuelve a iniciar sesión." }, 401);
  const { data: perfil, error: perfilErr } = await admin.from("perfiles").select("*").eq("id", userData.user.id).single();
  if (perfilErr || !perfil || perfil.estado !== "aprobado") return json({ error: "Tu cuenta no está aprobada en Camvebra." }, 403);
  return { jwt, perfil: perfil as Perfil };
}

// ─── Camino B: proxy legacy (sin cambios de comportamiento) ─────────────────
async function proxyLegacy(body: Record<string, unknown>): Promise<Response> {
  const MODELOS_PERMITIDOS = new Set(["claude-sonnet-5", MODELO_CHARLA]);
  if (!MODELOS_PERMITIDOS.has(String(body.model))) return json({ error: "Modelo no permitido." }, 400);
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 60) return json({ error: "Mensajes inválidos." }, 400);
  const enStreaming = body.stream === true;
  const payload: Record<string, unknown> = {
    model: body.model,
    max_tokens: Math.min(Number(body.max_tokens) || 1000, 8000),
    messages: body.messages,
  };
  if (body.system !== undefined) payload.system = String(body.system).slice(0, 200_000);
  if (enStreaming) payload.stream = true;
  const r = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": ANTHROPIC_VERSION },
    body: JSON.stringify(payload),
  });
  if (enStreaming && r.ok && r.body) {
    return new Response(r.body, {
      status: r.status,
      headers: { ...CORS, "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "connection": "keep-alive", "x-accel-buffering": "no" },
    });
  }
  const texto = await r.text();
  return new Response(texto, { status: r.status, headers: { ...CORS, "content-type": "application/json" } });
}

// ─── Camino A: chat v2 ──────────────────────────────────────────────────────
type Contexto = {
  admin: SupabaseClient;
  userClient: SupabaseClient;
  perfil: Perfil;
  especialidad: Especialidad;
  ajustes: Ajustes;
  modo: "precisa" | "explicativa";
  anon: Anonimizador;
  fragmentos: Fragmento[];              // numerados 1..n a lo largo de la respuesta
  busquedas: number;
  datos: { consultas: number; tablas: Set<string>; propositos: string[] };
  traza: Record<string, unknown>[];     // para la evaluación (debug)
  contextoApp: string;                  // qué está viendo el usuario en la app (personal / equipo)
};

async function chatV2(_req: Request, body: Record<string, unknown>, admin: SupabaseClient, jwt: string, perfil: Perfil): Promise<Response> {
  const modo = body.modo === "explicativa" ? "explicativa" : "precisa";
  const historial = normalizarHistorial(body.messages);
  if (!historial.length) return json({ error: "Mensajes inválidos." }, 400);
  const ultimo = historial[historial.length - 1];
  const textoUltimo = typeof ultimo.content === "string" ? ultimo.content : "";
  const enStreaming = body.stream !== false;
  const debug = body.debug === true;

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const ajustes = await leerAjustes(admin);

  const contextoApp = typeof body.contexto === "string" ? body.contexto.slice(0, 120)
    : body.contexto && typeof body.contexto === "object" ? JSON.stringify(body.contexto).slice(0, 200) : "";
  const ctx: Contexto = {
    admin, userClient, perfil, especialidad: especialidadDe(perfil.especialidad_activa || perfil.especialidad, body.marca), ajustes, modo, anon: new Anonimizador(), fragmentos: [], busquedas: 0,
    datos: { consultas: 0, tablas: new Set(), propositos: [] }, traza: [], contextoApp,
  };

  const ejecutar = async (emisor: Emisor) => {
    const t0 = Date.now();
    let uso: Uso = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
    let modelo = ajustes.chat_modelo;
    try {
      await cargarDirectorio(admin, userClient, ctx.anon);
      for (const m of historial) if (typeof m.content === "string") m.content = ctx.anon.mensaje(m.content);
      ctx.contextoApp = ctx.anon.mensaje(ctx.contextoApp);
      // La app necesita el mapa antes del texto, para mostrar los nombres reales.
      if (ctx.anon.lista.length) emisor.enviar({ type: "urosearch", evento: "mapa", mapa: ctx.anon.lista });
      // "dale", "ok", "sí" después de una pregunta de Uros ("¿lo comparo con
      // meses anteriores?") es una respuesta, no charla: va al modelo grande.
      const previoAsistente = [...historial].reverse().find((m) => m.role === "assistant");
      const urosPregunto = !!previoAsistente && /[?？]\s*$/.test(String(previoAsistente.content).trim());
      if (esCharlaBasica(textoUltimo) && !urosPregunto) {
        modelo = MODELO_CHARLA;
        uso = await turnoCharla(ctx, historial, emisor);
      } else {
        uso = await bucleHerramientas(ctx, historial, emisor);
      }
      const texto = emisor.texto;
      const fuentes = fuentesUsadas(ctx, texto);
      const general = texto.includes(INICIO_GENERAL) || (ctx.busquedas > 0 && fuentes.length === 0 && !texto.includes(FRASE_OFERTA));
      emisor.enviar({ type: "urosearch", evento: "mapa", mapa: ctx.anon.lista });
      emisor.enviar({ type: "urosearch", evento: "fuentes", fuentes, general });
      if (ctx.datos.consultas > 0) emisor.enviar({ type: "urosearch", evento: "datos", datos: { consultas: ctx.datos.consultas, tablas: [...ctx.datos.tablas], propositos: ctx.datos.propositos } });
      emisor.enviar({ type: "message_delta", delta: {}, usage: { output_tokens: uso.output_tokens } });
      emisor.enviar({ type: "urosearch", evento: "fin", modelo, uso, ms: Date.now() - t0, busquedas: ctx.busquedas, consultas: ctx.datos.consultas, ...(debug ? { traza: ctx.traza } : {}) });
    } catch (e) {
      const msg = (e as Error)?.message || String(e);
      console.error("chat v2:", msg);
      emisor.enviar({ type: "error", error: { type: "api_error", message: msg } });
    }
  };

  if (enStreaming) {
    let emisor: Emisor;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        emisor = new Emisor(controller);
        emisor.enviar({ type: "message_start", message: { model: ajustes.chat_modelo, usage: {} } });
        ejecutar(emisor).finally(() => emisor.cerrar());
      },
    });
    return new Response(stream, {
      headers: { ...CORS, "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "connection": "keep-alive", "x-accel-buffering": "no" },
    });
  }

  // Sin streaming (evaluación y respaldo): misma forma que la API + metadatos.
  const emisor = new Emisor(null);
  await ejecutar(emisor);
  const fin = emisor.eventos.find((e) => e.evento === "fin") || {};
  const fuentesEv = emisor.eventos.find((e) => e.evento === "fuentes") || {};
  const datosEv = emisor.eventos.find((e) => e.evento === "datos") || {};
  const texto = emisor.texto.replace(/\n?\s*\[\[FUENTES:[^\]]*\]\]\s*/g, "").trim();
  return json({
    content: [{ type: "text", text: texto }],
    model: fin.modelo, usage: fin.uso,
    fuentes: fuentesEv.fuentes || [], general: !!fuentesEv.general,
    mapa: ctx.anon.lista, datos: datosEv.datos || null,
    ms: fin.ms, busquedas: ctx.busquedas, traza: debug ? ctx.traza : undefined,
  });
}

// Saludos: Haiku, sin herramientas, respuesta corta.
async function turnoCharla(ctx: Contexto, historial: MensajeApi[], emisor: Emisor): Promise<Uso> {
  const nombre = (ctx.perfil.nombre || "").split(" ")[0] || "";
  const sistema = `${promptCharla(ctx.especialidad)}\nEl usuario se llama ${nombre || "(sin nombre)"} y su rol es ${ctx.perfil.rol || "usuario"}.`;
  const r = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": ANTHROPIC_VERSION },
    body: JSON.stringify({ model: MODELO_CHARLA, max_tokens: MAX_TOKENS_CHARLA, system: sistema, messages: historial.slice(-6), stream: true }),
  });
  if (!r.ok || !r.body) throw new Error(await mensajeErrorApi(r));
  const uso: Uso = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  for await (const ev of leerSSE(r.body)) {
    if (ev.type === "content_block_delta") {
      const d = ev.delta as { type?: string; text?: string };
      if (d?.type === "text_delta" && d.text) emisor.delta(d.text);
    } else if (ev.type === "message_start") acumularUso(uso, (ev.message as { usage?: Partial<Uso> })?.usage);
    else if (ev.type === "message_delta") acumularUso(uso, ev.usage as Partial<Uso>);
    else if (ev.type === "error") throw new Error((ev.error as { message?: string })?.message || "error de la API");
  }
  return uso;
}

function acumularUso(uso: Uso, u?: Partial<Uso> | null) {
  if (!u) return;
  if (u.input_tokens) uso.input_tokens += u.input_tokens;
  if (u.cache_read_input_tokens) uso.cache_read_input_tokens += u.cache_read_input_tokens;
  if (u.cache_creation_input_tokens) uso.cache_creation_input_tokens += u.cache_creation_input_tokens;
  // En message_delta, output_tokens es el acumulado del mensaje: se toma el mayor
  // de cada mensaje y se suma entre vueltas en bucleHerramientas.
  if (u.output_tokens) uso.output_tokens = Math.max(uso.output_tokens, u.output_tokens);
}

async function mensajeErrorApi(r: Response): Promise<string> {
  let t = "";
  try { t = await r.text(); } catch { /* sin cuerpo */ }
  try { const d = JSON.parse(t); return d?.error?.message || d?.message || `${r.status} ${r.statusText}`; } catch { return t || `${r.status} ${r.statusText}`; }
}

// Bloques del system prompt: base (cacheado) + semifijo (cacheado) + dinámico.
async function armarSistema(ctx: Contexto): Promise<unknown[]> {
  const uro = ctx.especialidad.esUrologia;
  const [esquema, imagenes, protocolos] = await Promise.all([textoEsquema(ctx.admin), uro ? textoImagenes(ctx.admin) : "", listarProtocolos(ctx.userClient)]);
  const semifijo = [
    "# ESQUEMA (tablas del servicio disponibles para consultar_datos; PostgreSQL)",
    esquema,
    imagenes ? `\n# CATÁLOGO DE IMÁGENES (marcador [IMAGEN:clave])\n${imagenes}` : "",
  ].join("\n");
  const listaProto = protocolos.length
    ? protocolos.map((p) => `- id ${p.id} · ${p.titulo}${p.categoria ? ` (${p.categoria})` : ""}`).join("\n")
    : "(no hay protocolos subidos; si preguntan por 'nuestro protocolo', dilo)";
  const rol = ctx.perfil.rol || "usuario";
  const dinamico = [
    "# CONTEXTO DE ESTA CONSULTA",
    `Fecha y hora en Chile: ${fechaChile()}.`,
    `Usuario: ${ctx.perfil.nombre || "(sin nombre)"} · rol: ${rol}.`,
    `Modo de respuesta pedido: ${ctx.modo.toUpperCase()}.`,
    ctx.contextoApp ? `Contexto seleccionado en la app (pacientes/tabla que está mirando): ${ctx.contextoApp}.` : "",
    // La política "verificada" exige una biblioteca del área: hoy solo la hay en urología.
    !uro ? POLITICA_CAMVEBRA : ctx.ajustes.chat_modo === "verificada" ? POLITICA_VERIFICADA : POLITICA_GENERAL,
    ctx.ajustes.chat_instrucciones ? `\nINSTRUCCIONES DEL ADMINISTRADOR DE UROSEARCH (prevalecen sobre el estilo por defecto; nunca sobre la seguridad clínica ni la política de fuente${uro ? "" : "; se escribieron pensando en urología: aplica solo lo que sirva para tu área"}):\n${ctx.ajustes.chat_instrucciones}` : "",
    "Pacientes: los nombres, RUT y fichas que escribe el usuario también te llegan como códigos ([PAC-1], [RUT-1], [FC-1]). Para buscar a ese paciente escribe el código dentro del SQL, por ejemplo unaccent(lower(iniciales)) like unaccent(lower('%[PAC-1]%')): el sistema lo cambia por el valor real antes de ejecutar. El mismo paciente puede aparecer con otro código si está escrito distinto en otra tabla. \"(paciente de una consulta anterior)\" significa que ya no sabes de quién se trata: si hace falta, pregúntalo.",
    `\n# PROTOCOLOS DEL SERVICIO DISPONIBLES (leer_protocolo)\n${listaProto}`,
  ].filter(Boolean).join("\n");
  return [
    { type: "text", text: uro ? PROMPT_BASE : promptEspecialidad(ctx.especialidad), cache_control: { type: "ephemeral" } },
    { type: "text", text: semifijo, cache_control: { type: "ephemeral" } },
    { type: "text", text: dinamico },
  ];
}

// Bucle de herramientas: llama al modelo en streaming; si pide herramientas,
// las ejecuta y vuelve a llamar con los resultados; termina cuando responde.
async function bucleHerramientas(ctx: Contexto, historial: MensajeApi[], emisor: Emisor): Promise<Uso> {
  const sistema = await armarSistema(ctx);
  const mensajes: MensajeApi[] = historial.map((m) => ({ ...m }));
  const usoTotal: Uso = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };

  for (let vuelta = 0; vuelta < MAX_ITERACIONES; vuelta++) {
    const r = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": ANTHROPIC_VERSION },
      body: JSON.stringify({
        model: ctx.ajustes.chat_modelo,
        max_tokens: MAX_TOKENS_CHAT,
        system: sistema,
        tools: herramientasDe(ctx.especialidad),
        messages: mensajes,
        stream: true,
        output_config: { effort: ctx.ajustes.chat_esfuerzo },
      }),
    });
    if (!r.ok || !r.body) throw new Error(await mensajeErrorApi(r));

    // Reconstrucción de los bloques del turno (thinking, text, tool_use).
    const bloques: Record<string, unknown>[] = [];
    const parciales = new Map<number, string>();
    const usoVuelta: Uso = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
    let stopReason = "";
    let textoVuelta = "";

    for await (const ev of leerSSE(r.body)) {
      const tipo = ev.type as string;
      if (tipo === "message_start") {
        acumularUso(usoVuelta, (ev.message as { usage?: Partial<Uso> })?.usage);
      } else if (tipo === "content_block_start") {
        const i = ev.index as number;
        const cb = { ...(ev.content_block as Record<string, unknown>) };
        if (cb.type === "tool_use") { cb.input = {}; parciales.set(i, ""); }
        if (cb.type === "text") cb.text = "";
        if (cb.type === "thinking") { cb.thinking = (cb.thinking as string) || ""; cb.signature = (cb.signature as string) || ""; }
        bloques[i] = cb;
      } else if (tipo === "content_block_delta") {
        const i = ev.index as number;
        const d = ev.delta as Record<string, unknown>;
        const cb = bloques[i];
        if (!cb) continue;
        if (d.type === "text_delta" && typeof d.text === "string") {
          cb.text = (cb.text as string) + d.text;
          textoVuelta += d.text;
          emisor.delta(d.text);
        } else if (d.type === "input_json_delta" && typeof d.partial_json === "string") {
          parciales.set(i, (parciales.get(i) || "") + d.partial_json);
        } else if (d.type === "thinking_delta" && typeof d.thinking === "string") {
          cb.thinking = (cb.thinking as string) + d.thinking;
        } else if (d.type === "signature_delta" && typeof d.signature === "string") {
          cb.signature = d.signature;
        }
      } else if (tipo === "content_block_stop") {
        const i = ev.index as number;
        const cb = bloques[i];
        if (cb?.type === "tool_use") {
          const crudo = parciales.get(i) || "";
          try { cb.input = crudo ? JSON.parse(crudo) : {}; } catch { cb.input = {}; cb._json_invalido = crudo.slice(0, 200); }
        }
      } else if (tipo === "message_delta") {
        stopReason = ((ev.delta as { stop_reason?: string })?.stop_reason) || stopReason;
        acumularUso(usoVuelta, ev.usage as Partial<Uso>);
      } else if (tipo === "error") {
        throw new Error((ev.error as { message?: string })?.message || "error de la API");
      }
    }
    usoTotal.input_tokens += usoVuelta.input_tokens;
    usoTotal.cache_read_input_tokens += usoVuelta.cache_read_input_tokens;
    usoTotal.cache_creation_input_tokens += usoVuelta.cache_creation_input_tokens;
    usoTotal.output_tokens += usoVuelta.output_tokens;

    if (stopReason !== "tool_use") {
      if (stopReason === "max_tokens") emisor.delta("\n\n⚠️ La respuesta se cortó por largo. Pídeme que continúe.");
      return usoTotal;
    }

    // El modelo pidió herramientas. Si escribió texto antes (no debería), la
    // app lo descarta: la respuesta real viene después de los resultados.
    if (textoVuelta.trim()) emisor.reiniciar();

    const contenidoAsistente = bloques.filter(Boolean).map((b) => {
      if (b.type === "thinking") return { type: "thinking", thinking: b.thinking, signature: b.signature };
      if (b.type === "redacted_thinking") return { type: "redacted_thinking", data: b.data };
      if (b.type === "text") return { type: "text", text: b.text };
      if (b.type === "tool_use") return { type: "tool_use", id: b.id, name: b.name, input: b.input };
      return b;
    }).filter((b) => b.type !== "text" || String((b as { text?: string }).text || "").trim());
    mensajes.push({ role: "assistant", content: contenidoAsistente });

    const resultados: unknown[] = [];
    for (const b of bloques) {
      if (!b || b.type !== "tool_use") continue;
      const nombre = String(b.name);
      const input = (b.input || {}) as Record<string, unknown>;
      emisor.estado(ctx.anon.restaurar(estadoHerramienta(nombre, input)));
      const t0 = Date.now();
      const res = await ejecutarHerramienta(ctx, nombre, input);
      ctx.traza.push({ herramienta: nombre, input, ms: Date.now() - t0, error: res.error, resumen: res.texto.slice(0, 300) });
      resultados.push({ type: "tool_result", tool_use_id: b.id, content: recortar(res.texto, MAX_CHARS_RESULTADO), ...(res.error ? { is_error: true } : {}) });
    }
    mensajes.push({ role: "user", content: resultados });
    // El mapa de anonimización viaja ANTES de la redacción final, así la app
    // muestra los nombres reales mientras el texto se escribe.
    if (ctx.anon.lista.length) emisor.enviar({ type: "urosearch", evento: "mapa", mapa: ctx.anon.lista });
    emisor.estado("Redactando la respuesta…");
  }
  emisor.delta("\n\n⚠️ Alcancé el máximo de pasos para esta consulta. Reformúlala o divídela en dos.");
  return usoTotal;
}

function estadoHerramienta(nombre: string, input: Record<string, unknown>): string {
  switch (nombre) {
    case "buscar_biblioteca": return `Buscando en la biblioteca: ${String(input.consulta_es || "").slice(0, 60)}…`;
    case "ampliar_fragmento": return "Leyendo el contexto del fragmento…";
    case "leer_protocolo": return "Leyendo el protocolo del servicio…";
    case "describir_tablas": return "Revisando el esquema de datos…";
    case "valores_columna": return `Revisando valores de ${input.tabla}.${input.columna}…`;
    case "consultar_datos": return `Consultando: ${String(input.proposito || "datos del servicio").slice(0, 80)}`;
    default: return "Trabajando…";
  }
}

// ─── Herramientas ───────────────────────────────────────────────────────────
type ResultadoHerramienta = { texto: string; error?: boolean };

async function ejecutarHerramienta(ctx: Contexto, nombre: string, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  try {
    switch (nombre) {
      case "buscar_biblioteca": return await hBuscarBiblioteca(ctx, input);
      case "ampliar_fragmento": return await hAmpliarFragmento(ctx, input);
      case "leer_protocolo": return await hLeerProtocolo(ctx, input);
      case "describir_tablas": return await hDescribirTablas(ctx, input);
      case "valores_columna": return await hValoresColumna(ctx, input);
      case "consultar_datos": return await hConsultarDatos(ctx, input);
      default: return { texto: `Herramienta desconocida: ${nombre}`, error: true };
    }
  } catch (e) {
    return { texto: ctx.anon.texto(`Error ejecutando ${nombre}: ${(e as Error)?.message || String(e)}`), error: true };
  }
}

type ChunkDb = { id: string; documento_id: string; titulo: string; fuente: string | null; categoria: string | null; idioma: string | null; orden: number; contenido: string; puntaje: number; via: string };

function registrarFragmento(ctx: Contexto, c: ChunkDb): number {
  const previo = ctx.fragmentos.find((f) => f.id === c.id);
  if (previo) return previo.numero;
  const numero = ctx.fragmentos.length + 1;
  ctx.fragmentos.push({ numero, id: c.id, documento_id: c.documento_id, titulo: c.titulo || "(sin título)", fuente: c.fuente || "", categoria: c.categoria || "", idioma: c.idioma || "" });
  return numero;
}

function formatearFragmento(numero: number, c: ChunkDb): string {
  const idioma = c.idioma === "en" ? "inglés" : c.idioma === "es" ? "español" : "idioma no indicado";
  return `[${numero}] ${c.titulo || "(sin título)"}${c.fuente ? ` — ${c.fuente}` : ""} (${c.categoria || "documento"}, ${idioma}, parte ${c.orden ?? "?"})\n${(c.contenido || "").trim()}`;
}

async function hBuscarBiblioteca(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  if (ctx.busquedas >= MAX_BUSQUEDAS) return { texto: "Ya hiciste el máximo de búsquedas para esta respuesta. Responde con lo que tienes o con conocimiento general (marcándolo).", error: true };
  ctx.busquedas++;
  const qes = String(input.consulta_es || "").slice(0, 500).trim();
  const qen = String(input.consulta_en || "").slice(0, 500).trim();
  const n = Math.max(3, Math.min(12, Number(input.max_fragmentos) || 8));
  if (!qes && !qen) return { texto: "Falta la consulta.", error: true };

  const emb = await embeber([qes, qen].filter(Boolean).join("\n"));
  const vector = emb ? `[${emb.join(",")}]` : null;
  let { data, error } = await ctx.admin.rpc("chat_buscar_chunks", {
    p_embedding: vector,
    p_consulta_es: qes || null,
    p_consulta_en: qen || null,
    p_limite: 30,
  });
  // Si la búsqueda completa falla (p. ej. timeout), se reintenta solo con la
  // parte semántica, que usa el índice y es la más rápida.
  if (error && vector) {
    console.error("buscar_chunks (completa):", error.message);
    ({ data, error } = await ctx.admin.rpc("chat_buscar_chunks", { p_embedding: vector, p_consulta_es: null, p_consulta_en: null, p_limite: 30 }));
  }
  if (error) return { texto: `La búsqueda en la biblioteca falló: ${error.message}. Responde con conocimiento general marcándolo.`, error: true };
  let cand = (data || []) as ChunkDb[];
  if (!cand.length) return { texto: "Sin resultados en la biblioteca para esa consulta. Prueba con otros términos (nombre de la patología, del procedimiento o del fármaco) o responde con conocimiento general marcándolo." };

  const reordenados = await reordenar(qes || qen, cand, n);
  cand = reordenados ?? cand.slice(0, n);
  const lineas = cand.map((c) => formatearFragmento(registrarFragmento(ctx, c), c));
  return { texto: `${cand.length} fragmentos (${emb ? "búsqueda semántica + texto" : "solo texto: falta VOYAGE_API_KEY o embeddings"}${reordenados ? ", reordenados por relevancia" : ""}):\n\n${lineas.join("\n\n")}` };
}

async function hAmpliarFragmento(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  const numero = Number(input.numero);
  const f = ctx.fragmentos.find((x) => x.numero === numero);
  if (!f) return { texto: `No existe el fragmento ${numero} en esta respuesta.`, error: true };
  const { data, error } = await ctx.admin.rpc("chat_chunks_vecinos", { p_chunk_id: f.id, p_radio: 1 });
  if (error) return { texto: `No se pudo ampliar: ${error.message}`, error: true };
  const vecinos = (data || []) as { id: string; orden: number; contenido: string }[];
  return { texto: `Contexto ampliado del fragmento [${numero}] (${f.titulo}):\n\n${vecinos.map((v) => `— parte ${v.orden} —\n${(v.contenido || "").trim()}`).join("\n\n")}` };
}

async function hLeerProtocolo(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  const id = String(input.id || "").trim();
  if (!/^[0-9a-f-]{8,}$/i.test(id)) return { texto: "id de protocolo inválido.", error: true };
  const { data, error } = await ctx.userClient.from("protocolos").select("id, titulo, categoria, contenido_texto").eq("id", id).maybeSingle();
  if (error) return { texto: `No se pudo leer el protocolo: ${error.message}`, error: true };
  if (!data) return { texto: "No existe ese protocolo o no tienes acceso a él.", error: true };
  const texto = (data.contenido_texto || "").trim();
  if (!texto) return { texto: `El protocolo "${data.titulo}" no tiene texto extraído; sugiere abrirlo desde Biblioteca › Protocolos.` };
  return { texto: `PROTOCOLO DEL SERVICIO — ${data.titulo}${data.categoria ? ` (${data.categoria})` : ""}\n${recortar(texto, 15_000)}` };
}

async function hDescribirTablas(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  const tablas = Array.isArray(input.tablas) ? input.tablas.map(String).slice(0, 20) : [];
  const { data, error } = await ctx.admin.rpc("chat_esquema", { p_tablas: tablas.length ? tablas : null });
  if (error) return { texto: `No se pudo leer el esquema: ${error.message}`, error: true };
  return { texto: JSON.stringify(data) };
}

async function hValoresColumna(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  const tabla = String(input.tabla || ""), columna = String(input.columna || "");
  const { data, error } = await ctx.userClient.rpc("chat_valores_columna", { p_tabla: tabla, p_columna: columna, p_limite: Math.min(200, Number(input.limite) || 40) });
  if (error) return { texto: `Error: ${error.message}`, error: true };
  const nombrePac = TABLAS_CON_NOMBRE_PACIENTE.test(tabla) && COL_NOMBRE.test(columna);
  ctx.anon.nombreEsPaciente = nombrePac;
  const anonimo = ((data || []) as { valor: string; n: number }[]).map((r) => {
    const { [columna]: valor } = ctx.anon.fila({ [columna]: r.valor }) as Record<string, unknown>;
    return { valor, n: r.n };
  });
  ctx.anon.nombreEsPaciente = false;
  return { texto: JSON.stringify(anonimo) };
}

async function hConsultarDatos(ctx: Contexto, input: Record<string, unknown>): Promise<ResultadoHerramienta> {
  const sql = String(input.sql || "").trim();
  const proposito = String(input.proposito || "").trim().slice(0, 200);
  if (!sql) return { texto: "Falta el SQL.", error: true };
  if (sql.length > 4000) return { texto: "Consulta demasiado larga (máx. 4000 caracteres).", error: true };
  const { data, error } = await ctx.userClient.rpc("chat_sql_lectura", { p_sql: ctx.anon.restaurar(sql, true), p_max_filas: 200 });
  ctx.datos.consultas++;
  if (proposito) ctx.datos.propositos.push(ctx.anon.restaurar(proposito));
  const conocidas = await nombresTablas(ctx.admin);
  for (const m of sql.toLowerCase().matchAll(/\b(?:from|join)\s+(?:public\.)?"?([a-z_][a-z0-9_]*)"?/g)) if (conocidas.has(m[1])) ctx.datos.tablas.add(m[1]);
  if (error) return { texto: `Error de la base de datos: ${ctx.anon.texto(error.message)}. Corrige la consulta y reintenta (revisa nombres de columnas en el ESQUEMA y usa valores_columna para los textos).`, error: true };
  const filas = Array.isArray(data) ? data : [];
  ctx.anon.nombreEsPaciente = TABLAS_CON_NOMBRE_PACIENTE.test(sql);
  const anonimas = ctx.anon.fila(filas);
  ctx.anon.nombreEsPaciente = false;
  const texto = JSON.stringify(anonimas);
  const nota = filas.length >= 200 ? "\n(NOTA: se alcanzó el tope de 200 filas; agrega en SQL en vez de listar)" : "";
  return { texto: `${filas.length} filas${nota}\n${texto}` };
}

// Fragmentos declarados por el modelo en [[FUENTES: n,n]] → lista para la app.
function fuentesUsadas(ctx: Contexto, texto: string): { id: string; titulo: string; fuente: string; categoria: string }[] {
  const m = texto.match(/\[\[FUENTES:\s*([\d,\s]*)\]\]/);
  let usados: Fragmento[];
  if (m) {
    const nums = new Set(m[1].split(/[,\s]+/).map((x) => parseInt(x, 10)).filter((n) => n >= 1));
    usados = ctx.fragmentos.filter((f) => nums.has(f.numero));
  } else if (texto.includes(MARCA_GENERAL) || texto.includes(FRASE_OFERTA)) {
    usados = [];
  } else {
    usados = [];   // sin marca no se atribuyen fuentes: citar un documento no usado es mentir sobre la fuente
  }
  const vistos = new Set<string>();
  return usados.filter((f) => { if (vistos.has(f.titulo)) return false; vistos.add(f.titulo); return true; })
    .map((f) => ({ id: f.id, titulo: f.titulo, fuente: f.fuente, categoria: f.categoria }));
}

// ─── Entrada ────────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const auth = await autenticar(req, admin);
    if (auth instanceof Response) return auth;

    const crudo = await req.text();
    if (crudo.length > MAX_PAYLOAD_BYTES) return json({ error: "Solicitud demasiado grande." }, 413);
    let body: Record<string, unknown>;
    try { body = JSON.parse(crudo); } catch { return json({ error: "JSON inválido." }, 400); }

    if (body.v === 2) return await chatV2(req, body, admin, auth.jwt, auth.perfil);
    return await proxyLegacy(body);
  } catch (e) {
    return json({ error: "Error interno: " + String(e) }, 500);
  }
});
