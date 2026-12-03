// Lien court des reçus PDF : https://boutipro.com/r/<code>/<Nom>.pdf
// Le code (aléatoire, 12 caractères) est retrouvé dans public.receipt_links via la fonction
// resolve_receipt_link ; le PDF est ensuite servi depuis le stockage Supabase avec un nom lisible.
const SUPABASE_URL = "https://yxwntnzhbfgrinshtofs.supabase.co";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_3CO8RH3_6TZY6Bjv3AthLA_6Nh_yPf-";

const notFound = (res) => {
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Boutipro</title><body style="font-family:system-ui;text-align:center;padding:60px 20px;color:#334155"><p style="font-size:40px;margin:0">📄</p><p>Ce reçu est introuvable.<br>Receipt not found.</p><a href="https://boutipro.com" style="color:#2563eb">boutipro.com</a></body>');
};

export default async function handler(req, res) {
  const code = String((req.query && req.query.c) || "");
  if (!/^[A-Za-z0-9]{10,16}$/.test(code)) return notFound(res);
  let name = String((req.query && req.query.n) || "").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 80);
  if (!/\.pdf$/i.test(name)) name = "Recu.pdf";
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/resolve_receipt_link`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_code: code }),
    });
    const path = r.ok ? await r.json() : null;
    if (typeof path !== "string" || !/^[0-9a-f-]{36}\/[A-Za-z0-9]+\.pdf$/.test(path)) return notFound(res);
    const f = await fetch(`${SUPABASE_URL}/storage/v1/object/public/receipts/${path}`);
    if (!f.ok) return notFound(res);
    const buf = Buffer.from(await f.arrayBuffer());
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${name}"`);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("X-Robots-Tag", "noindex");
    res.end(buf);
  } catch (e) {
    return notFound(res);
  }
}
