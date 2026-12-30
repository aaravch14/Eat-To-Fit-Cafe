import React, { useEffect, useRef } from "react";
import { answer } from "./shop";
export default function Basil({ menu, open }) {
  const mount = useRef();
  const openDish = useRef(open);
  openDish.current = open;
  useEffect(() => {
    const host = document.createElement("div");
    mount.current.append(host);
    const root = host.attachShadow({ mode: "open" });
    const icon = (d) =>
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

    function robot() {
      return `<svg class="robot" viewBox="0 0 80 80" aria-hidden="true">
 <circle cx="40" cy="40" r="38" fill="#235646"/>
 <path fill="#bde39d" d="M39 28Q18 30 19 12Q39 13 39 28M41 28Q40 10 60 10Q59 28 41 28"/>
 <rect x="13" y="30" width="54" height="27" rx="13" fill="#fff5df"/>
 <g class="eyes" fill="#205443"><circle cx="27" cy="43" r="4"/><circle cx="53" cy="43" r="4"/></g>
 <path d="M35 45Q40 52 45 45" stroke="#205443" stroke-width="3" fill="none" stroke-linecap="round"/>
 <text x="40" y="69" fill="white" text-anchor="middle" font-size="11" font-weight="bold">Eat2Fit</text></svg>`;
    }
    const expand = icon("M4 10V4h6M14 20h6v-6M4 4l6 6m4 4 6 6");
    const action = (id, title, path) =>
      `<button id="${id}" title="${title}" aria-label="${title}">${icon(path)}</button>`;
    root.innerHTML = `<style>
  :host{--ink:#213c32;--panel:#fffefa;--muted:#52675f;--accent:#236451;--bg:#edf4ee;--line:#d5e4da;position:fixed;right:18px;bottom:max(18px,env(safe-area-inset-bottom));z-index:1000;color:var(--ink);font:15px/1.5 system-ui,sans-serif}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  button,input{font:inherit;color:inherit;border:0;background:none}
  button{cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:12px;transition:background .18s,color .18s}
  button:disabled{opacity:.5;cursor:wait}
  button:hover{color:var(--accent);background:var(--line)}
  button:focus-visible{outline:2px solid var(--accent)}
  .robot{width:40px;filter:drop-shadow(0 0 7px #4da6ff70);flex-shrink:0}
  @media(prefers-reduced-motion:no-preference){.eyes{transform-box:fill-box;transform-origin:center;animation:blink 5s infinite}} @keyframes blink{0%,90%,96%,100%{transform:scaleY(1)}93%{transform:scaleY(.08)}}
  @keyframes rise{from{opacity:0;transform:translateY(9px)}}
  #open{padding:6px 19px 6px 9px;gap:9px;border-radius:40px;font-weight:650;font-size:14px;background:linear-gradient(var(--panel),var(--panel)) padding-box,linear-gradient(125deg,#58ead7,#8382ff) border-box;border:1px solid transparent;box-shadow:0 6px 28px #0004,0 0 25px #47dbea24}
  #chat{position:fixed;display:flex;flex-direction:column;overflow:hidden;border-radius:25px;border:1px solid var(--line);background:radial-gradient(ellipse at 40% 0%,#457aef21,transparent 65%),var(--panel);box-shadow:0 24px 90px #0006,0 0 0 1px #60e7fc20;animation:rise .22s ease-out}
  header,form{display:flex;align-items:center;gap:4px}
  header{padding:12px 14px;border-bottom:1px solid var(--line);cursor:move;touch-action:none;user-select:none}
  header b{flex:1;font-size:14px;margin-left:4px}
  header button,form button{width:38px;height:38px}
  header button{color:var(--muted)}
  main{flex:1;overflow:auto;overscroll-behavior:contain;padding:18px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
  #intro{text-align:center;max-width:415px;margin:auto}
  #intro .robot{width:86px;display:block;margin:6px auto 12px}
  h2{font-size:25px;letter-spacing:-1px;margin:0 0 5px}
  #intro span{color:var(--muted);font-size:14px}
  nav{display:grid;gap:8px;margin:22px 0 0}
  nav button{justify-content:flex-start;gap:12px;padding:13px 15px;border:1px solid var(--line);background:color-mix(in srgb,var(--panel),var(--ink) 4%);font-size:14px;text-align:left}
  nav svg,a{color:var(--accent)}
  nav button:after{content:'';margin-left:auto;width:7px;height:7px;border-top:1.5px solid var(--muted);border-right:1.5px solid var(--muted);transform:rotate(45deg)}
  p{border-radius:17px 17px 17px 4px;padding:12px 15px;background:var(--bg);width:fit-content;max-width:92%;margin:0 0 14px;overflow-wrap:anywhere;white-space:pre-wrap;animation:rise .2s}
  .user{margin-left:auto;background:var(--accent);color:var(--bg);border-radius:17px 17px 4px 17px}
  .refs{display:flex;align-items:center;flex-wrap:wrap;gap:7px;font-size:12px;color:var(--muted);margin-top:12px}
  .refs a{padding:4px 8px;border-radius:9px;border:1px solid var(--line);text-decoration:none}
  .refs a:hover{text-decoration:underline}
  .waiting{color:var(--muted);animation:pulse .85s infinite alternate}
  @keyframes pulse{to{opacity:.55}}
  form{margin:0 14px;padding:7px;border-radius:18px;background:var(--bg);border:1px solid var(--line)}
  #mic{background:transparent;color:var(--accent);flex-shrink:0}
  #mic:hover{background:var(--line)}
  #mic[aria-pressed=true]{background:#ff647c;color:#160611}
  #mic svg{width:22px;height:22px}
  #mic[aria-pressed=true] svg{fill:currentColor}
  form:focus-within{border-color:var(--accent)}
  input{flex:1;min-width:0;padding-left:9px;outline:none;font-size:16px}
  input::placeholder{color:var(--muted)}
  #send{background:#008968;color:white;border-radius:50%;width:44px;height:44px;flex:none;padding:0}
  #send:hover{background:#00765b}
  #send svg{fill:currentColor;stroke:none;width:24px;height:24px;margin-left:3px}
  small{font-size:11px;text-align:center;color:var(--muted);padding:9px 4px 13px}
  #grip{position:absolute;left:0;top:0;padding:5px;width:24px;height:24px;cursor:nwse-resize;touch-action:none;color:var(--muted)}
  @media(max-width:560px){header{cursor:auto;padding:9px}#grip{display:none}#intro .robot{width:62px}nav{margin-top:14px}}
  @media(prefers-reduced-motion:reduce){*,.robot,.waiting,#chat{animation:none}}
  .pick{width:100%;display:flex;gap:9px;background:white;padding:7px;margin-top:6px;text-align:left;font-size:13px}.pick img{width:40px;height:40px;object-fit:cover;border-radius:9px}.pick b{margin-left:auto}.more{color:var(--accent);font-weight:bold;padding:8px;font-size:13px}nav{gap:6px;margin-top:12px}nav button{padding:7px 12px}#intro .robot{width:62px;margin:0 auto 5px}
 </style>
  <button id="open" aria-expanded="false" aria-controls="chat">${robot()}Ask Basil</button>
  <section hidden id="chat" role="dialog" aria-label="Ask Basil">
  <header>${robot()}<b>Eat To Fit Cafe · Basil</b>
  <button id="size" aria-label="Expand chat" title="Expand chat">${expand}</button>
  ${action("close", "Close chat", "M5 5L19 19M19 5L5 19")}</header>
  <main><div id="intro">${robot()}<h2>Hi, I’m Basil!</h2><span>General questions use Cloudflare AI.</span>
  <nav aria-label="Frequently asked questions">${["What’s on the menu today?", "Which dishes are vegetarian?", "What’s available for non-veg?", "Do you have vegan options?", "How much is delivery?", "How do I earn credits?"].map((q) => `<button type="button">${q}</button>`).join("")}</nav></div>
  <div role="log" aria-label="Conversation"></div></main>
  <form><button id="faq" type="button" aria-label="Frequently asked questions" title="FAQs">?</button><input aria-label="Your question" placeholder="Ask a question…" maxlength="180" required autocomplete="off"><button id="mic" type="button" aria-label="Dictate question"></button>${action("send", "Send question", "M2 3L23 12L2 21V14L16 12L2 10Z")}</form>
  <small role="status">Voice may use your browser’s speech service. Avoid private details.</small>
  <div id="grip" title="Drag to resize">${icon("M5 18L18 5M5 12l7-7")}</div></section>`;
    const el = (s) => root.querySelector(s);
    const panel = el("#chat"),
      log = el("[role=log]"),
      input = el("input"),
      main = el("main");
    let box,
      full = false;
    const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
    function layout() {
      const v = window.visualViewport,
        W = v?.width || innerWidth,
        H = v?.height || innerHeight;
      const mobile = W <= 560,
        pad = full ? 0 : mobile ? 8 : 16;
      let w = Math.min(box?.w || 410, W - 2 * pad),
        h = Math.min(box?.h || 610, H - 2 * pad);
      if (full || mobile) {
        w = W - 2 * pad;
        h = H - 2 * pad;
      }
      const x = clamp(box?.x ?? W, pad, W - w - pad),
        y = clamp(box?.y ?? H, pad, H - h - pad);
      Object.assign(panel.style, {
        width: w + "px",
        height: h + "px",
        left: x + (v?.offsetLeft || 0) + "px",
        top: y + (v?.offsetTop || 0) + "px",
        borderRadius: full ? "0" : "23px",
      });
      el("#grip").hidden = full;
    }
    window.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("resize", layout);
    window.visualViewport?.addEventListener("scroll", layout);
    for (const handle of [el("header"), el("#grip")]) {
      handle.onpointerdown = (e) => {
        if (
          full ||
          innerWidth <= 560 ||
          e.target.closest("button") ||
          e.button !== 0
        )
          return;
        const { x, y, width: w, height: h } = panel.getBoundingClientRect();
        handle.setPointerCapture(e.pointerId);
        handle.onpointermove = (m) => {
          const dx = m.clientX - e.clientX,
            dy = m.clientY - e.clientY;
          if (handle.id === "grip") {
            const width = clamp(w - dx, 345, x + w - 16),
              height = clamp(h - dy, 355, y + h - 16);
            box = { x: x + w - width, y: y + h - height, w: width, h: height };
          } else box = { x: x + dx, y: y + dy, w, h };
          layout();
        };
        handle.onlostpointercapture = () => (handle.onpointermove = null);
      };
    }
    el("#size").onclick = () => {
      full = !full;
      const b = el("#size");
      b.innerHTML = full ? icon("M10 4v6H4m16 4h-6v6M4 4l6 6m4 4 6 6") : expand;
      b.ariaLabel = b.title = full ? "Restore chat" : "Expand chat";
      layout();
    };
    function toggle(open) {
      if (!open) cancelVoice();
      el("#chat").hidden = !open;
      el("#open").hidden = open;
      el("#open").setAttribute("aria-expanded", String(open));
      layout();
      (open ? el("#close") : el("#open")).focus({ preventScroll: true });
    }
    el("#open").onclick = () => toggle(true);
    el("#close").onclick = () => toggle(false);
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") toggle(false);
    });
    let pending = false;
    const mic = el("#mic"),
      hint = el("small"),
      defaultHint = hint.textContent;
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    const microphone = icon(
      "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6",
    );
    let session = null;
    function voiceUI(active, message) {
      mic.innerHTML = active ? icon("M6 6h12v12H6z") : microphone;
      mic.title = mic.ariaLabel = active
        ? "Stop listening"
        : "Dictate question";
      mic.setAttribute("aria-pressed", String(active));
      input.readOnly = active;
      for (const button of root.querySelectorAll("#send,nav button"))
        button.disabled = active || pending;
      hint.textContent = message;
    }
    function finish(message, abort = false) {
      const old = session;
      session = null;
      clearTimeout(old?.timer);
      if (abort) old?.abort();
      voiceUI(false, message);
    }
    function cancelVoice() {
      if (session) finish(defaultHint, true);
    }
    window.addEventListener("pagehide", cancelVoice);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelVoice();
    });
    input.addEventListener("input", () => {
      hint.textContent = defaultHint;
    });
    mic.onclick = () => {
      if (pending) return;
      if (session) {
        const current = session;
        hint.textContent = "Finishing dictation…";
        clearTimeout(current.timer);
        current.timer = setTimeout(cancelVoice, 3500);
        current.stop();
        return;
      }
      if (!Speech) {
        hint.textContent =
          "Voice unavailable here. Try Chrome or your keyboard mic.";
        return;
      }
      const prefix = input.value.trimStart();
      if (prefix.length >= 180) {
        hint.textContent = "Shorten your question first (180 characters max).";
        return;
      }
      try {
        const rec = (session = new Speech());
        rec.lang =
          navigator.languages?.find((l) => /^en\b/i.test(l)) || "en-IN";
        rec.continuous = false;
        rec.interimResults = true;
        let heard = false,
          clipped = false;
        voiceUI(true, "Allow microphone access to dictate in English.");
        rec.onstart = () => {
          if (session === rec)
            hint.textContent = "Listening… Tap the square to stop.";
        };
        rec.onresult = (e) => {
          if (session !== rec) return;
          const words = Array.from(e.results, (r) => r[0].transcript.trim())
            .join(" ")
            .trim();
          if (!words) return;
          heard = true;
          const draft = [prefix.trimEnd(), words].filter(Boolean).join(" ");
          clipped = draft.length > 180;
          input.value = draft.slice(0, 180);
          input.scrollLeft = input.scrollWidth;
        };
        rec.onerror = (e) => {
          if (session !== rec) return;
          const errors = {
            "not-allowed":
              "Mic blocked. Allow microphone access in site settings.",
            "service-not-allowed":
              "Speech service blocked. Try your keyboard mic.",
            "no-speech": "No speech heard. Tap the mic to try again.",
            "audio-capture": "No microphone available. Check your device.",
            network: "Speech service unavailable. Try again or type.",
          };
          finish(errors[e.error] || "Dictation stopped. Try again or type.");
        };
        rec.onend = () => {
          if (session !== rec) return;
          finish(
            clipped
              ? "Trimmed to 180 characters. Review before sending."
              : heard
                ? "Review your question, then tap Send."
                : "No speech heard. Tap the mic to try again.",
          );
        };
        rec.timer = setTimeout(
          () => finish("Dictation timed out. Review your question.", true),
          30000,
        );
        rec.start();
      } catch {
        finish("Couldn’t start dictation. Try again or type.", true);
      }
    };
    voiceUI(false, defaultHint);
    async function ask(q) {
      if (!q || pending) return;
      if (root.activeElement?.closest("nav")) el("#close").focus();
      hint.textContent = defaultHint;
      pending = true;
      const buttons = root.querySelectorAll("form button,nav button");
      buttons.forEach((b) => (b.disabled = true));
      const user = document.createElement("p"),
        reply = document.createElement("p");
      user.className = "user";
      user.textContent = q;

      reply.textContent = "Thinking…";
      el("#intro").hidden = true;
      reply.className = "waiting";
      log.append(user, reply);
      main.scrollTop = main.scrollHeight;

      let result = answer(q, menu);
      if (result.general) {
        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: q }),
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) throw Error();
          const data = await response.json();
          result = data.menu
            ? {
                text: "I can only suggest dishes from today’s menu. Here are some options.",
                dishes: menu,
              }
            : data;
        } catch {
          result = {
            text: "General chat is offline. You can still ask about the menu, delivery or rewards.",
          };
        }
      }
      reply.className = "";
      reply.textContent = result.text;
      if (result.dishes?.length) {
        let index = 0;
        const more = document.createElement("button");
        more.className = "more";
        more.onclick = () => {
          more.remove();
          for (const d of result.dishes.slice(index, index + 4)) {
            const btn = document.createElement("button"),
              img = document.createElement("img"),
              price = document.createElement("b");
            btn.className = "pick";
            img.src = d.photo;
            img.alt = "";
            price.textContent = "₹" + d.price;
            btn.append(img, d.name, price);
            btn.onclick = () => {
              toggle(false);
              openDish.current(d);
            };
            reply.append(btn);
          }
          index += 4;
          if (index < result.dishes.length) {
            more.textContent =
              "Show more (" + (result.dishes.length - index) + ")";
            reply.append(more);
          }
          main.scrollTop = main.scrollHeight;
        };
        more.click();
      }
      pending = false;
      buttons.forEach((b) => (b.disabled = false));
      while (log.children.length > 40) log.firstChild.remove();
      main.scrollTop = Math.min(
        main.scrollHeight,
        reply.offsetTop - main.offsetTop,
      );
    }
    el("#faq").onclick = () => {
      el("#intro").hidden = false;
      main.scrollTop = 0;
    };
    el("form").onsubmit = (e) => {
      e.preventDefault();
      if (pending || session) return;
      ask(input.value.trim());
      input.value = "";
    };
    root
      .querySelectorAll("nav button")
      .forEach((b) => (b.onclick = () => ask(b.textContent)));

    return () => {
      cancelVoice();
      window.removeEventListener("pagehide", cancelVoice);
      window.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("resize", layout);
      window.visualViewport?.removeEventListener("scroll", layout);
      host.remove();
    };
  }, []);
  return <div ref={mount} />;
}
