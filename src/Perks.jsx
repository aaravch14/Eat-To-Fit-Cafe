import React from "react";
import { BadgeCheck, Check } from "lucide-react";

export function Tables({ table, pick }) {
  return (
    <section className="seating" aria-label="Choose a table">
      <div className="line">
        <b>Choose your table</b>
        <small aria-live="polite">
          {table ? "Table " + table + " selected" : "8 tables"}
        </small>
      </div>
      <div className="tables">
        {Array.from({ length: 8 }, (_, i) => {
          const n = i + 1;
          return (
            <button
              type="button"
              key={n}
              aria-label={"Table " + n}
              aria-pressed={table === n}
              onClick={() => pick(n)}
            >
              <svg viewBox="0 0 80 80" aria-hidden="true">
                {[0, 90, 180, 270].map((angle) => (
                  <g key={angle} transform={"rotate(" + angle + " 40 40)"}>
                    <rect
                      x="28"
                      y="2"
                      width="24"
                      height="15"
                      rx="6"
                      fill="currentColor"
                    />
                    <path
                      d="M32 6H48"
                      stroke="white"
                      opacity=".55"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
                <rect
                  x="16"
                  y="18"
                  width="48"
                  height="48"
                  rx="16"
                  fill="#c49769"
                />
                <rect
                  x="16"
                  y="15"
                  width="48"
                  height="48"
                  rx="16"
                  fill="#f7d9af"
                />
                <rect
                  x="19"
                  y="18"
                  width="42"
                  height="42"
                  rx="13"
                  fill="none"
                  stroke="#dfb781"
                />
                <text
                  x="40"
                  y="46"
                  fill="#513820"
                  fontSize="21"
                  fontWeight="800"
                  textAnchor="middle"
                >
                  {n}
                </text>
              </svg>
              {table === n && <Check size={16} strokeWidth={3} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Savings({ cost }) {
  const saved = cost.discount + cost.spent;
  if (!saved) return null;
  const cash = (n) => "₹" + (n / 100).toLocaleString("en-IN");
  return (
    <div className="savings" role="status">
      <BadgeCheck size={30} />
      <div>
        <strong>You saved {cash(saved)}!</strong>
        <div>
          {[
            cost.discount && cash(cost.discount) + " first order",
            cost.spent && cash(cost.spent) + " wallet",
          ]
            .filter(Boolean)
            .join(" + ")}
        </div>
      </div>
      <div key={saved} aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              background: ["#ef946d", "#298e72", "#c6a4e4", "#edbd41"][i % 4],
              animationDelay: (i % 5) * 60 + "ms",
            }}
          />
        ))}
      </div>
    </div>
  );
}
