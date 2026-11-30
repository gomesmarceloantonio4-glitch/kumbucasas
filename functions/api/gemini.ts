interface PagesEnv {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
}

const CORS_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const apiKey = context.env?.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ fallback: true, error: 'GEMINI_API_KEY não configurada na Cloudflare.' }),
        { status: 503, headers: CORS_HEADERS }
      );
    }

    const body = (await context.request.json()) as {
      prompt?: string;
    };

    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt || prompt.length > 12000) {
      return new Response(
        JSON.stringify({ error: 'Prompt inválido ou demasiado longo.' }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const geminiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!geminiResp.ok) {
      const errText = await geminiResp.text();
      return new Response(
        JSON.stringify({ fallback: true, error: `Gemini API ${geminiResp.status}: ${errText.slice(0, 200)}` }),
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const data = (await geminiResp.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: CORS_HEADERS,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        fallback: true,
        error: err instanceof Error ? err.message : String(err),
      }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
