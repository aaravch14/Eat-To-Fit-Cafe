import test from "node:test";
import assert from "node:assert/strict";
import { answer, bill, today } from "./src/shop.js";
import { readFileSync } from "node:fs";
const menu = JSON.parse(readFileSync("src/menu.json"));
test("chat follows the available menu", () => {
  for (const [q, veg] of [
    ["what is for veg people", true],
    ["menu for non vegers", false],
  ]) {
    const active = menu.slice(1);
    assert.deepEqual(
      answer(q, active).dishes,
      active.filter((d) => d.veg === veg),
    );
  }
});
test("discount, credit and redemption in paise", () => {
  const first = bill(22900, true, 0, false);
  assert.equal(first.balance, 258);
  assert.equal(bill(22900, false, first.balance, true).due, 22642);
  assert.equal(bill(100, false, 258, true).balance, 158);
});
test("Indian midnight", () =>
  assert.equal(today(new Date("2026-01-01T18:30Z")).key, "2026-01-02"));
import { distance, shipping, cafe } from "./src/quote.js";
test("delivery radius and threshold", () => {
  assert.equal(distance(cafe.pin), 0);
  assert.equal(shipping(100000, 10), 4900);
  assert.equal(shipping(100001, 1), 0);
  assert.throws(() => shipping(100001, 10.01));
  assert.throws(() => shipping(110000, distance(null)));
});
import handler from "./api/payment.js";
import { createHmac } from "node:crypto";
test("sandbox rejects invalid proofs and requires captured payment", async (t) => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_mock";
  process.env.RAZORPAY_KEY_SECRET = "mock";
  const id = "order_123",
    pid = "pay_123",
    due = 22900;
  const proof = { razorpay_payment_id: pid, razorpay_signature: "invalid" };
  const run = () =>
    handler(
      { method: "POST", body: { id, proof, due } },
      { status: (code) => ({ end: () => code }), json: (x) => x },
    );
  assert.equal(await run(), 400);
  proof.razorpay_signature = createHmac("sha256", "mock")
    .update(id + "|" + pid)
    .digest("hex");
  const p = {
    order_id: id,
    amount: due,
    currency: "INR",
    method: "upi",
    status: "authorized",
  };
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: () => p }));
  assert.equal(await run(), 400);
  p.status = "captured";
  assert.equal((await run()).id, pid);
});
test("first discount and scratch balance stack without negative totals", () => {
  assert.deepEqual(bill(22900, true, 5000, true), {
    discount: 10000,
    spent: 5000,
    due: 7900,
    earned: 158,
    balance: 158,
  });
  assert.equal(bill(6450, true, 5000, true).balance, 5000);
});
test("menu and previews", () => {
  assert.equal(new Set(menu.map((d) => d.name)).size, 50);
  for (const d of menu)
    assert.ok(
      readFileSync("src/clips/" + (d.image || d.name) + ".mp4").length > 1000,
    );
  for (const tag of ["vegan", "keto"])
    assert.deepEqual(
      answer(tag, menu).dishes,
      menu.filter((d) => d[tag]),
    );
});
import { gst, receipt } from "./src/receipt.js";
import chat from "./api/chat.js";
test("inclusive GST balances with wallet and delivery", async () => {
  const o = {
    due: 7900,
    spent: 5000,
    fee: 0,
    discount: 10000,
    earned: 158,
    id: "TEST",
    method: "UPI",
    date: "2026-01-01",
    service: "Table 2",
    rows: menu.map((d) => ({ name: d.name, qty: 1, unit: d.price * 100 })),
  };
  const t = gst(o);
  assert.equal(t.taxable + t.central + t.state, 12900);
  assert.equal(
    Buffer.from(await receipt(o))
      .subarray(0, 4)
      .toString(),
    "%PDF",
  );
});
test("Cloudflare general question route", async (t) => {
  assert.ok(answer("What is photosynthesis?", menu).general);
  process.env.CLOUDFLARE_ACCOUNT_ID = "mock";
  process.env.CLOUDFLARE_API_TOKEN = "mock";
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: () => ({ result: { response: "Hello" } }),
  }));
  assert.deepEqual(
    await chat(
      { method: "POST", headers: {}, body: { question: "Hi" } },
      { setHeader() {}, json: (x) => x },
    ),
    { text: "Hello" },
  );
});
test("Basil limits recommendations to the supplied menu", () => {
  const active = menu.slice(0, 4);
  for (const q of [
    "Do you have sushi?",
    "Recommend a burger",
    "What vegetarian dishes are available?",
    "Suggest chicken under ₹300",
  ]) {
    const result = answer(q, active);
    assert.ok(
      result.dishes.length && result.dishes.every((d) => active.includes(d)),
    );
    assert.doesNotMatch(result.text, /sushi|burger/i);
  }
  assert.deepEqual(answer("What’s in Paneer Salad?", active).dishes, [
    active[0],
  ]);
  assert.match(answer("How much is delivery?", active).text, /₹49/);
});

import elite,{weekStart} from './api/elite.js'
test('Elite week changes at Monday midnight in Delhi',()=>{
 assert.equal(weekStart(new Date('2026-01-04T18:29:00Z')),'2025-12-29')
 assert.equal(weekStart(new Date('2026-01-04T18:30:00Z')),'2026-01-05')
})
test('Elite entry consent and offers are independent',async t=>{
 const body={name:'Demo',phone:'9000000000',age:'23',gender:'Male',city:'Delhi',plan:'Try weekly yoga.'}
 const run=()=>elite({method:'POST',body},{setHeader(){},status:n=>({end:()=>n})})
 process.env.VITE_ELITE_OPEN='false'
 assert.equal(await run(),503)
 process.env.VITE_ELITE_OPEN='true'
 process.env.SUPABASE_URL='https://mock.invalid'
 process.env.SUPABASE_SECRET_KEY='mock'
 let row
 t.mock.method(globalThis,'fetch',async(_,opts)=>{row=JSON.parse(opts.body);return {status:201}})
 assert.equal(await run(),400)
 body.entry='on'
 assert.equal(await run(),201)
 assert.equal(row.offers,false)
 body.gender='Other'
 assert.equal(await run(),400)
 body.gender='Female'
 body.offers='on'
 assert.equal(await run(),201)
 assert.equal(row.offers,true)
 body.age='15'
 assert.equal(await run(),400)
})
