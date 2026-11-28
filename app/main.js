// Deal Lantern — wiring and routing.
// Reads the controls, filters and sorts the deals, and swaps between the
// list view and one deal's detail view through the hash (#/ and #/deal/<id>).
// The URL is the state: reloading or sharing a link shows the same view.

const settings = {
  query: "",
  category: "all",
  store: "all",
  minDiscount: 0,
  signal: "all",
  sort: "best",
};

// The honest-verdict tally, counted from the deals themselves so the
// count line can never disagree with the data.
const SIGNAL_COUNTS = { "new-low": 0, strong: 0, routine: 0 };
for (const deal of DEALS) SIGNAL_COUNTS[deal.signal]++;

function currentRoute() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) return { view: "detail", id: match[1] };
  return { view: "list" };
}

function fillSelects() {
  const storeSelect = document.getElementById("store");
  const stores = storeList(DEALS);
  for (const store of stores) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
  const catBar = document.getElementById("categories");
  const counts = categoryCounts(DEALS);
  const all = document.createElement("button");
  all.type = "button";
  all.dataset.category = "all";
  all.textContent = "All (" + counts.all + ")";
  catBar.appendChild(all);
  for (const cat of CATEGORIES) {
    if (!counts[cat.key]) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.category = cat.key;
    button.textContent = cat.label + " (" + counts[cat.key] + ")";
    catBar.appendChild(button);
  }
}

function syncControls() {
  document.getElementById("search").value = settings.query;
  document.getElementById("store").value = settings.store;
  document.getElementById("discount").value = String(settings.minDiscount);
  document.getElementById("signal").value = settings.signal;
  document.getElementById("sort").value = settings.sort;
  const buttons = document.querySelectorAll("#categories button");
  for (const button of buttons) {
    button.classList.toggle("active", button.dataset.category === settings.category);
  }
}

let lastView = null;
let savedScrollY = 0;

// Keep the browser's own history scroll restoration out of the way:
// this page manages its own scroll position on every route change.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function render() {
  const route = currentRoute();
  const listEl = document.getElementById("list-view");
  const detailEl = document.getElementById("detail-view");
  const countEl = document.getElementById("count");
  // Read the scroll position FIRST, before switching the view: hiding
  // the list controls changes the page height, and the browser's scroll
  // anchoring then moves scrollY before it can be saved.
  const currentScrollY = window.scrollY;
  syncControls();
  // The body carries the view, so the stylesheet can hide the list-only
  // controls (toolbar, categories, count, hero text) on a detail page.
  document.body.dataset.view = route.view;
  if (route.view === "detail") {
    const deal = dealById(route.id);
    if (!deal) {
      location.hash = "#/";
      return;
    }
    if (lastView === "list") savedScrollY = currentScrollY;
    listEl.hidden = true;
    detailEl.hidden = false;
    detailEl.innerHTML = detailHtml(deal);
    // Show the detail and hide the list; the count line is a list-view
    // element, so it stays empty on a detail page.
    countEl.textContent = "";
    document.title = deal.name + " — Deal Lantern";
    window.scrollTo(0, 0);
  } else {
    const filtered = applyFilters(DEALS, settings);
    const sorted = applySort(filtered, settings.sort);
    listEl.hidden = false;
    detailEl.hidden = true;
    document.getElementById("grid").innerHTML = gridHtml(sorted);
    // The "checked …" half never splits across lines: at 320px the date
    // used to break after "2026-11-". The numbers and the constant are
    // the only content here, so innerHTML is safe.
    // Unfiltered, the count line carries the honest-verdict tally: the
    // new-low and routine deals never make the cover screenshot, so the
    // numbers say them out loud. Any search or filter switches back to
    // the "N of 31" form. The numbers and the constant are the only
    // content here, so innerHTML is safe.
    const unfiltered =
      settings.query.trim() === "" &&
      settings.category === "all" &&
      settings.store === "all" &&
      settings.minDiscount === 0 &&
      settings.signal === "all";
    if (unfiltered) {
      countEl.innerHTML =
        DEALS.length +
        " deals · " +
        SIGNAL_COUNTS["new-low"] +
        " new lows · " +
        SIGNAL_COUNTS.strong +
        " strong prices · " +
        SIGNAL_COUNTS.routine +
        " routine sales · <span class=\"nowrap\">checked " +
        CHECKED_AT +
        "</span>";
    } else {
      countEl.innerHTML =
        sorted.length +
        " of " +
        DEALS.length +
        ' deals · <span class="nowrap">checked ' +
        CHECKED_AT +
        "</span>";
    }
    // The Clear button is the escape hatch out of a filtered view: it
    // shows only when a filter (not the search box, which has its own
    // ×) is holding the list below 31.
    const clearBtn = document.getElementById("clear-filters");
    clearBtn.hidden =
      settings.category === "all" &&
      settings.store === "all" &&
      settings.minDiscount === 0 &&
      settings.signal === "all";
    document.title = "Deal Lantern — Black Friday 2026";
    // Returning from a detail page restores the list position instead of
    // dropping the reader back at the top. Re-rendering the same list
    // (typing in the search box, changing a filter) leaves the scroll
    // where it is.
    if (lastView === "detail") window.scrollTo(0, savedScrollY);
  }
  lastView = route.view;
}

// A control change re-renders the list and takes the reader back to the
// top of the results. Filtering shrinks the page, and the browser would
// otherwise clamp the scroll and leave the reader at the bottom of the
// new, shorter list. Hash navigation keeps its own path (render), so a
// return from a detail page still restores the saved position. This is a
// separate function on purpose: passing a flag through render would break,
// because hashchange hands render an Event object (truthy) as its first
// argument.
function renderFromControl() {
  render();
  window.scrollTo(0, 0);
}

function bind() {
  document.getElementById("search").addEventListener("input", (event) => {
    settings.query = event.target.value;
    renderFromControl();
  });
  document.getElementById("categories").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    settings.category = button.dataset.category;
    renderFromControl();
  });
  document.getElementById("store").addEventListener("change", (event) => {
    settings.store = event.target.value;
    renderFromControl();
  });
  document.getElementById("discount").addEventListener("change", (event) => {
    settings.minDiscount = Number(event.target.value);
    renderFromControl();
  });
  document.getElementById("signal").addEventListener("change", (event) => {
    settings.signal = event.target.value;
    renderFromControl();
  });
  document.getElementById("sort").addEventListener("change", (event) => {
    settings.sort = event.target.value;
    renderFromControl();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    settings.category = "all";
    settings.store = "all";
    settings.minDiscount = 0;
    settings.signal = "all";
    settings.query = "";
    renderFromControl();
  });
  // The whole card opens its detail page. A link inside the card keeps
  // its own job (the title goes to the detail, "View at" goes to the
  // store). Delegated on #grid so re-rendering never loses the handler.
  document.getElementById("grid").addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    const card = event.target.closest(".card");
    if (!card) return;
    location.hash = "#/deal/" + card.dataset.id;
  });
  window.addEventListener("hashchange", render);
}

fillSelects();
bind();
render();
