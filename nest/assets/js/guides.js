const guideSearch = document.getElementById("guide-search");
const guideSort = document.getElementById("guide-sort");
const guideResults = document.getElementById("guide-results");
const guideStatus = document.getElementById("guide-results-status");
const guideNoResults = document.getElementById("guide-no-results");
const guideViewButtons = Array.from(document.querySelectorAll("[data-guide-view]"));
const guideViewStorageKey = "phoenix-guilds-guides-view";

if (!guideSearch || !guideSort || !guideResults || !guideStatus || !guideNoResults || guideViewButtons.length === 0) {
  throw new Error("Guide listing controls are missing.");
}

const guideCards = Array.from(guideResults.querySelectorAll(".guide-card"));
const totalGuides = guideCards.length;
const originalPositions = new Map(guideCards.map((card, index) => [card, index]));
const savedGuideView = window.localStorage.getItem(guideViewStorageKey);

function compareTitles(first, second) {
  return first.dataset.title.localeCompare(second.dataset.title, "ru", { sensitivity: "base" });
}

function compareDates(first, second, key, descending) {
  const firstDate = first.dataset[key];
  const secondDate = second.dataset[key];

  if (!firstDate && secondDate) return 1;
  if (firstDate && !secondDate) return -1;
  if (!firstDate && !secondDate) return 0;

  const result = firstDate.localeCompare(secondDate);
  return descending ? -result : result;
}

function compareGuides(first, second) {
  const pinnedDifference = Number(second.dataset.pinned === "true") - Number(first.dataset.pinned === "true");
  if (pinnedDifference !== 0) return pinnedDifference;

  const sortBy = guideSort.value;
  const firstOrder = Number(first.dataset.order) || 0;
  const secondOrder = Number(second.dataset.order) || 0;

  if (sortBy === "default") {
    const orderDifference = firstOrder - secondOrder;
    return orderDifference || compareTitles(first, second) || originalPositions.get(first) - originalPositions.get(second);
  }

  let comparison = 0;
  if (sortBy === "title-asc" || sortBy === "title-desc") {
    comparison = compareTitles(first, second);
    if (sortBy === "title-desc") comparison *= -1;
  } else if (sortBy === "created-asc" || sortBy === "created-desc") {
    comparison = compareDates(first, second, "created", sortBy === "created-desc");
  } else if (sortBy === "updated-asc" || sortBy === "updated-desc") {
    comparison = compareDates(first, second, "updated", sortBy === "updated-desc");
  }

  return comparison || firstOrder - secondOrder || compareTitles(first, second) || originalPositions.get(first) - originalPositions.get(second);
}

function updateGuides() {
  const query = guideSearch.value.trim().toLocaleLowerCase("ru");
  const shouldSearch = query.length >= 2;
  let visibleCount = 0;

  guideCards.sort(compareGuides).forEach((card) => {
    const title = card.dataset.title.toLocaleLowerCase("ru");
    const matches = !shouldSearch || title.includes(query);
    card.classList.toggle("d-none", !matches);
    if (matches) visibleCount += 1;
    guideResults.appendChild(card);
  });

  guideNoResults.classList.toggle("d-none", visibleCount > 0);

  if (query.length === 1) {
    guideStatus.textContent = "Введите ещё один символ, чтобы начать поиск.";
  } else {
    guideStatus.textContent = `Показано гайдов: ${visibleCount} из ${totalGuides}.`;
  }
}

function setGuideView(view, persist = true) {
  if (view !== "list" && view !== "grid") {
    throw new Error(`Unknown guide view: ${view}`);
  }

  guideResults.classList.toggle("guide-results--list", view === "list");
  guideResults.classList.toggle("guide-results--grid", view === "grid");

  guideViewButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.guideView === view));
  });

  if (persist) {
    window.localStorage.setItem(guideViewStorageKey, view);
  }
}

guideSearch.addEventListener("input", updateGuides);
guideSort.addEventListener("change", updateGuides);

guideViewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setGuideView(button.dataset.guideView);
  });
});

setGuideView(savedGuideView === "list" ? "list" : "grid", false);
updateGuides();
