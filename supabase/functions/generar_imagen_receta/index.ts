/* [FILE]: supabase/functions/generar_imagen_receta/index.ts
   [ROLE_STATE]: Backend Architect, DBA y Seguridad
   [SKILL_ACTIVO]: SecurityReview — Etapa B de DT-16 "Inspiración": generación de imagen bajo demanda vía Cloudflare Workers AI (flux-1-schnell)
*/
/**
 * SWEET CONTROL - CORE ARCHITECT
 * ------------------------------------------------------------
 * 🔐 NOTA BACKEND: Tercera Edge Function del proyecto. Requiere JWT
 * válido (deploy SIN --no-verify-jwt), mismo patrón que
 * sugerir_preparacion y sugerir_ideas_receta — ninguna de las 3 hace
 * chequeo de rol interno, la seguridad es "solo usuarios autenticados
 * de Sweet Control llegan aquí".
 *
 * Secrets nuevos requeridos (ya configurados por el Tech Lead):
 *   CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN
 *
 * Diseño EFÍMERO — no sube nada a Supabase Storage. Devuelve la
 * imagen como data URL (base64 inline) directo al frontend, para uso
 * inmediato en un <img src> durante la vista previa. Se genera SOLO
 * bajo demanda (1 llamada por clic de "vista previa"), nunca en lote
 * — decisión de costo/latencia ya tomada con el Tech Lead.
 *
 * Modelo: @cf/black-forest-labs/flux-1-schnell, steps=4 (default del
 * modelo, tope documentado 8) — mantiene costo/latencia bajos.
 * ------------------------------------------------------------
 */

const CF_MODEL = '@cf/black-forest-labs/flux-1-schnell';
const CF_STEPS = 4; // [HEURÍSTICA] default documentado del modelo — subir a 8 si la calidad no convence, mayor latencia

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RequestPayload {
  nombre: string;
  categoria?: string;
  descripcion?: string;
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

    if (!payload.nombre || payload.nombre.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'NOMBRE_INVALIDO', message: 'El nombre de la receta es muy corto para generar una imagen.' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID');
    const apiToken  = Deno.env.get('CLOUDFLARE_API_TOKEN');
    if (!accountId || !apiToken) {
      console.error('[generar_imagen_receta] Credenciales de Cloudflare no configuradas en secrets.');
      return new Response(
        JSON.stringify({ error: 'SERVICIO_NO_CONFIGURADO' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // ── Prompt construido server-side — el usuario NUNCA escribe uno libre ──
    const prompt = `Professional food photography of "${payload.nombre}"` +
      (payload.categoria ? `, a ${payload.categoria.toLowerCase()} dessert` : '') +
      (payload.descripcion ? `. ${payload.descripcion}` : '') +
      `. Elegant plating, soft natural lighting, shallow depth of field, ` +
      `appetizing presentation on a clean minimal background, no text, no watermark, no logo.`;

    const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CF_MODEL}`;

    const cfRes = await fetch(cfUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({ prompt, steps: CF_STEPS, width: 512, height: 512 }),
    });

    if (!cfRes.ok) {
      const errBody = await cfRes.text();
      console.error('[generar_imagen_receta] Error de Cloudflare Workers AI:', cfRes.status, errBody);
      return new Response(
        JSON.stringify({ error: 'ERROR_PROVEEDOR_IMAGEN', message: 'No se pudo generar la imagen. Intenta nuevamente.' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const cfData = await cfRes.json();

    // Envoltorio estándar de Cloudflare: { result: { image }, success, errors, messages }
    if (!cfData.success || !cfData.result?.image) {
      console.error('[generar_imagen_receta] Respuesta inesperada de Cloudflare:', JSON.stringify(cfData));
      return new Response(
        JSON.stringify({ error: 'RESPUESTA_INVALIDA', message: 'El servicio de imágenes no devolvió un resultado válido.' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const dataUrl = `data:image/jpeg;base64,${cfData.result.image}`;

    return new Response(
      JSON.stringify({ imagen_data_url: dataUrl }),
      { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('[generar_imagen_receta] Excepción no controlada:', err);
    return new Response(
      JSON.stringify({ error: 'ERROR_INTERNO' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
/* [END OF MODIFICATION]: generar_imagen_receta — Edge Function nueva,
   Etapa B de DT-16. Genera bajo demanda (1 por clic), prompt cerrado
   construido server-side (sin texto libre del usuario hacia el
   modelo), devuelve data URL lista para <img src>, sin persistencia
   en Storage (efímera, igual que las ideas de texto). */