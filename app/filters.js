// Deal Lantern — search, filter and sort.
// Pure functions over the DEALS array in data.js. No network, no storage,
// no side effects: given the same deals and the same settings, the result is
// always the same list in the same order.

function discountOf(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return (deal.usual - deal.sale) / deal.usual;
}

function signalRank(deal) {
  // New lows first, then strong prices, then routine sales.
  if (deal.signal === "new-low") return 0;
  if (deal.signal === "strong") return 1;
  return 2;
}

function categoryLabelText(key) {
  // Same lookup as render.js's categoryLabel, kept local here so the
  // search does not depend on the rendering file.
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.label : key;
}

function matchesQuery(deal, query) {
  // Apostrophes and "&" are stripped before splitting, so "Lowe's"
  // stays one word ("lowes") and "B&H" stays one word ("bh") instead
  // of splitting into "b" + "h", which no card token starts with.
  const clean = (s) => s.toLowerCase().replace(/['’&]/g, "");
  const q = clean(query.trim());
  // An empty box shows everything. A query that only cleans to nothing
  // (just "&" or "'") matches nothing instead of everything.
  if (!query.trim()) return true;
  if (!q) return false;
  // The haystack is everything the card itself shows: name, main store,
  // category key and label, and the other stores from the cross-store
  // comparison. A store named on the card must be searchable, or the card
  // contradicts its own search box.
  const hay = clean(
    [
      deal.name,
      deal.store,
      deal.category,
      categoryLabelText(deal.category),
      ...(deal.also || []).map((row) => row.store),
    ].join(" ")
  )
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  // Word-prefix match, splitting the query on spaces and hyphens:
  // "phones" finds the Phones & Watches deals but not "headphones",
  // "airpod" still finds AirPods, and "55-inch" finds the 55-inch TVs.
  // "&" is NOT a split point: "b&h" must not fall apart into "b" + "h"
  // and match half the catalogue.
  const words = q.split(/[\s-]+/).filter(Boolean);
  if (words.every((word) => hay.some((w) => w.startsWith(word)))) return true;
  // Fallback for a spaced-out word: "air pods" is one word in the data,
  // so try it with the space removed before giving up. Never a substring
  // match: that would let "phones" hit "headphones".
  if (words.length > 1) {
    const joined = q.replace(/[\s-]+/g, "");
    return hay.some((w) => w.startsWith(joined));
  }
  return false;
}

function applyFilters(deals, settings) {
  const out = deals.filter((deal) => {
    if (settings.category !== "all" && deal.category !== settings.category) return false;
    if (settings.store !== "all" && deal.store !== settings.store) return false;
    if (settings.minDiscount > 0 && discountOf(deal) < settings.minDiscount) return false;
    if (settings.signal !== "all" && deal.signal !== settings.signal) return false;
    return matchesQuery(deal, settings.query);
  });
  return out;
}

function applySort(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === "discount") {
    // "most money saved": the biggest dollar cut first, then the
    // biggest percentage. Distinct from "best", which leads with the
    // percentage.
    list.sort(
      (a, b) =>
        (b.usual - b.sale) - (a.usual - a.sale) || discountOf(b) - discountOf(a),
    );
  } else if (sortKey === "price-low") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (sortKey === "price-high") {
    list.sort((a, b) => b.sale - a.sale);
  } else if (sortKey === "signal") {
    list.sort((a, b) => signalRank(a) - signalRank(b) || discountOf(b) - discountOf(a));
  } else {
    // "best": biggest discount first, then the most money saved, then
    // the verdict. A 67% cut on a $299 pair of headphones outranks a
    // new low on a $50 gadget, and "by verdict" keeps its own order.
    list.sort(
      (a, b) =>
        discountOf(b) - discountOf(a) ||
        (b.usual - b.sale) - (a.usual - a.sale) ||
        signalRank(a) - signalRank(b),
    );
  }
  return list;
}

function storeList(deals) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal.store)) seen.push(deal.store);
  }
  return seen.sort();
}

function categoryCounts(deals) {
  const counts = { all: deals.length };
  for (const deal of deals) {
    counts[deal.category] = (counts[deal.category] || 0) + 1;
  }
  return counts;
}
