import React, { useState } from "react";
import { Dumbbell, ArrowUpRight } from "lucide-react";

const live = import.meta.env.VITE_ELITE_OPEN === "true";
export function EliteInvite({ onClick }) {
  return (
    <button className="eliteInvite" onClick={onClick}>
      <span className="gymIcon">
        <Dumbbell size={28} />
      </span>
      <span>
        <small>ELITE GYM · {live ? "FREE ENTRY" : "PREVIEW"}</small>
        <strong>3 FREE memberships every week</strong>
      </span>
      <span className="gymLink">
        {live ? "Enter for free" : "Preview form"} <ArrowUpRight size={17} />
      </span>
    </button>
  );
}

export function EliteForm() {
  const [status, set] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (!live) return set("preview");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    set("sending");
    try {
      const response = await fetch("/api/elite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(12000),
      });
      if (response.status !== 201) throw Error();
      set("saved");
    } catch {
      set("error");
    }
  }
  if (status === "preview" || status === "saved")
    return (
      <section role="status">
        <h3>{live ? "Thank you! Your entry is in." : "Thanks for trying the preview!"}</h3>
        <p>
          {live
            ? "We received your free entry. If we pick your plan, we’ll message you on WhatsApp."
            : "This was a demo. Entries are closed, so nothing was submitted or saved."}
        </p>
      </section>
    );
  return (
    <form className="gymForm" onSubmit={submit} autoComplete="off">
      <b>3 FREE Elite Gym memberships each week</b>
      <p>
        <strong>Free to enter.</strong> No purchase needed. Tell us your fitness goal and one step you’ll take to reach it.
      </p>
      <p>
        Each week, our café team picks three clear, practical plans. Each person gets a free membership. Enter once a week by Sunday at 11:59 pm IST.
      </p>
      {!live && (
        <p className="sample">
          Preview only · Entries are closed. These are sample details.
        </p>
      )}
      <fieldset disabled={!live || status === "sending"}>
        <label>
          Name
          <input
            name="name"
            required
            maxLength={60}
            defaultValue={live ? "" : "Demo Guest"}
          />
        </label>
        <label>
          WhatsApp number (+91)
          <input
            name="phone"
            type="tel"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            placeholder="10 digits"
            defaultValue={live ? "" : "0000000000"}
          />
        </label>
        <label>
          City
          <input
            name="city"
            required
            maxLength={60}
            defaultValue={live ? "" : "New Delhi"}
          />
        </label>
        <div className="gymPair">
          <label>
            Age
            <input
              type="number"
              name="age"
              required
              min="18"
              max="120"
              defaultValue={live ? "" : "25"}
            />
          </label>
          <label>
            Gender
            <select name="gender" required>
              {["Male", "Female"].map(
                (g) => (
                  <option key={g}>{g}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <label>
          My goal and plan
          <textarea
            name="plan"
            required
            minLength={10}
            maxLength={300}
            placeholder="Skip medical or private details"
            defaultValue={
              live
                ? ""
                : "I want to improve my balance by practising yoga twice a week."
            }
          />
        </label>
        <label className="consent">
          <input name="entry" required type="checkbox" defaultChecked={!live} />
          I’m 18+ and agree to the café storing my entry and contacting me on
          WhatsApp about this application.
        </label>
        <label className="consent">
          <input name="offers" type="checkbox" />
          Optional · Send me occasional café offers on WhatsApp. Reply STOP to
          opt out. This won’t affect selection.
        </label>
      </fieldset>
      {status === "error" && (
        <p role="alert">
          Entry not confirmed. Check your details or try again later.
        </p>
      )}
      <button className="primary" disabled={status === "sending"}>
        {!live
          ? "Preview confirmation"
          : status === "sending"
            ? "Submitting…"
            : "Submit free entry"}
      </button>
    </form>
  );
}
