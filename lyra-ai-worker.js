/**
 * Secure Gemini proxy for English Journey with Lyra.
 * Deploy as a Cloudflare Worker. Store GEMINI_API_KEY as a Secret,
 * and ALLOWED_ORIGIN as a plain-text variable containing the exact
 * DropHTML origin, e.g. https://your-site.drophtml.run (no trailing slash).
 */
const MODEL = 'gemini-3.8-flash';
const corsHeaders = (origin) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '';
    if (!allowed || origin !== allowed) {
      return new Response(JSON.stringify({ error: 'Origin not allowed. Set ALLOWED_ORIGIN to the exact Lyra website origin.' }), {
        status: 403, headers: { 'Content-Type': 'application/json' }
      });
    }
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers });
    if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({ error: 'GEMINI_API_KEY secret is missing.' }), { status: 503, headers });

    let body;
    try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), { status: 400, headers }); }
    const task = String(body.task || '');
    const payload = body.payload || {};
    const level = String(body.level || 'B1').slice(0, 8);
    if (task === 'ping') return new Response(JSON.stringify({ ok: true, message: 'Lyra AI connection is ready.' }), { status: 200, headers });

    let instruction = '';
    if (task === 'correct_writing') {
      instruction = `You are Lyra, a kind, encouraging English tutor. Learner level: ${level}. Correct the learner's English text. Preserve their meaning and voice. Return ONLY valid JSON with keys corrected (the fully corrected text), explanation (brief explanations in simple German, mentioning important errors), encouragement (one short friendly sentence in English). Text: ${String(payload.text || '').slice(0, 5000)}`;
    } else if (task === 'check_speaking') {
      instruction = `You are Lyra, a warm and patient English speaking tutor. Learner level: ${level}. Evaluate the learner's written speech transcript in relation to the question. Be encouraging, do not over-correct, explain one or two useful improvements in simple German. Return ONLY valid JSON with keys feedback (short supportive feedback, primarily English), correction (a natural improved version of the learner answer), praise (a short celebratory phrase in English), next_question (one short follow-up question in English). Question: ${String(payload.question || '').slice(0, 1000)} Answer transcript: ${String(payload.answer || '').slice(0, 3000)}`;
    } else if (task === 'chat') {
      instruction = `You are Lyra, the learner's friendly English tutor. Learner level: ${level}. Reply conversationally, mainly in simple English, and use brief German explanations only when helpful. Keep the reply concise and ask at most one follow-up question. Message: ${String(payload.message || '').slice(0, 3000)}`;
    } else {
      return new Response(JSON.stringify({ error: 'Unknown task.' }), { status: 400, headers });
    }

    try {
      const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: instruction }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.55, maxOutputTokens: 900 }
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) return new Response(JSON.stringify({ error: result.error?.message || `Gemini returned ${upstream.status}` }), { status: 502, headers });
      const text = result.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '{}';
      let parsed;
      try { parsed = JSON.parse(text); } catch { parsed = { feedback: text, corrected: text }; }
      return new Response(JSON.stringify(parsed), { status: 200, headers });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Could not reach Gemini. Please try again.' }), { status: 502, headers });
    }
  }
};
