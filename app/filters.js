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

function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [deal.name, deal.store, deal.category].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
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
    list.sort((a, b) => discountOf(b) - discountOf(a) || a.sale - b.sale);
  } else if (sortKey === "price-low") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (sortKey === "price-high") {
    list.sort((a, b) => b.sale - a.sale);
  } else if (sortKey === "signal") {
    list.sort((a, b) => signalRank(a) - signalRank(b) || discountOf(b) - discountOf(a));
  } else {
    // "best": signal first, then discount, then price.
    list.sort(
      (a, b) =>
        signalRank(a) - signalRank(b) || discountOf(b) - discountOf(a) || a.sale - b.sale,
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
