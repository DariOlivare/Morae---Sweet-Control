/* [FILE]: supabase/functions/generar_insight_analisis/index.ts
   [ROLE_STATE]: /BACKEND
   [SKILL_ACTIVO]: SecurityReview — mismo patrón que sugerir_preparacion/index.ts, JWT-protegida, sin texto libre
*/
/**
 * 🔐 NOTA BACKEND: SIN campo de texto libre hacia la IA — mismo criterio
 * ya decidido para DT-16 Inspiración. El único input son NÚMEROS ya
 * calculados por obtener_analisis_ejecutivo (nunca texto que el usuario
 * escriba), reduciendo superficie de prompt injection a cero.
 */
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InsightPayload {
  rango_texto: string;
  financiero: { ingresos_total: number; ganancia_total: number; margen_promedio: number; total_lotes: number };
  financiero_previo?: { ingresos_total: number; ganancia_total: number; margen_promedio: number };
  top_recetas_rentables: Array<{ nombre: string; ganancia_total: number }>;
  top_recetas_producidas: Array<{ nombre: string; unidades_total: number }>;
  mix_categoria: Array<{ categoria: string; porcentaje: number }>;
  alertas_inventario: { total_alertas: number; total_agotados: number };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'MÉTODO_NO_PERMITIDO' }), { status: 405, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
  }

  try {
    const payload: InsightPayload = await req.json();

    if (!payload.financiero) {
      return new Response(
        JSON.stringify({ error: 'DATOS_INSUFICIENTES', message: 'No hay datos financieros para analizar.' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      console.error('[generar_insight_analisis] GROQ_API_KEY no configurada.');
      return new Response(JSON.stringify({ error: 'SERVICIO_NO_CONFIGURADO' }), { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
    }

    const f  = payload.financiero;
    const fp = payload.financiero_previo;

    const resumenNumeros = `
Rango analizado: ${payload.rango_texto}
Ingresos: $${f.ingresos_total} ${fp ? `(período previo: $${fp.ingresos_total})` : ''}
Ganancia realizada: $${f.ganancia_total} ${fp ? `(período previo: $${fp.ganancia_total})` : ''}
Margen promedio: ${f.margen_promedio}% ${fp ? `(período previo: ${fp.margen_promedio}%)` : ''}
Lotes registrados: ${f.total_lotes}

Top recetas más rentables: ${payload.top_recetas_rentables.map(r => `${r.nombre} ($${r.ganancia_total})`).join(', ') || 'sin datos'}
Top recetas más producidas: ${payload.top_recetas_producidas.map(r => `${r.nombre} (${r.unidades_total} u.)`).join(', ') || 'sin datos'}
Mix por categoría: ${payload.mix_categoria.map(c => `${c.categoria} ${c.porcentaje}%`).join(', ') || 'sin datos'}
Insumos agotados: ${payload.alertas_inventario.total_agotados} · Por revisar: ${payload.alertas_inventario.total_alertas}
`.trim();

    const prompt = `Eres un analista de negocio para una repostería boutique llamada Morae.
Con los siguientes números YA CALCULADOS (no inventes cifras nuevas, no calcules nada, solo interpreta lo dado), escribe un resumen ejecutivo breve.

${resumenNumeros}

Responde ÚNICAMENTE con JSON, sin texto adicional:
{"resumen": "2 a 4 oraciones en español, tono profesional y directo, destacando lo más relevante (tendencias, riesgos de inventario, receta ganadora). No repitas todos los números, solo los más importantes."}`;

    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqApiKey}` },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.5,
        max_tokens: 400,
      }),
    });

    if (!groqRes.ok) {
      console.error('[generar_insight_analisis] Error de Groq:', groqRes.status, await groqRes.text());
      return new Response(JSON.stringify({ error: 'ERROR_PROVEEDOR_IA' }), { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
    }

    const groqData = await groqRes.json();
    const contenido = groqData.choices?.[0]?.message?.content;
    if (!contenido) {
      return new Response(JSON.stringify({ error: 'RESPUESTA_VACIA' }), { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
    }

    let parsed: { resumen?: string };
    try { parsed = JSON.parse(contenido); }
    catch {
      return new Response(JSON.stringify({ error: 'FORMATO_INVALIDO' }), { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
    }

    if (!parsed.resumen) {
      return new Response(JSON.stringify({ error: 'SIN_RESUMEN_GENERADO' }), { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ resumen: parsed.resumen }), { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });

  } catch (err) {
    console.error('[generar_insight_analisis] Excepción no controlada:', err);
    return new Response(JSON.stringify({ error: 'ERROR_INTERNO' }), { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } });
  }
});
/* [END OF MODIFICATION]: generar_insight_analisis — nueva Edge Function, mismo patrón que sugerir_preparacion, sin texto libre del usuario */