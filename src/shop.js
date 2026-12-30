export function today(date = new Date()) {
  const key = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
  }).format(date);
  return { key, day: new Date(key + "T00:00Z").getUTCDay() };
}

export function answer(question, menu) {
  const q = question
    .toLowerCase()
    .trim()
    .replace(/non[ -]?veg\w*/g, "nonveg");
  const non = /\b(nonveg|meat)\b/.test(q),
    veg = /\bveg/.test(q);
  const budget = q.match(/(?:under|below|within|up to)\s*(?:₹|rs\.?)?\s*(\d+)/);
  const category = menu.filter(
    (d) =>
      (veg === non || d.veg === veg) &&
      (!q.includes("vegan") || d.vegan) &&
      (!q.includes("keto") || d.keto) &&
      (!budget ||
        d.price < Number(budget[1]) + (/within|up to/.test(q) ? 1 : 0)),
  );
  const exact = category.filter((d) => q.includes(d.name.toLowerCase()));
  if (exact.length)
    return {
      text:
        exact.length === 1
          ? exact[0].ingredients
          : "Tap a dish to see its ingredients.",
      dishes: exact,
    };
  const terms =
    q
      .match(/[a-z]{3,}/g)
      ?.filter(
        (x) =>
          ![
            "the",
            "and",
            "for",
            "are",
            "with",
            "what",
            "which",
            "some",
            "can",
            "have",
            "any",
            "how",
            "you",
            "show",
            "give",
            "today",
            "under",
            "available",
            "veg",
            "vegan",
            "vegetarian",
            "nonveg",
            "keto",
            "your",
            "menu",
            "people",
            "dish",
            "dishes",
            "options",
            "like",
            "want",
            "eat",
            "recommend",
            "food",
            "there",
            "please",
            "suggest",
            "order",
          ].includes(x),
      ) || [];
  const matching = terms.filter((t) =>
    menu.some((d) =>
      d.name
        .toLowerCase()
        .split(/[^a-z]+/)
        .includes(t),
    ),
  );
  const hits = category.filter((d) =>
    matching.every((t) =>
      d.name
        .toLowerCase()
        .split(/[^a-z]+/)
        .includes(t),
    ),
  );
  if (!matching.length) {
    if (/deliver|takeaway|dine.in/.test(q))
      return {
        text: "Choose dine-in, takeaway or home delivery. Delivery within 10 km costs ₹49, or is free above ₹1,000 after discounts and before credits.",
      };
    if (/credit|cashback|discount|scratch|wallet|friday/.test(q))
      return {
        text: "Get ₹100 off your first demo order, scratch for ₹50 wallet credit and earn 2% on food paid for. All dishes are half price on Fridays.",
      };
  }
  if (/allerg|intolerance/.test(q))
    return {
      text: "Please confirm ingredients and cross-contact with the café before ordering.",
    };
  const food =
    veg ||
    non ||
    budget ||
    matching.length ||
    /\b(menu|keto|dishes|dish|options|food|eat|meals?|serve|recommend\w*|suggest\w*|order|recipe|breakfast|lunch|dinner|snack|drinks?|burger|sushi|pasta|pizza|sandwich|momos|tacos|steak|fries|noodles|dessert|ramen|salad|coffee|chai|tea|soup|rice|protein|tofu|seafood)\b|do you have|can i get/.test(
      q,
    );
  if (!food) return { general: true };
  if (!category.length)
    return { text: "No dishes match those filters today.", dishes: [] };
  if (
    !hits.length ||
    (!matching.length && terms.length && !/menu|options|vegan|veg|keto/.test(q))
  )
    return {
      text: "I couldn’t confirm an exact match. Here are options from today’s menu.",
      dishes: category,
    };
  return { text: "Available today · Tap a dish for details.", dishes: hits };
}
// Integer paise throughout, rounded once per reward.
export function bill(total, offer, balance, use) {
  const discount = offer ? Math.min(total, 10000) : 0;
  const spent = use ? Math.min(balance, total - discount) : 0;
  const due = total - discount - spent;
  const earned = Math.round(due * 0.02);
  return { discount, spent, due, earned, balance: balance - spent + earned };
}
