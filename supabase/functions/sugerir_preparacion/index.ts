/* [FILE]: supabase/functions/sugerir_preparacion/index.ts
   [ROLE_STATE]: Backend Architect, DBA y Seguridad
   [SKILL_ACTIVO]: SecurityReview — primera Edge Function del proyecto, JWT-protegida, secret aislado
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Primera Edge Function del proyecto (Deno runtime).
 * - Requiere JWT válido (deploy SIN --no-verify-jwt) — solo usuarios
 *   autenticados de Sweet Control pueden invocarla.
 * - GROQ_API_KEY vive únicamente como secret de Supabase, nunca en
 *   código ni en el cliente. Setear con:
 *     supabase secrets set GROQ_API_KEY=tu_key_aqui
 * - Validación de payload ANTES de llamar a Groq (evita gasto de
 *   tokens en requests malformados).
 * - [HEURÍSTICA]: modelo llama-3.1-8b-instant — rápido/económico,
 *   suficiente para 4-8 pasos de preparación de repostería. Cambiar
 *   a llama-3.3-70b-versatile si se requiere mejor redacción.
 * ------------------------------------------------------------
 */

const GROQ_MODEL = 'llama-3.3-70b-versatile'; // [HEURÍSTICA] — ver nota arriba
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*', // Ajustar a dominio de producción antes de ir a prod real
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface IngredienteInput {
  nombre: string;
  cantidad_requerida: number | string;
  unidad_medida: string;
}

interface RequestPayload {
  nombre: string;
  categoria?: string;
  tipoPresentacion?: string;
  ingredientes: IngredienteInput[];
}

Deno.serve(async (req: Request) => {
  // ── CORS preflight ──────────────────────────────────────────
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

    // ── Validación server-side — fail-closed antes de gastar tokens ──
    if (!payload.nombre || payload.nombre.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'NOMBRE_INVALIDO', message: 'El nombre de la receta es muy corto.' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }
    if (!Array.isArray(payload.ingredientes) || payload.ingredientes.length === 0) {
      return new Response(
        JSON.stringify({ error: 'SIN_INGREDIENTES', message: 'Agrega al menos un ingrediente antes de sugerir preparación.' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      // No se filtra detalle del secret al cliente — solo log interno
      console.error('[sugerir_preparacion] GROQ_API_KEY no configurada en secrets.');
      return new Response(
        JSON.stringify({ error: 'SERVICIO_NO_CONFIGURADO' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const listaIngredientes = payload.ingredientes
      .map(i => `- ${i.nombre}: ${i.cantidad_requerida} ${i.unidad_medida}`)
      .join('\n');

    const prompt = `Eres un chef repostero profesional experto en recetas populares
                    y especiales para postres de venta. Genera los pasos de preparación
                    para esta receta.

Receta: ${payload.nombre}
${payload.categoria ? `Categoría: ${payload.categoria}` : ''}
${payload.tipoPresentacion ? `Presentación final: ${payload.tipoPresentacion}` : ''}

Ingredientes:
${listaIngredientes}

Responde ÚNICAMENTE con un JSON con esta forma exacta, sin texto adicional:
{"pasos": ["Paso 1 en español, claro y accionable", "Paso 2...", ...]}

Genera entre 5 y 9 pasos, concisos, en español, orientados a repostería casera/boutique, Postres frios/populres.`;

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
        temperature: 0.6,
        max_tokens: 800,
      }),
    });

    if (!groqRes.ok) {
      const errBody = await groqRes.text();
      console.error('[sugerir_preparacion] Error de Groq:', groqRes.status, errBody);
      return new Response(
        JSON.stringify({ error: 'ERROR_PROVEEDOR_IA', message: 'No se pudo generar la sugerencia. Intenta nuevamente.' }),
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

    let parsed: { pasos?: string[] };
    try {
      parsed = JSON.parse(contenido);
    } catch {
      console.error('[sugerir_preparacion] JSON malformado de Groq:', contenido);
      return new Response(
        JSON.stringify({ error: 'FORMATO_INVALIDO' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    if (!Array.isArray(parsed.pasos) || parsed.pasos.length === 0) {
      return new Response(
        JSON.stringify({ error: 'SIN_PASOS_GENERADOS' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ pasos: parsed.pasos }),
      { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('[sugerir_preparacion] Excepción no controlada:', err);
    return new Response(
      JSON.stringify({ error: 'ERROR_INTERNO' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});