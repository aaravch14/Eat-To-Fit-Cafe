import { EliteInvite, EliteForm } from "./Elite";
import Welcome from "./Welcome";
import { Savings } from "./Perks";
import { Checkout, Receipt } from "./Checkout";
import { cafe } from "./quote";
const gateway = import.meta.env.VITE_GATEWAY === "test";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Clock3,
  Salad,
  ShoppingBag,
  Wallet,
  Heart,
  Plus,
  Minus,
  Search,
  X,
  TicketPercent,
  Leaf,
  Drumstick,
  Send,
  Check,
  MessageCircle,
  CalendarDays,
  ArrowUpRight,
  BadgeCheck,
  Utensils,
  Sprout,
  Flame,
  Play,
  Pause,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import data from "./menu.json";
import Basil from "./Basil.jsx";
import { bill, today } from "./shop";
import "./style.css";

const photos = import.meta.glob("./images/*.webp", {
  eager: true,
  import: "default",
});
const clips = import.meta.glob("./clips/*.mp4", {
  eager: true,
  import: "default",
});
function Preview({ d, open }) {
  const [playing, set] = useState(false);
  const [hover, auto] = useState(false);
  const active = playing || hover;
  return (
    <div
      className="preview"
      onMouseEnter={() => {
        if (
          matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)")
            .matches
        )
          auto(true);
      }}
      onMouseLeave={() => {
        auto(false);
        set(false);
      }}
    >
      <button className="photo" onClick={open} aria-label={"View " + d.name}>
        <img loading="lazy" src={d.photo} alt="" />
        {active && (
          <video
            autoPlay
            muted
            playsInline
            loop
            poster={d.photo}
            src={clips["./clips/" + (d.image || d.name) + ".mp4"]}
          />
        )}
      </button>
      <button
        className="watch"
        aria-label={"Preview " + d.name}
        aria-pressed={active}
        onClick={() => {
          auto(false);
          set(!active);
        }}
      >
        {active ? <Pause size={13} /> : <Play size={13} />} Preview
      </button>
    </div>
  );
}
const all = data.map((d) => ({
  ...d,
  photo: photos["./images/" + (d.image || d.name) + ".webp"],
}));
const money = (p) =>
  "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const key = "eat2fit-v2";
