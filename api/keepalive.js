// Vercel-Cron-Endpoint: hält das Supabase-Free-Tier-Projekt wach.
// Supabase pausiert Free-Projekte nach ~7 Tagen ohne Aktivität. Der Cron in
// vercel.json ruft diese Route täglich auf; sie macht eine minimale, lesende
// REST-Abfrage mit dem öffentlichen Anon-Key (RLS bleibt voll wirksam).
//
// Env (serverseitig, von Vercels Supabase-Integration gesetzt):
//   SUPABASE_URL, SUPABASE_ANON_KEY  (Fallback: VITE_-Varianten)
//   CRON_SECRET (optional) – wenn gesetzt, sendet Vercel es als Bearer-Token
//   und die Route lehnt alle anderen Aufrufer ab.

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false, error: 'unauthorized' })
  }

  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    return res.status(500).json({ ok: false, error: 'supabase env missing' })
  }

  try {
    const r = await fetch(`${url}/rest/v1/shares?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    })
    // Jede 2xx-Antwort heißt: DB wach und erreichbar. Kein Inhalt wird geloggt/zurückgegeben.
    if (!r.ok) return res.status(502).json({ ok: false, status: r.status })
    return res.status(200).json({ ok: true, at: new Date().toISOString() })
  } catch (e) {
    return res.status(502).json({ ok: false, error: e instanceof Error ? e.name : 'fetch failed' })
  }
}
