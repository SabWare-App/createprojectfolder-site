(() => {
  "use strict";

  // Erst freischalten, wenn alle drei HTML-Dateien der Sprache vorhanden sind.
  // Beispiel für Französisch: ["fr", "Français"],
  const languages = [
    ["en", "English"],
    ["de", "Deutsch"],
    ["it", "Italiano"],
  ];

  const documents = ["legal-notice", "privacy-policy", "terms-of-use"];
  const fileName = (page, code) => page + (code === "en" ? "" : "-" + code) + ".html";
  const current = new URL(window.location.href);
  const theme = current.searchParams.get("theme");
  const explicitTheme = theme === "light" || theme === "dark";

  // Das Skript wird im Kopf der Seite geladen, damit die App-Farbe sofort gilt.
  if (explicitTheme) document.documentElement.dataset.theme = theme;

  function setup() {
    const nav = document.getElementById("legal-languages");
    if (!nav || !documents.includes(nav.dataset.document)) return;

    const active = document.documentElement.lang.toLowerCase();
    const menu = document.createDocumentFragment();
    languages.forEach(([code, label], index) => {
      if (index > 0) menu.appendChild(document.createTextNode(" · "));
      const selected = code.toLowerCase() === active;
      const item = document.createElement(selected ? "span" : "a");
      item.lang = code;
      item.textContent = label;
      if (selected) {
        item.setAttribute("aria-current", "page");
      } else {
        item.href = fileName(nav.dataset.document, code);
        item.hreflang = code;
      }
      menu.appendChild(item);
    });
    nav.textContent = "";
    nav.appendChild(menu);

    // Nur Links zu Rechtstexten im selben Ordner erhalten das App-Farbschema.
    if (!explicitTheme) return;
    const legalPages = new Set();
    documents.forEach(page => {
      languages.forEach(([code]) => {
        legalPages.add(new URL(fileName(page, code), current).href);
      });
    });
    document.querySelectorAll("a[href]").forEach(link => {
      const url = new URL(link.href, current);
      const target = new URL(url.href);
      target.search = "";
      target.hash = "";
      if (!legalPages.has(target.href)) return;
      url.searchParams.set("theme", theme);
      link.href = url.href;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup, { once: true });
  } else {
    setup();
  }
})();
