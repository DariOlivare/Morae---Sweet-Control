/* [FILE]: supabase/functions/sugerir_ideas_receta/index.ts
   [ROLE_STATE]: Backend Architect, DBA y Seguridad
   [SKILL_ACTIVO]: SecurityReview + CodeReview — DT-16 rediseño Etapa A: receta completa exportable, sin texto libre
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Reemplaza completamente la versión anterior de esta
 * función. Cambios de contrato (breaking change intencional, aún no
 * consumida por ningún frontend en producción):
 * - directiva_libre ELIMINADO — decisión de producto explícita: sin
 *   texto libre hacia la IA, solo filtros predefinidos (categoría,
 *   temporada, dificultad, ocasión).
 * - ingredientes_sugeridos (strings sueltos) → ingredientes (objetos
 *   {nombre, cantidad_requerida, unidad_medida}) — necesario para
 *   poder escalar por cantidad de unidades y para exportar
 *   directamente al wizard con cantidades reales, no solo nombres.
 * - descripcion (tip editorial corto) se mantiene, pero se agrega
 *   preparacion (pasos reales numerados) como campo nuevo separado.
 * - cantidad_base (unidades que rinde la receta) es nuevo — requerido
 *   para el escalado posterior en frontend (mismo concepto que
 *   recetas.cantidad_base en el schema real).
 * ------------------------------------------------------------
 */

const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CANTIDAD_IDEAS_MIN = 1;
const CANTIDAD_IDEAS_MAX = 5;
const UNIDADES_VALIDAS = ['g', 'ml', 'un']; // debe coincidir con UNIDADES_MEDIDA del frontend (almacen/constants.js)

