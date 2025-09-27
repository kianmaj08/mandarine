// Utility: tag Farben
const TAG_COLORS = {
  "Deutsch":"#ff9f0a","Mathe":"#32d74b","Englisch":"#0a84ff","Chemie":"#64d2ff",
  "Informatik":"#bf5af2","Philosophie":"#ffd60a","Kunst":"#ff375f","Geschichte":"#ffd60a",
  "Physik":"#64d2ff","Erdkunde":"#32d74b","Cybersecurity":"#5e5ce6","Sport":"#ff9f0a","Spanisch":"#ff453a"
};

const STATUS_TEXT = { done:"Fertig", wip:"In Arbeit", test:"Test", soon:"Coming Soon" };

// Ladescreen nur beim ersten Besuch
(function initLoader(){
  const flag = localStorage.getItem("obesite_seen");
  const loader = document.getElementById("loader");
  if (!flag && loader) {
    loader.classList.remove("hidden");
    setTimeout(()=>{
      loader.classList.add("hidden");
      localStorage.setItem("obesite_seen","1");
    }, 1200);
  }
})();

// Settings Panel & Theme
(function settingsInit(){
  const btn = document.getElementById("settingsBtn");
  const panel = document.getElementById("settingsPanel");
  if (btn && panel) {
    btn.addEventListener("click", ()=> panel.classList.toggle("open"));
    document.addEventListener("click", (e)=>{
      if (!panel.contains(e.target) && e.target !== btn) panel.classList.remove("open");
    });
  }
  // Theme toggle (kleiner Switch)
  const prefers = localStorage.getItem("theme");
  if (prefers === "light") document.body.classList.add("light");
  const checkbox = document.getElementById("checkboxInput");
  if (checkbox) {
    checkbox.checked = document.body.classList.contains("light");
    checkbox.addEventListener("change", ()=>{
      document.body.classList.toggle("light", checkbox.checked);
      localStorage.setItem("theme", checkbox.checked ? "light" : "dark");
    });
  }
})();

// Nach oben Button + Feedback
(function scrollButtons(){
  const toTop = document.getElementById("toTopBtn");
  if (toTop) {
    window.addEventListener("scroll", ()=>{
      if (window.scrollY > 200) toTop.style.display = "block";
      else toTop.style.display = "none";
    });
    toTop.addEventListener("click", ()=> window.scrollTo({top:0, behavior:"smooth"}));
  }
})();

// Karten laden und rendern mit Filter-Logik
(async function renderCards(){
  const page = document.body.dataset.page; // 'home' | 'powerpoints' | 'videos' | 'spiele'
  const res = await fetch("/data/cards.json");
  const data = await res.json();
  let items = data.cards || [];

  if (page === "powerpoints") items = items.filter(c => c.type === "praesentation");
  if (page === "videos") items = items.filter(c => c.type === "video");
  if (page === "spiele") items = items.filter(c => c.type === "spiel");
  // home: alle

  const grid = document.getElementById("cardsGrid");
  const search = document.getElementById("searchInput");

  function norm(s){ return (s||"").toString().toLowerCase(); }

  function matchesQuery(card, q){
    if (!q) return true;
    const hay = [card.title, card.description, card.authors, ...(card.tags||[])].map(norm).join(" ");
    return hay.includes(q.toLowerCase());
  }

  function badge(colorText){
    const span = document.createElement("span");
    span.className = "badge";
    span.textContent = colorText;
    return span;
  }

  function tagChip(tag){
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = tag;
    span.style.borderColor = TAG_COLORS[tag] || "var(--border)";
    span.style.background = (TAG_COLORS[tag] || "#888") + "22";
    span.style.color = TAG_COLORS[tag] || "inherit";
    return span;
  }

  function createCard(card){
    const art = document.createElement("article");
    art.className = "glass-card";

    const h3 = document.createElement("h3");
    h3.className = "card-title";
    h3.textContent = card.title || "Ohne Titel";

    const p = document.createElement("p");
    p.className = "card-desc";
    p.textContent = card.description || "";

    const meta = document.createElement("div");
    meta.className = "card-meta";

    if (card.authors){
      const a = document.createElement("span");
      a.className = "author chip";
      a.textContent = card.authors;
      meta.appendChild(a);
    }

    const tagsBox = document.createElement("div");
    tagsBox.className = "tags";
    (card.tags||[]).forEach(t => tagsBox.appendChild(tagChip(t)));

    // Status
    if (card.status && STATUS_TEXT[card.status]) {
      art.appendChild(badge(STATUS_TEXT[card.status]));
    }

    // CTA Button
    const btn = document.createElement("button");
    btn.className = "learn-more";
    btn.innerHTML = `<span class="circle" aria-hidden="true">
        <span class="icon arrow"></span>
      </span>
      <span class="button-text">${card.cta || "Öffnen"}</span>`;
    btn.addEventListener("click", ()=>{
      if (card.url) window.open(card.url, "_blank", "noopener");
    });

    art.appendChild(h3);
    art.appendChild(p);
    art.appendChild(meta);
    art.appendChild(tagsBox);
    art.appendChild(btn);
    return art;
  }

  function draw(list){
    if (!grid) return;
    grid.innerHTML = "";
    list.forEach(c => grid.appendChild(createCard(c)));
  }

  function apply(){
    const q = search ? search.value.trim() : "";
    draw(items.filter(c => matchesQuery(c, q)));
  }

  if (search) search.addEventListener("input", apply);
  apply();
})();
