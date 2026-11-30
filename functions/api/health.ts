interface HealthContext {
  env: {
    VITE_SUPABASE_URL?: string;
    GEMINI_API_KEY?: string;
  };
}

export async function onRequestGet(context: HealthContext): Promise<Response> {
  return new Response(
    JSON.stringify({
      ok: true,
      service: 'kumbucasa-angola',
      runtime: 'cloudflare-pages',
      supabaseConfigured: Boolean(context.env?.VITE_SUPABASE_URL),
      geminiConfigured: Boolean(context.env?.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
