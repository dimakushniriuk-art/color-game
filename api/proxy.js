// Sito unico: API dello Studio su /api/* (riusa studio/src/worker.js, lo stesso di Cloudflare).
// vercel.json manda ogni /api/<percorso> qui come /api/proxy?__path=<percorso>.
// Runtime Node.js (non Edge): Gemini impiega 20–60 s per uno sketch, oltre il limite di 25 s
// per la prima risposta delle funzioni Edge. Durata massima in vercel.json ("functions").
// Variabili su Vercel: GEMINI_API_KEY (obbligatoria), APP_PASSWORD (facoltativa, riserva al login del team).
import worker from '../studio/src/worker.js';

async function handler(req) {
  try {
    const url = new URL(req.url);
    const path = url.searchParams.get('__path') || '';
    url.searchParams.delete('__path');
    url.pathname = '/api/' + path;
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const inner = new Request(url, { method: req.method, headers: req.headers, body: hasBody ? await req.arrayBuffer() : undefined });
    const env = {
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      APP_PASSWORD: process.env.APP_PASSWORD,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
      OPEN_ACCESS: process.env.OPEN_ACCESS,
      ASSETS: { fetch: () => new Response('Not found', { status: 404 }) },
    };
    return await worker.fetch(inner, env);
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Errore del server: ' + (e && e.message ? e.message : String(e)) }), { status: 500, headers: { 'content-type': 'application/json' } });
  }
}

export const GET = handler;
export const POST = handler;
