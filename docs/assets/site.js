"use strict";

const root = document.documentElement;
const theme = document.querySelector("#theme");
const system = matchMedia("(prefers-color-scheme: dark)");
function syncTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : system.matches;
  document.querySelector('meta[name="theme-color"][media]').media = dark ? "all" : "not all";
  theme.setAttribute("aria-pressed", dark);
}
syncTheme();
theme.hidden = false;
system.addEventListener("change", syncTheme);
addEventListener("storage", event => {
  if (event.key !== "td-mpc-opt-theme" && event.key !== null) return;
  if (["light", "dark"].includes(event.newValue)) root.dataset.theme = event.newValue;
  else delete root.dataset.theme;
  syncTheme();
});
theme.onclick = () => {
  root.dataset.theme = theme.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  try { localStorage.setItem("td-mpc-opt-theme", root.dataset.theme); } catch {}
  syncTheme();
};

for (const snippet of document.querySelectorAll(".snippet")) {
  const button = snippet.querySelector("button");
  const code = snippet.querySelector("code");
  button.hidden = false;
  let timer;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      button.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Selected";
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = "Copy"; }, 2000);
  };
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const panels = [...document.querySelectorAll("#results article")];
if (panels.length) {
  const tabs = element("div", "segments");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Experiments");
  function fadeTabs() {
    tabs.classList.toggle("fade", tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 1);
  }
  tabs.addEventListener("scroll", fadeTabs, { passive: true });
  new ResizeObserver(fadeTabs).observe(tabs);
  function activate(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      tabs.children[i].tabIndex = i === index ? 0 : -1;
      tabs.children[i].setAttribute("aria-selected", i === index);
    });
    const active = tabs.children[index];
    tabs.scrollLeft = active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
    fadeTabs();
  }
  panels.forEach((panel, i) => {
    const heading = panel.querySelector("h3");
    const tab = element("button", "", heading.textContent);
    tab.id = "tab-" + panel.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    heading.hidden = true;
    panel.tabIndex = 0;
    tab.onclick = () => activate(i);
    tab.onkeydown = event => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: panels.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const index = (next + panels.length) % panels.length;
      activate(index);
      tabs.children[index].focus();
    };
    tabs.append(tab);
  });
  panels[0].before(tabs);
  activate(0);
}

for (const frame of document.querySelectorAll(".scroll-frame, pre")) {
  const wrapper = element("div", "scroller");
  frame.before(wrapper);
  wrapper.append(frame);
  function cue() {
    wrapper.classList.toggle("more", frame.scrollLeft + frame.clientWidth < frame.scrollWidth - 1);
  }
  frame.addEventListener("scroll", cue, { passive: true });
  const observer = new ResizeObserver(cue);
  observer.observe(frame);
  observer.observe(frame.firstElementChild);
}

const links = [...document.querySelectorAll('header nav a[href^="#"]')];
if (links.length) {
  const header = document.querySelector("header");
  function updateNav() {
    let current;
    for (const link of links) {
      if (document.querySelector(link.hash).getBoundingClientRect().top <= header.offsetHeight + 32)
        current = link;
    }
    if (scrollY + innerHeight >= root.scrollHeight - 2) current = links.at(-1);
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  addEventListener("scroll", updateNav, { passive: true });
  addEventListener("resize", updateNav);
  updateNav();
}
