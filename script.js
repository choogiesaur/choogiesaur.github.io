// ---------- tabs ----------

const tabs = [...document.querySelectorAll("nav a")];

function openTab(hash) {
  const tab = tabs.find((t) => t.hash === hash) ?? tabs[0];
  for (const t of tabs) {
    const open = t === tab;
    t.toggleAttribute("aria-current", open);
    if (open) t.setAttribute("aria-current", "page");
    document.querySelector(t.hash).classList.toggle("open", open);
  }
  window.scrollTo(0, 0);
}

for (const tab of tabs) {
  tab.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (tab.hash !== location.hash) history.pushState(null, "", tab.hash);
    openTab(tab.hash);
  });
}

// Left and right arrows switch tabs, as on the real thing.
document.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!step || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const current = tabs.findIndex((t) => t.hasAttribute("aria-current"));
  const next = tabs[(current + step + tabs.length) % tabs.length];
  next.click();
  next.focus();
});

window.addEventListener("popstate", () => openTab(location.hash));
openTab(location.hash);

// ---------- lists with details ----------

for (const list of document.querySelectorAll(".picker")) {
  const pick = (item) => {
    for (const li of list.children) li.classList.toggle("on", li === item);
  };
  for (const item of list.children) {
    const row = item.querySelector(".row");
    for (const event of ["mouseenter", "focus", "click"]) row.addEventListener(event, () => pick(item));
  }
  pick(list.firstElementChild);
}

// ---------- typing out the intro ----------

// The whole text stays in place, unseen, so nothing moves while it's typed and
// screen readers get it at once. Any click or key finishes it.
const tagline = document.getElementById("tagline");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const text = tagline.textContent;
  const typed = document.createElement("span");
  const cursor = Object.assign(document.createElement("span"), { className: "cursor" });
  const rest = Object.assign(document.createElement("span"), { className: "untyped" });
  tagline.replaceChildren(typed, cursor, rest);

  const CHARS_PER_SECOND = 75;
  let start = null;
  let done = false;
  const show = (count) => {
    typed.textContent = text.slice(0, count);
    rest.textContent = text.slice(count);
    done = count >= text.length;
  };
  const tick = (now) => {
    if (done) return;
    start ??= now;
    show(Math.floor(((now - start) / 1000) * CHARS_PER_SECOND));
    requestAnimationFrame(tick);
  };
  show(0);
  requestAnimationFrame(tick);
  for (const event of ["pointerdown", "keydown"]) addEventListener(event, () => show(text.length), { once: true });
}

// ---------- clock ----------

const clock = document.getElementById("clock");
const showTime = () => {
  clock.textContent = new Date().toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
showTime();
setInterval(showTime, 10_000);
