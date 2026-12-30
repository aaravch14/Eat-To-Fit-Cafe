import { today } from "../src/shop.js";
export function weekStart(date = new Date()) {
  const { key, day } = today(date);
  const monday = new Date(key + "T00:00Z");
  monday.setUTCDate(monday.getUTCDate() - ((day + 6) % 7));
  return monday.toISOString().slice(0, 10);
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  const {
    SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: key,
    VITE_ELITE_OPEN: open,
  } = process.env;
  if (open !== "true" || !url || !key) return res.status(503).end();
  const { name, phone, age, gender, city, plan, entry, offers } =
    req.body || {};
  const valid = (s, min, max) =>
    typeof s === "string" && s.trim().length >= min && s.length <= max;
  if (
    !valid(name, 1, 60) ||
    !valid(city, 1, 60) ||
    !valid(plan, 10, 300) ||
    typeof phone !== "string" ||
    !/^[6-9]\d{9}$/.test(phone) ||
    !Number.isInteger(Number(age)) ||
    age < 18 ||
    age > 120 ||
    !["Prefer not to say", "Woman", "Man", "Non-binary", "Other"].includes(
      gender,
    ) ||
    entry !== "on"
  )
    return res.status(400).end();
  try {
    const response = await fetch(new URL("/rest/v1/elite_entries", url), {
      method: "POST",
      headers: {
        apikey: key,
        ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        week_start: weekStart(),
        name: name.trim(),
        phone: "+91" + phone,
        age: Number(age),
        gender,
        city: city.trim(),
        plan: plan.trim(),
        offers: offers === "on",
        consent_version: "elite-v1",
      }),
      signal: AbortSignal.timeout(9000),
    });
    return res
      .status(
        response.status === 201 ? 201 : response.status === 409 ? 409 : 502,
      )
      .end();
  } catch {
    return res.status(502).end();
  }
}
