import { answer } from "../src/shop.js";
import menu from "../src/menu.json" with { type: "json" };
const requests = new Map();
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  const q = req.body?.question;
  if (typeof q !== "string" || !q.trim() || q.length > 180)
    return res.status(400).end();
  if (!answer(q, menu).general) return res.json({ menu: true });
  const { CLOUDFLARE_ACCOUNT_ID: id, CLOUDFLARE_API_TOKEN: token } =
    process.env;
  if (!id || !token) return res.status(503).end();
  const ip =
    req.headers["x-vercel-forwarded-for"] ||
    req.socket?.remoteAddress ||
    "local";
  const now = Date.now();
  for (const [k, v] of requests) if (v.until <= now) requests.delete(k);
  const entry = requests.get(ip) || { count: 0, until: now + 60000 };
  requests.set(ip, entry);
  if (++entry.count > 12) return res.status(429).end();
  try {
    const response = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" +
        id +
        "/ai/run/@cf/meta/llama-3.1-8b-instruct-fast",
      {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          max_tokens: 240,
          messages: [
            {
              role: "system",
              content:
                "You are Basil, a helpful cafe assistant. For ANY request involving dishes, ordering, food suggestions, recipes or even a single dish name in any language, output only MENU. Never name or recommend food. Otherwise answer general questions briefly in plain text. Never claim to see orders, change payments, know specific menu items, or guarantee allergen safety. Direct cafe-specific requests to the menu or cafe staff.",
            },
            { role: "user", content: q.trim() },
          ],
        }),
      },
    );
    if (!response.ok) throw Error();
    const text = (await response.json()).result?.response;
    if (typeof text !== "string" || !text.trim()) throw Error();
    if (/MENU/i.test(text) || answer(text, menu).dishes)
      return res.json({ menu: true });
    return res.json({ text });
  } catch {
    return res.status(502).end();
  }
}