interface RequestPayload {
  cantidad_ideas: number;
  categoria?: string;
  temporada?: string;
  dificultad?: string;
  ocasion?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'MÉTODO_NO_PERMITIDO' }),
      { status: 405, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const payload: RequestPayload = await req.json();

    const cantidad = Number(payload.cantidad_ideas);
    if (!Number.isInteger(cantidad) || cantidad < CANTIDAD_IDEAS_MIN || cantidad > CANTIDAD_IDEAS_MAX) {
      return new Response(
        JSON.stringify({
          error: 'CANTIDAD_INVALIDA',
          message: `La cantidad de ideas debe ser un entero entre ${CANTIDAD_IDEAS_MIN} y ${CANTIDAD_IDEAS_MAX}.`,
        }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      console.error('[sugerir_ideas_receta] GROQ_API_KEY no configurada en secrets.');
      return new Response(
        JSON.stringify({ error: 'SERVICIO_NO_CONFIGURADO' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const filtrosTexto = [
      payload.categoria  ? `Categoría deseada: ${payload.categoria}`   : null,
      payload.temporada  ? `Temporada: ${payload.temporada}`           : null,
      payload.dificultad ? `Dificultad: ${payload.dificultad}`         : null,
      payload.ocasion    ? `Ocasión: ${payload.ocasion}`               : null,
    ].filter(Boolean).join('\n');

    const prompt = `Eres un chef repostero creativo especializado en postres de venta
                    para un negocio boutique de repostería fría (gelatinas, mini donas,
                    postres fríos, tortas).

Genera ${cantidad} idea(s) de receta ORIGINAL(ES) y vendible(s), completas y listas
para producir en un pequeño taller de repostería.
${filtrosTexto ? `\nRestricciones/preferencias del usuario:\n${filtrosTexto}\n` : ''}

Para cada idea, incluye OBLIGATORIAMENTE:
- nombre: nombre atractivo y comercial (máx. 60 caracteres)
- categoria: una de estas EXACTAMENTE: Repostería, Gelatinas, Mini Donas, Postres Fríos, Tortas, Otros
- descripcion: 1-2 frases tipo tip editorial de revista, que venda la idea (máx. 200 caracteres)
- cantidad_base: número entero de unidades que rinde la receta (ej. 12, 24)
- ingredientes: array de 3-8 objetos, cada uno con:
    - nombre: nombre común del ingrediente/insumo (ej. "Leche condensada")
    - cantidad_requerida: número (cantidad para producir cantidad_base unidades)
    - unidad_medida: EXACTAMENTE una de: "g", "ml", "un"
- preparacion: pasos de preparación numerados en español, 5-9 pasos, claros y accionables

Responde ÚNICAMENTE con un JSON con esta forma exacta, sin texto adicional:
{"ideas": [{"nombre": "...", "categoria": "...", "descripcion": "...", "cantidad_base": 12, "ingredientes": [{"nombre": "...", "cantidad_requerida": 100, "unidad_medida": "g"}], "preparacion": "1. ...\\n2. ..."}]}`;

    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.85,
        max_tokens: 2500, // aumentado — ahora incluye preparación completa por idea
      }),
    });

    if (!groqRes.ok) {
      const errBody = await groqRes.text();
      console.error('[sugerir_ideas_receta] Error de Groq:', groqRes.status, errBody);
      return new Response(
        JSON.stringify({ error: 'ERROR_PROVEEDOR_IA', message: 'No se pudieron generar ideas. Intenta nuevamente.' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const groqData = await groqRes.json();
    const contenido = groqData.choices?.[0]?.message?.content;

    if (!contenido) {
      return new Response(
        JSON.stringify({ error: 'RESPUESTA_VACIA' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    let parsed: { ideas?: Array<any> };
    try {
      parsed = JSON.parse(contenido);
    } catch {
      console.error('[sugerir_ideas_receta] JSON malformado de Groq:', contenido);
      return new Response(
        JSON.stringify({ error: 'FORMATO_INVALIDO' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    if (!Array.isArray(parsed.ideas) || parsed.ideas.length === 0) {
      return new Response(
        JSON.stringify({ error: 'SIN_IDEAS_GENERADAS' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // ── Saneamiento defensivo ampliado — nunca confiar ciegamente en
    // el shape devuelto por la IA. Una idea con ingredientes mal
    // formados se descarta completa (no se "arregla a medias").
    const ideasSaneadas = parsed.ideas
      .filter(idea => idea?.nombre && idea?.categoria && idea?.preparacion)
      .map(idea => {
        const cantidadBase = Number(idea.cantidad_base);
        const ingredientesSaneados = Array.isArray(idea.ingredientes)
          ? idea.ingredientes
              .filter((ing: any) =>
                ing?.nombre &&
                !isNaN(Number(ing.cantidad_requerida)) &&
                UNIDADES_VALIDAS.includes(ing.unidad_medida)
              )
              .map((ing: any) => ({
                nombre: String(ing.nombre).slice(0, 80),
                cantidad_requerida: Number(ing.cantidad_requerida),
                unidad_medida: ing.unidad_medida,
              }))
              .slice(0, 10)
          : [];

        return {
          nombre: String(idea.nombre).slice(0, 80),
          categoria: String(idea.categoria),
          descripcion: idea.descripcion ? String(idea.descripcion).slice(0, 300) : '',
          cantidad_base: !isNaN(cantidadBase) && cantidadBase > 0 ? Math.round(cantidadBase) : 12, // [HEURÍSTICA] fallback razonable
          ingredientes: ingredientesSaneados,
          preparacion: String(idea.preparacion).slice(0, 2000),
        };
      })
      .filter(idea => idea.ingredientes.length > 0); // sin ingredientes válidos, la idea no sirve para exportar

    if (ideasSaneadas.length === 0) {
      return new Response(
        JSON.stringify({ error: 'SIN_IDEAS_GENERADAS' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ideas: ideasSaneadas }),
      { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('[sugerir_ideas_receta] Excepción no controlada:', err);
    return new Response(
      JSON.stringify({ error: 'ERROR_INTERNO' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
/* [END OF MODIFICATION]: sugerir_ideas_receta v2 — receta completa
   exportable (cantidad_base, ingredientes con cantidad+unidad,
   preparación real), directiva_libre eliminado por completo. */