import { createHmac, timingSafeEqual } from "node:crypto";
import menu from "../src/menu.json" with { type: "json" };
import { today } from "../src/shop.js";
import { distance, shipping } from "../src/quote.js";
export default async function handler(req, res) {
  const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (req.method !== "POST" || !key?.startsWith("rzp_test_") || !secret)
    return res.status(403).end();
  try {
    const { bag, mode, pin, due, id, proof } = req.body;
    const api = async (path, body) => {
      const result = await fetch("https://api.razorpay.com/v1/" + path, {
        method: body ? "POST" : "GET",
        headers: {
          Authorization:
            "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!result.ok) throw Error();
      return result.json();
    };
    if (proof) {
      const pid = proof.razorpay_payment_id;
      if (
        !/^pay_[a-z0-9]+$/i.test(pid) ||
        !/^order_[a-z0-9]+$/i.test(id) ||
        !timingSafeEqual(
          createHmac("sha256", secret)
            .update(id + "|" + pid)
            .digest(),
          Buffer.from(proof.razorpay_signature, "hex"),
        )
      )
        throw Error();
      const p = await api("payments/" + pid);
      if (
        p.status !== "captured" ||
        p.order_id !== id ||
        p.amount !== due ||
        p.currency !== "INR"
      )
        throw Error();
      return res.json({ id: pid, method: p.method });
    }
    const { day } = today();
    let amount = 0;
    for (const d of menu.filter((x) => x.days.includes(day))) {
      const n = bag[d.name] ?? 0;
      if (!Number.isInteger(n) || n < 0 || n > 99) throw Error();
      amount += n * d.price * (day === 5 ? 50 : 100);
    }
    if (!amount || !["Dine-in", "Delivery", "Takeaway"].includes(mode))
      throw Error();
    if (mode === "Delivery") amount += shipping(amount, distance(pin));
    if (amount !== due) throw Error();
    const order = await api("orders", {
      amount,
      currency: "INR",
      receipt: crypto.randomUUID(),
    });
    return res.json({ id: order.id, key });
  } catch {
    return res.status(400).end();
  }
}
