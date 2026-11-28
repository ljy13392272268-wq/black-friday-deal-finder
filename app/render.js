// Deal Lantern — rendering.
// Builds the deal cards and the detail view from the filtered list. All text
// comes from data.js; nothing here fetches or invents content. Prices are
// formatted once, in one place, so the card and the detail page can never
// disagree.

function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function percentOff(deal) {
  return Math.round(discountOf(deal) * 100) + "% off";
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
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="store">' +
    deal.store +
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
    "</span></div>" +
    '<p class="card-note">' +
    deal.note +
    "</p>" +
    '<div class="card-foot"><span class="checked">Checked ' +
    deal.checked +
    "</span>" +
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
    .map(
      (row) =>
        "<li><span>" + row.store + "</span><strong>" + money(row.price) + "</strong></li>",
    )
    .join("");
  return (
    '<section class="also"><h2>Same product elsewhere</h2><ul>' + rows + "</ul></section>"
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
    "</span></div>" +
    '<p class="detail-note">' +
    deal.note +
    "</p>" +
    '<dl class="facts">' +
    "<dt>Is it really a deal?</dt><dd>" +
    info.label +
    " — " +
    info.blurb +
    "</dd>" +
    "<dt>Source</dt><dd>" +
    deal.source +
    "</dd>" +
    "<dt>Price checked</dt><dd>" +
    deal.checked +
    "</dd>" +
    "</dl>" +
    alsoHtml(deal) +
    '<p class="detail-go"><a class="go big" href="' +
    deal.link +
    '" target="_blank" rel="noopener">View at ' +
    deal.store +
    " &rarr;</a></p>" +
    "</article>"
  );
}
