// Deal Lantern — rendering.
// Builds the deal cards and the detail view from the filtered list. All text
// comes from data.js; nothing here fetches or invents content. Prices are
// formatted once, in one place, so the card and the detail page can never
// disagree.

function money(n) {
  const parts = n.toFixed(2).replace(/\.00$/, "").split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return "$" + parts.join(".");
}

function percentOff(deal) {
  return Math.round(discountOf(deal) * 100) + "% off";
}

// The exact dollars saved, never rounded: the note may say "$100 off" as
// a rough figure, but the price row shows the arithmetic (AirPods:
// $100.99, Switch bundle: $50.01).
function saveAmount(deal) {
  return "Save " + money(deal.usual - deal.sale);
}

function categoryLabel(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.label : key;
}

function signalBadge(deal) {
  const info = SIGNALS[deal.signal] || SIGNALS.routine;
  return '<span class="signal signal-' + deal.signal + '">' + info.label + "</span>";
}

function cardHtml(deal) {
  const stores =
    deal.also && deal.also.length > 0
      ? ' <span class="also-n">&middot; ' + (deal.also.length + 1) + " stores</span>"
      : "";
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="store">' +
    deal.store +
    stores +
    "</span>" +
    signalBadge(deal) +
    "</div>" +
    '<h3 class="card-name"><a href="#/deal/' +
    deal.id +
    '">' +
    deal.name +
    "</a></h3>" +
    '<div class="card-price"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="usual">' +
    money(deal.usual) +
    '</span><span class="pct">' +
    percentOff(deal) +
    '</span><span class="save">' +
    saveAmount(deal) +
    "</span></div>" +
    '<p class="card-note">' +
    deal.note +
    "</p>" +
    '<div class="card-foot"><span class="checked">Checked ' +
    deal.checked +
    " (UTC+8)</span>" +
    '<a class="go" href="' +
    deal.link +
    '" target="_blank" rel="noopener">View at ' +
    deal.store +
    " &rarr;</a></div>" +
    "</article>"
  );
}

function gridHtml(deals) {
  if (deals.length === 0) {
    return (
      '<p class="empty">No deals match. Try clearing a filter or searching ' +
      "for something else.</p>"
    );
  }
  return deals.map(cardHtml).join("");
}

function dealById(id) {
  return DEALS.find((deal) => deal.id === id) || null;
}

function alsoHtml(deal) {
  if (!deal.also || deal.also.length === 0) return "";
  const rows = deal.also
    .map((row) => {
      const diff = row.price - deal.sale;
      const delta =
        diff === 0 ? "same price" : diff > 0 ? "+" + money(diff) : "−" + money(-diff);
      return (
        "<tr><td>" +
        row.store +
        "</td><td>" +
        money(row.price) +
        "</td><td>" +
        delta +
        "</td></tr>"
      );
    })
    .join("");
  const cheapest = deal.also.every((row) => deal.sale <= row.price);
  const lowest = cheapest
    ? "<p class=\"lowest\">Lowest of " + (deal.also.length + 1) + " stores</p>"
    : "";
  return (
    '<section class="also"><h2>Same product elsewhere</h2><table><thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead><tbody>' +
    rows +
    "</tbody></table>" +
    lowest +
    "</section>"
  );
}

function detailHtml(deal) {
  const info = SIGNALS[deal.signal] || SIGNALS.routine;
  return (
    '<article class="detail">' +
    '<p class="crumbs"><a href="#/">&larr; All deals</a> &middot; ' +
    categoryLabel(deal.category) +
    "</p>" +
    "<h2>" +
    deal.name +
    "</h2>" +
    '<div class="detail-top"><span class="store">' +
    deal.store +
    "</span>" +
    signalBadge(deal) +
    "</div>" +
    '<div class="detail-price"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="usual">' +
    money(deal.usual) +
    '</span><span class="pct">' +
    percentOff(deal) +
    '</span><span class="save">' +
    saveAmount(deal) +
    "</span></div>" +
    '<p class="detail-note">' +
    deal.note +
    "</p>" +
    alsoHtml(deal) +
    '<dl class="facts">' +
    "<dt>Is it really a deal?</dt><dd>" +
    info.label +
    " — " +
    info.blurb +
    "</dd>" +
    "<dt>Deal source</dt><dd>" +
    deal.source +
    "</dd>" +
    "<dt>Price checked</dt><dd>" +
    deal.checked +
    " (UTC+8)</dd>" +
    "</dl>" +
    '<p class="detail-go"><a class="go big" href="' +
    deal.link +
    '" target="_blank" rel="noopener">View at ' +
    deal.store +
    " &rarr;</a></p>" +
    "</article>"
  );
}
