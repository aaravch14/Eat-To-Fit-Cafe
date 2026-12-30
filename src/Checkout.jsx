import React, { useState } from "react";
import { gst, receipt } from "./receipt";
import { cafe, distance, shipping } from "./quote";
const rs = (n) => "₹" + (n / 100).toFixed(2);
export function Checkout({ cost, place, count, back, bag }) {
  const [mode, choose] = useState("Dine-in"),
    [table, pick] = useState(""),
    [pin, set] = useState(null),
    [method, pay] = useState("Google Pay"),
    [busy, lock] = useState(false),
    [error, warn] = useState("");
  const delivery = mode === "Delivery",
    dine = mode === "Dine-in",
    km = distance(pin),
    valid = !delivery || km <= 10;
  const fee = delivery && valid ? shipping(cost.due + cost.spent, km) : 0;
  const minutes = 10 + 2 * count + (delivery ? 10 + Math.ceil(km * 3) : 0),
    due = cost.due + fee;
  const info = {
    service: dine
      ? "Table " + table
      : delivery
        ? "Delivery · " + km.toFixed(2) + " km"
        : mode,
    fee,
    due,
    minutes,
    method,
  };
  const gateway = import.meta.env.VITE_GATEWAY === "test";
  async function submit(e) {
    e.preventDefault();
    if (!valid || busy) return;
    if (!gateway) return place({ ...info, id: "DEMO-" + Date.now() });
    lock(true);
    try {
      const post = async (body) => {
        const res = await fetch("/api/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw Error();
        return res.json();
      };
      const data = await post({ bag, mode, pin: delivery ? pin : null, due });
      if (!window.Razorpay)
        await new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        });
      new window.Razorpay({
        key: data.key,
        order_id: data.id,
        amount: due,
        currency: "INR",
        name: "Eat To Fit Cafe TEST",
        modal: { ondismiss: () => lock(false) },
        handler: async (result) => {
          try {
            const verified = await post({ id: data.id, proof: result, due });
            place({ ...info, ...verified });
          } catch {
            warn(
              "Could not verify payment. Check the gateway before retrying.",
            );
            lock(false);
          }
        },
      }).open();
    } catch {
      warn("Test gateway unavailable or price changed. Check your bag.");
      lock(false);
    }
  }
  return (
    <form className="checkout" onSubmit={submit}>
      <fieldset disabled={busy}>
        <div className="modes">
          {["Dine-in", "Takeaway", "Delivery"].map((x) => (
            <button
              type="button"
              aria-pressed={mode === x}
              key={x}
              onClick={() => choose(x)}
            >
              {x}
            </button>
          ))}
        </div>
        {dine && (
          <select required value={table} onChange={(e) => pick(e.target.value)}>
            <option value="">Select your table</option>
            {Array.from({ length: 20 }, (_, i) => (
              <option key={i} value={i + 1}>
                Table {i + 1}
              </option>
            ))}
          </select>
        )}
        {delivery && (
          <>
            <p>{cafe.name}</p>
            <button
              type="button"
              className="loc"
              onClick={() =>
                navigator.geolocation?.getCurrentPosition(
                  (p) => set([p.coords.latitude, p.coords.longitude]),
                  () => warn("Location unavailable. Try the sample location."),
                  { timeout: 8000 },
                )
              }
            >
              Check my distance
            </button>
            <button
              type="button"
              className="loc"
              onClick={() => {
                warn("");
                set([cafe.pin[0] + 0.02, cafe.pin[1]]);
              }}
            >
              Use sample location
            </button>
            {pin && (
              <p>
                {km.toFixed(2)} km ·{" "}
                {valid ? "In range" : "Outside delivery radius"}
              </p>
            )}
            <input
              required
              placeholder="Sample flat and street (demo only)"
              aria-label="Delivery address"
            />
            <p>
              Within 10 km · ₹49 delivery, free above ₹1,000 after discounts,
              before credits.
            </p>
          </>
        )}
        {valid && (
          <div className="eta">
            <strong>
              {minutes}–{minutes + 5} min
            </strong>
            <br />
            {dine
              ? "To your table"
              : delivery
                ? "Estimated arrival"
                : "Ready for pickup"}{" "}
            · after payment
          </div>
        )}
        {gateway ? (
          <p>
            Razorpay test checkout · choose an available method there. Demo
            credits and welcome vouchers are disabled.
          </p>
        ) : (
          <select
            aria-label="Demo payment method"
            value={method}
            onChange={(e) => pay(e.target.value)}
          >
            {["Google Pay", "PhonePe", "Paytm", "Credit / debit card"].map(
              (m) => (
                <option key={m}>{m}</option>
              ),
            )}
          </select>
        )}
        <p className="line">
          Food after credits <b>{rs(cost.due)}</b>
        </p>
        {delivery && valid && (
          <p className="line">
            Delivery <b>{rs(fee)}</b>
          </p>
        )}
        <p>Test only · No charge or food dispatch. Use sample details.</p>
        {error}
        <button className="primary" disabled={!valid || busy}>
          {valid ? "Test payment · " + rs(due) : "Check delivery distance"}
        </button>
        <button type="button" className="loc" onClick={back}>
          Back to bag
        </button>
      </fieldset>
    </form>
  );
}
export function Receipt({ o }) {
  const [error, fail] = useState(false);
  const { central, state } = gst(o);
  async function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([await receipt(o)], { type: "application/pdf" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "Eat To Fit Cafe-" + o.id + ".pdf";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      fail(true);
    }
  }
  const text = [
    "Eat To Fit Cafe • TEST RECEIPT — no charge",
    o.id,
    o.date,
    o.service,
    ...o.lines,
    "Savings " + rs(o.discount),
    "Credits used " + rs(o.spent),
    "Delivery " + rs(o.fee),
    "Test total " + rs(o.due) + " • " + o.method,
    "Estimated " + o.minutes + "–" + (o.minutes + 5) + " minutes",
    "Credits earned " + rs(o.earned),
    "Included demo GST: " + rs(central + state),
    "CGST 2.5% " + rs(central) + " · SGST 2.5% " + rs(state),
  ].join("\n");
  return (
    <details open>
      <summary>View receipt</summary>
      <pre style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{text}</pre>
      <button className="primary" onClick={download}>
        Download receipt (PDF) ↓
      </button>
      {error && <p>PDF unavailable. Please try again.</p>}
    </details>
  );
}
