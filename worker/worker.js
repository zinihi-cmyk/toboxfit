// TOBOX FIT 측정기 눈금 인식 서버 (Cloudflare Worker)
// 앱이 보낸 사진을 Claude에게 보내 브래녹 측정기 눈금을 읽고 JSON으로 돌려줍니다.
// API 키는 코드에 넣지 말고 Worker 비밀값 ANTHROPIC_API_KEY 로 저장하세요.

const ALLOW = ["https://zinihi-cmyk.github.io"];
const MODEL = "claude-opus-5-5";

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOW.includes(origin) ? origin : ALLOW[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin",
  };
}
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { ...h, "content-type": "application/json" } });

export default {
  async fetch(req, env) {
    const h = cors(req.headers.get("Origin") || "");
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    if (req.method !== "POST") return json({ error: "POST only" }, 405, h);
    if (!ALLOW.includes(req.headers.get("Origin") || "")) return json({ error: "origin" }, 403, h);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400, h); }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(body?.image || "");
    if (!m || m[2].length > 3_000_000 || typeof body.prompt !== "string" || body.prompt.length > 4000)
      return json({ error: "bad image" }, 400, h);

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "server-side-fallback-2026-07-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2000,
        fallbacks: "default",
        output_config: { effort: "medium" },
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
            { type: "text", text: body.prompt },
          ],
        }],
      }),
    });
    if (!res.ok) return json({ error: "api " + res.status }, 502, h);
    const out = await res.json();
    if (out.stop_reason === "refusal") return json({ toe: null, arch: null, width: null, sure: false }, 200, h);

    const text = (out.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    const found = text.match(/\{[\s\S]*\}/);
    try { return json(JSON.parse(found ? found[0] : text), 200, h); }
    catch { return json({ toe: null, arch: null, width: null, sure: false }, 200, h); }
  },
};