const initial = { bag: {}, fav: [], credits: 0, orders: [], walletGift: false };
function load() {
  try {
    return JSON.parse(localStorage.getItem(key)) || initial;
  } catch {
    return initial;
  }
}
function Scratch({ unlock }) {
  const ref = useRef(),
    seen = useRef(new Set());
  useEffect(() => {
    const c = ref.current.getContext("2d");
    c.fillStyle = "#b5c6be";
    c.fillRect(0, 0, 280, 190);
    c.fillStyle = "#164433";
    c.font = "bold 20px sans-serif";
    c.textAlign = "center";
    c.fillText("Scratch here", 140, 100);
    c.globalCompositeOperation = "destination-out";
  }, []);
  function rub(e) {
    if (!e.buttons && e.type !== "pointerdown") return;
    const el = ref.current,
      r = el.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 280) / r.width,
      y = ((e.clientY - r.top) * 190) / r.height;
    if (x < 0 || x > 280 || y < 0 || y > 190) return;
    const c = el.getContext("2d");
    c.beginPath();
    c.arc(x, y, 24, 0, Math.PI * 2);
    c.fill();
    seen.current.add(Math.floor(x / 24) + 20 * Math.floor(y / 24));
    if (seen.current.size > 12) unlock();
  }
  return (
    <>
      <div className="scratch">
        <strong>₹50</strong>
        <canvas
          width="280"
          height="190"
          ref={ref}
          onPointerDown={rub}
          onPointerMove={rub}
        />
      </div>
      <button className="primary" onClick={unlock}>
        Reveal without scratching
      </button>
    </>
  );
}
function Offer({ unlock, claimed, done, close }) {
  const [stage, set] = useState("start");
  if (claimed)
    return (
      <div className="center">
        <h3>₹50 added to your wallet!</h3>
        <QRCodeSVG value="EAT2FIT-WALLET50" size={144} />
        <p>
          {!done && "Use it with ₹100 off your first order."} Any unused balance
          stays in your wallet.
        </p>
        <button className="primary" onClick={close}>
          Back to menu
        </button>
      </div>
    );
  if (stage === "scratch") return <Scratch unlock={unlock} />;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        set("scratch");
      }}
    >
      <p>Scratch to reveal a guaranteed ₹50 in wallet credits.</p>
      <label>
        Mobile number (+91)
        <input
          autoComplete="off"
          placeholder="9000000000"
          type="tel"
          inputMode="numeric"
          pattern="[6-9][0-9]{9}"
          required
          maxLength="10"
          title="Enter a 10-digit Indian mobile number"
        />
      </label>
      <p className="muted">
        Demo only. Use 9000000000. No number is saved, sent or verified.
      </p>
      <button className="primary">Get scratch card</button>
    </form>
  );
}
function App() {
  const [user, save] = useState(load),
    [page, go] = useState("Menu"),
    [trail, setTrail] = useState([]),
    [panel, setPanel] = useState(""),
    [diet, filter] = useState("All dishes"),
    [search, type] = useState(""),
    [use, redeem] = useState(true),
    [now, tick] = useState(new Date());
  const dialog = useRef();
  const menuHeading = useRef();
  const [welcome, setWelcome] = useState(true);
  const [rushNotice, setRushNotice] = useState(true);
  useEffect(() => {
    if (page !== "Menu" || panel) {
      setRushNotice(false);
      setWelcome(false);
    }
  }, [page, panel]);
  useEffect(() => {
    const greeting = setTimeout(() => setWelcome(false), 8000);
    const timer = setTimeout(() => setRushNotice(false), 13000);
    return () => {
      clearTimeout(greeting);
      clearTimeout(timer);
    };
  }, []);
  const { bag, fav, credits, orders } = user;
  const { day, key: date } = today(now);

  const menu = all
    .filter((d) => d.days.includes(day))
    .map((d) => ({ ...d, price: d.price * (day === 5 ? 0.5 : 1) }));
  const items = menu.filter((d) => bag[d.name]);
  const count = items.reduce((n, d) => n + bag[d.name], 0);
  const total = items.reduce((n, d) => n + bag[d.name] * d.price * 100, 0);
  const cost = bill(
    total,
    !orders.length && !gateway,
    credits,
    use && !gateway,
  );
  const selected = typeof panel === "object" ? panel : null;
  const update = (patch) => save((u) => ({ ...u, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(user));
    } catch {}
  }, [user]);
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (panel) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    } else dialog.current.close();
  }, [panel]);
  function change(d, n) {
    update({ bag: { ...bag, [d.name]: Math.max(0, (bag[d.name] || 0) + n) } });
  }
  function qty(d) {
    const num = bag[d.name];
    return num ? (
      <div className="qty">
        <button aria-label={"Remove " + d.name} onClick={() => change(d, -1)}>
          <Minus />
        </button>
        {num}
        <button aria-label={"Add " + d.name} onClick={() => change(d, 1)}>
          <Plus />
        </button>
      </div>
    ) : (
      <button
        className="add"
        aria-label={"Add " + d.name}
        onClick={() => change(d, 1)}
      >
        <Plus size={19} /> Add
      </button>
    );
  }
  function place(payment) {
    if (!items.length || today().key !== date) {
      tick(new Date());
      return;
    }
    const order = {
      date,
      details: items.map((d) => bag[d.name] + " × " + d.name).join(", "),
      ...cost,
      ...payment,
      rows: items.map((d) => ({
        name: d.name,
        qty: bag[d.name],
        unit: d.price * 100,
      })),
      lines: items.map(
        (d) =>
          bag[d.name] +
          " × " +
          d.name +
          " " +
          money(d.price * 100 * bag[d.name]) +
          (day === 5 ? " (50% off)" : ""),
      ),
    };
    update({
      orders: [order, ...orders],
      bag: {},
      credits: cost.balance,
    });
    redeem(true);
    // Never return to an already submitted checkout.
    setTrail((t) => t.filter((step) => !step.panel));
    setPanel("Order complete");
  }
  function remember() {
    const step = {
      page,
      panel,
      diet,
      search,
      y: window.scrollY,
      inside: dialog.current.scrollTop,
    };
    setTrail((t) => [...t, step]);
  }
  function show(next) {
    if (next === panel) return;
    if (next) remember();
    else
      setTrail((t) =>
        t.slice(
          0,
          t.findLastIndex((step) => !step.panel),
        ),
      );
    setPanel(next);
  }
  function back() {
    const last = trail.at(-1);
    if (!last) return;
    setTrail((t) => t.slice(0, -1));
    go(last.page);
    filter(last.diet);
    type(last.search);
    setPanel(last.panel);
    requestAnimationFrame(() => {
      window.scrollTo(0, last.y);
      dialog.current.scrollTop = last.inside;
    });
  }
  const backButton = (
    <button className="stepBack" onClick={back}>
      <ArrowLeft size={18} />
      Back
    </button>
  );
  function navigate(t) {
    if (t === "Menu") setTrail([]);
    else if (t !== page || panel) remember();
    go(t);
    filter("All dishes");
    type("");
    setPanel("");
    window.scrollTo(0, 0);
  }
  const visible = menu.filter(
    (d) =>
      (page !== "Favourites" || fav.includes(d.name)) &&
      (diet === "All dishes" ||
        (diet === "Vegan"
          ? d.vegan
          : diet === "Keto"
            ? d.keto
            : d.veg === (diet === "Veg"))) &&
      (d.name + " " + d.ingredients)
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  return (
    <>
      {welcome && (
        <Welcome
          dismiss={() => {
            setWelcome(false);
            setRushNotice(false);
          }}
        />
      )}
      {!welcome && rushNotice && (
        <aside className="rushNotice" aria-label="Order ahead">
          <Clock3 size={23} aria-hidden="true" />
          <div role="status">
            <b>Beat the rush</b>
            <div>Order ahead to save time.</div>
          </div>
          <button
            className="rushOrder"
            onClick={() => {
              setRushNotice(false);
              menuHeading.current?.focus({ preventScroll: true });
              menuHeading.current?.scrollIntoView({ block: "start" });
            }}
          >
            Order now
          </button>
          <button
            aria-label="Dismiss reminder"
            onClick={() => setRushNotice(false)}
          >
            <X size={17} />
          </button>
        </aside>
      )}
      <header>
        <div className="wrap line">
          <button className="brand" onClick={() => navigate("Menu")}>
            <Salad size={37} strokeWidth={2.3} />
            Eat To Fit Cafe
          </button>
          <nav>
            {["Menu", "Favourites", "Orders"].map((t) => (
              <button
                key={t}
                aria-current={page === t ? "page" : undefined}
                onClick={() => navigate(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <div className="row">
            <button className="wallet" onClick={() => show("My credits")}>
              <Wallet size={19} />
              {money(credits)}
            </button>
            <button className="bag" onClick={() => show("My bag")}>
              <ShoppingBag size={18} />
              <span>My bag</span>
              <b>{count}</b>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {!panel && trail.length > 0 && backButton}
        {page === "Menu" && (
          <section className="hero">
            <div className="pitch">
              <div className="eyebrow">
                <TicketPercent size={19} />
                {orders.length || gateway
                  ? "MEMBER REWARDS"
                  : "FIRST ORDER PERKS"}
              </div>
              <h1>
                Feel good.
                <br />
                <em>Eat fresh.</em>
              </h1>
              <p>
                {orders.length || gateway
                  ? "Earn 2% in credits on every order."
                  : "₹100 off your first order + ₹50 in wallet credits."}
              </p>
              <button
                className="lime"
                onClick={() =>
                  show(
                    (orders.length && user.walletGift) || gateway
                      ? "My credits"
                      : "Welcome offer",
                  )
                }
              >
                {(orders.length && user.walletGift) || gateway
                  ? "View credits"
                  : user.walletGift
                    ? "View reward"
                    : "Scratch & save"}{" "}
                <ArrowUpRight size={19} />
              </button>
            </div>
            <div className="bowl">
              <img
                src={all.find((d) => d.image === "d18").photo}
                alt="Korean bibimbap"
              />
            </div>
            <svg
              className="art"
              viewBox="0 0 200 260"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="4"
              aria-hidden="true"
            >
              <path d="M52 39l-16-16m40 11L72 6M41 59l-29-5M174 189q-12 18-44 19 33 1 34 33 2-31 30-35-24-1-20-17Z" />
            </svg>
            <div className="seal">
              <span>2%</span> CREDITS
            </div>
          </section>
        )}
        {page === "Menu" && <EliteInvite onClick={() => show("Elite Gym")} />}
        <div className="perks">
          <b>
            {day === 5
              ? "Today · Half price on every dish"
              : "Friday special · 50% off all dishes"}
          </b>
          <button onClick={() => show("Find us")}>Café contact ↗</button>
        </div>
        {page === "Orders" ? (
          <>
            <h2>My orders</h2>
            <p>Test orders saved on this browser.</p>
            {!orders.length && (
              <button className="pill" onClick={() => navigate("Menu")}>
                Browse today’s menu
              </button>
            )}
            {orders.map((o, i) => (
              <div className="record" key={i}>
                <b>
                  {o.date} · {money(o.due)}
                </b>
                <p>{o.details}</p>Earned {money(o.earned)} · Used{" "}
                {money(o.spent)}
                {o.id && <Receipt o={o} />}
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="line headline" ref={menuHeading} tabIndex={-1}>
              <h2>{page === "Menu" ? "Today’s menu" : page}</h2>
              <div className="date">
                <CalendarDays size={17} />
                {now.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  timeZone: "Asia/Kolkata",
                })}
              </div>
            </div>
            <div className="line filters">
              <div className="row">
                {["All dishes", "Veg", "Non-veg", "Vegan", "Keto"].map(
                  (t, i) => {
                    const Icon = [Utensils, Leaf, Drumstick, Sprout, Flame][i];
                    return (
                      <button
                        key={t}
                        className="pill"
                        aria-pressed={diet === t}
                        onClick={() => filter(t)}
                      >
                        <Icon size={16} />
                        {t}
                      </button>
                    );
                  },
                )}
              </div>
              <label className="search">
                <Search size={19} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Search dishes or ingredients"
                  aria-label="Search menu"
                />
              </label>
            </div>
            <div className="grid">
              {visible.map((d) => (
                <article key={d.name}>
                  <Preview d={d} open={() => show(d)} />
                  <button
                    aria-label={"Favourite " + d.name}
                    className="heart"
                    aria-pressed={fav.includes(d.name)}
                    onClick={() =>
                      update({
                        fav: fav.includes(d.name)
                          ? fav.filter((x) => x !== d.name)
                          : [...fav, d.name],
                      })
                    }
                  >
                    <Heart size={19} />
                  </button>
                  <div className="info">
                    <button className="dish" onClick={() => show(d)}>
                      <i
                        className={d.veg ? "veg" : "meat"}
                        aria-label={d.veg ? "Vegetarian" : "Non-vegetarian"}
                      />
                      {d.name}
                    </button>
                    <div className="muted">
                      {d.vegan ? "Vegan" : d.veg ? "Vegetarian" : "Non-veg"}{" "}
                      {d.keto ? " · Keto-style" : ""} ·{" "}
                      {d.macros
                        ? d.macros[0] + "g protein"
                        : d.ingredients.split(",").slice(0, 2).join(", ")}
                    </div>
                    <div className="line">
                      <strong>₹{d.price}</strong>
                      {qty(d)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!visible.length && (
              <p>
                {page === "Favourites" && !fav.length
                  ? "Tap a heart on the menu to save a favourite."
                  : "No dishes match your filters."}{" "}
                <button onClick={() => navigate("Menu")}>
                  Show all dishes
                </button>
              </p>
            )}
          </>
        )}
        <footer>
          Eat To Fit Cafe · Demo café · Photos are illustrative. Check
          ingredients with the kitchen before ordering.
        </footer>
      </main>
      <Basil key={date} menu={menu} open={show} />
      <dialog
        ref={dialog}
        onCancel={() => show("")}
        onClick={(e) => {
          if (e.target === dialog.current) show("");
        }}
      >
        <div className="inside">
          <div className="line top">
            {trail.length > 0 && backButton}
            <h3>{selected?.name || panel}</h3>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {selected && (
            <>
              <img className="detail" src={selected.photo} alt="" />
              <h4>
                {selected.veg ? "Vegetarian" : "Non-vegetarian"} ·{" "}
                {selected.kcal
                  ? selected.kcal + " kcal"
                  : selected.vegan
                    ? "Vegan"
                    : selected.keto
                      ? "Keto-style"
                      : "House recipe"}
              </h4>
              <p>{selected.ingredients}</p>
              <div className="nutrition">
                {selected.macros?.map((v, i) => (
                  <div key={i}>
                    <b>{v}g</b>
                    {["Protein", "Carbs", "Fat", "Fibre"][i]}
                  </div>
                ))}
              </div>
              <div className="line">
                <strong>₹{selected.price}</strong>
                {qty(selected)}
              </div>
              <button className="primary" onClick={() => show("My bag")}>
                View bag ({count})
              </button>
            </>
          )}
          {panel === "Elite Gym" && <EliteForm />}
          {panel === "Welcome offer" && (
            <Offer
              done={orders.length > 0}
              claimed={user.walletGift}
              unlock={() => {
                save((u) =>
                  u.walletGift
                    ? u
                    : { ...u, walletGift: true, credits: u.credits + 5000 },
                );
                redeem(true);
              }}
              close={() => show("")}
            />
          )}

          {panel === "My credits" && (
            <>
              <h2>{money(credits)}</h2>
              <p>
                Earn 2% on your demo order total after discounts. Apply your
                balance in the bag next time. Credits stay in this browser and
                have no cash value.
              </p>
              <button className="primary" onClick={() => navigate("Orders")}>
                See order history
              </button>
            </>
          )}
          {panel === "Find us" && (
            <>
              <p>{cafe.name}</p>
              <p>
                {cafe.phone ? (
                  <a href={"tel:" + cafe.phone}>Call café · {cafe.phone}</a>
                ) : (
                  "Café · +91 00000 00000 (placeholder only)"
                )}
              </p>
            </>
          )}
          {panel === "Checkout" && (
            <Checkout
              cost={cost}
              count={count}
              place={place}
              bag={bag}
              back={back}
            />
          )}
          {panel === "My bag" &&
            (!count ? (
              <>
                <p>Your bag is empty.</p>
                <button className="primary" onClick={() => navigate("Menu")}>
                  Browse menu
                </button>
              </>
            ) : (
              <>
                {items.map((d) => (
                  <div key={d.name} className="line entry">
                    <img src={d.photo} alt="" />
                    <div>
                      {d.name}
                      <br />
                      <b>₹{bag[d.name] * d.price}</b>
                    </div>
                    {qty(d)}
                  </div>
                ))}
                {!gateway && !user.walletGift && (
                  <button
                    className="pill"
                    onClick={() => show("Welcome offer")}
                  >
                    <TicketPercent /> Scratch for ₹50
                  </button>
                )}
                <p className="line">
                  Subtotal <b>{money(total)}</b>
                </p>
                {!gateway && !orders.length && (
                  <p className="line">
                    First order <b>−{money(cost.discount)}</b>
                  </p>
                )}
                {!gateway && credits > 0 && (
                  <label className="row">
                    <input
                      type="checkbox"
                      checked={use}
                      onChange={(e) => redeem(e.target.checked)}
                    />
                    Use {money(Math.min(credits, total - cost.discount))}{" "}
                    credits
                  </label>
                )}
                <Savings cost={cost} />
                <h3 className="line">
                  Total <span>{money(cost.due)}</span>
                </h3>
                <p>Earn {money(cost.earned)} in credits on this order.</p>
                <p className="muted">
                  Simulation only. No payment or food delivery.
                </p>
                <button className="primary" onClick={() => show("Checkout")}>
                  Continue to checkout
                </button>
              </>
            ))}
          {panel === "Order complete" && (
            <>
              <Receipt o={orders[0]} />
              <p>
                Demo order recorded. You earned {money(orders[0].earned)} in
                credits.
              </p>
              <button className="primary" onClick={() => navigate("Orders")}>
                View orders
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
