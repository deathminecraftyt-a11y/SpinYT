// SpinYT — Vue « Aide » : programme complet d'aide + générateur de propositions.
// Fonctionne entièrement en local : aucune IA, aucune requête réseau.
// Contrat de vue : export default async function render(root) { ... ; return cleanup?; }

import { el, toast, download, pick, shuffle } from "../lib/utils.js";
import {
  HELP_SECTIONS,
  TUTORIALS,
  RULE_TEMPLATES,
  SPIN_IDEAS,
  GAGS,
  FAQ,
  TIPS,
  PROPOSALS
} from "../data/help-content.js";

// Sommaire de navigation (ancres vers les grandes parties de la page).
const SECTIONS_NAV = [
  { id: "sec-aide", label: "Aide", icon: "📚" },
  { id: "sec-tutoriels", label: "Tutoriels", icon: "🎓" },
  { id: "sec-regles", label: "Règles", icon: "📜" },
  { id: "sec-idees", label: "Idées de spins", icon: "💡" },
  { id: "sec-generateur", label: "Générateur", icon: "🧩" },
  { id: "sec-faq", label: "FAQ", icon: "❓" },
  { id: "sec-astuces", label: "Astuces", icon: "⭐" }
];

// ---------------------------------------------------------------------------
// Helpers de copie
// ---------------------------------------------------------------------------
async function copyText(text, msg = "Copié dans le presse-papiers") {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      legacyCopy(text);
    }
    toast(msg, "ok");
  } catch (e) {
    legacyCopy(text);
    toast(msg, "ok");
  }
}

// Repli si l'API clipboard est indisponible (contexte non sécurisé, ancien navigateur).
function legacyCopy(text) {
  const ta = el("textarea", { style: { position: "fixed", top: "-2000px", left: "-2000px", opacity: "0" } });
  ta.value = text;
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try { document.execCommand("copy"); } catch (e) { /* ignoré */ }
  ta.remove();
}

// ---------------------------------------------------------------------------
// Petits constructeurs de DOM réutilisables
// ---------------------------------------------------------------------------
function sectionTitle(icon, text) {
  return el("div", { class: "panel-title" }, [ el("span", { class: "dot" }), el("span", { text: `${icon} ${text}`.trim() }) ]);
}

function heading(icon, text) {
  return el("h2", { style: { fontSize: "17px", margin: "10px 0 12px", letterSpacing: ".03em" }, text: `${icon} ${text}` });
}

function field(label, control) {
  return el("label", { class: "field" }, [ el("span", { text: label }), control ]);
}

function makeSelect(arr) {
  return el("select", {}, [ el("option", { value: "", text: "🎲 Aléatoire" }), ...arr.map(v => el("option", { value: v, text: v })) ]);
}

function callout(label, text, bg, border, color) {
  return el("div", { class: "row tight", style: { background: bg, border: `1px solid ${border}`, borderRadius: "10px", padding: "10px 12px", marginTop: "10px", alignItems: "flex-start" } }, [
    el("span", { class: "badge", style: { background: bg, color, border: `1px solid ${border}`, whiteSpace: "nowrap" }, text: label }),
    el("span", { class: "small", style: { flex: "1" }, text })
  ]);
}

function numberedRows(items) {
  return el("div", { style: { marginTop: "10px", display: "grid", gap: "8px" } },
    items.map((s, i) => el("div", { class: "row tight", style: { alignItems: "flex-start" } }, [
      el("span", { class: "badge", style: { background: "rgba(34,224,255,.14)", color: "var(--neon-cyan)", minWidth: "22px", textAlign: "center" }, text: String(i + 1) }),
      el("span", { class: "small", style: { flex: "1" }, text: s })
    ])));
}

function blockNode(b) {
  switch (b.type) {
    case "h":
      return el("div", { class: "small", style: { color: "var(--neon-cyan)", fontWeight: "700", marginTop: "14px", marginBottom: "4px", fontFamily: "var(--font-display)" }, text: b.text });
    case "p":
      return el("p", { class: "muted small", style: { margin: "6px 0" }, text: b.text });
    case "list":
      return el("ul", { class: "small", style: { margin: "6px 0", paddingLeft: "20px", display: "grid", gap: "4px" } },
        (b.items || []).map(t => el("li", { text: t })));
    case "steps":
      return numberedRows(b.items || []);
    case "tip":
      return callout("ASTUCE", b.text, "rgba(141,255,90,.10)", "rgba(141,255,90,.30)", "var(--neon-lime)");
    case "warn":
      return callout("ATTENTION", b.text, "rgba(255,207,63,.10)", "rgba(255,207,63,.28)", "var(--neon-gold)");
    default:
      return el("p", { class: "muted small", text: b.text || "" });
  }
}

// Texte concaténé d'une section, utilisé par la recherche.
function blocksText(blocks) {
  return blocks.map(b => [b.text || "", (b.items || []).join(" ")].join(" ")).join(" ");
}

function sectionNode(sec, open) {
  const search = (sec.title + " " + blocksText(sec.blocks)).toLowerCase();
  return el("details", { class: "panel searchable", dataset: { search }, open: open === true }, [
    el("summary", { class: "spread", style: { cursor: "pointer" } }, [
      el("div", { class: "panel-title", style: { margin: 0 } }, [ el("span", { class: "dot" }), el("span", { text: `${sec.icon} ${sec.title}` }) ]),
      el("span", { class: "tag", text: "▾ section" })
    ]),
    el("div", { style: { marginTop: "12px" } }, sec.blocks.map(blockNode))
  ]);
}

function tutorialNode(t) {
  const search = (t.title + " " + t.steps.join(" ")).toLowerCase();
  return el("details", { class: "panel searchable", dataset: { search } }, [
    el("summary", { class: "spread", style: { cursor: "pointer" } }, [
      el("div", { class: "panel-title", style: { margin: 0 } }, [ el("span", { class: "dot" }), el("span", { text: `${t.icon} ${t.title}` }) ]),
      el("span", { class: "tag", text: t.duration || "tutoriel" })
    ]),
    numberedRows(t.steps)
  ]);
}

function ruleText(r) {
  const head = `RÈGLE — ${r.name}` + (r.participants ? ` (${r.participants} participants)` : "");
  return [head, ...r.rules.map((x, i) => `${i + 1}. ${x}`)].join("\n");
}

function ruleNode(r) {
  const text = ruleText(r);
  const search = (r.name + " " + r.rules.join(" ")).toLowerCase();
  return el("div", { class: "panel searchable", dataset: { search } }, [
    el("div", { class: "spread" }, [
      el("div", { class: "panel-title", style: { margin: 0 } }, [ el("span", { class: "dot" }), el("span", { text: r.name }) ]),
      el("button", { class: "btn sm", text: "📋 Copier", onclick: () => copyText(text, "Modèle de règles copié") })
    ]),
    r.participants ? el("div", { class: "row tight", style: { margin: "8px 0" } }, [ el("span", { class: "tag", text: "Participants : " + r.participants }) ]) : null,
    el("ul", { class: "small", style: { margin: "8px 0 0", paddingLeft: "20px", display: "grid", gap: "5px" } },
      r.rules.map(x => el("li", { text: x })))
  ]);
}

function ideaNode(it) {
  const search = (it.theme + " " + it.desc + " " + it.variants.join(" ")).toLowerCase();
  return el("div", { class: "panel searchable", dataset: { search } }, [
    el("div", { class: "panel-title", style: { margin: 0 } }, [ el("span", { class: "dot" }), el("span", { text: it.theme }) ]),
    el("p", { class: "muted small", style: { margin: "8px 0" }, text: it.desc }),
    el("div", { class: "row tight" }, it.variants.map(v => el("span", { class: "tag", text: v })))
  ]);
}

function faqNode(item) {
  const search = (item.q + " " + item.a).toLowerCase();
  return el("details", { class: "panel searchable", dataset: { search } }, [
    el("summary", { class: "row tight", style: { cursor: "pointer", alignItems: "center" } }, [
      el("span", { class: "mono", style: { color: "var(--neon-magenta)" }, text: "?" }),
      el("span", { class: "small", style: { fontWeight: "600" }, text: item.q })
    ]),
    el("p", { class: "muted small", style: { margin: "10px 0 0" }, text: item.a })
  ]);
}

// ---------------------------------------------------------------------------
// Générateur combinatoire de propositions (gabarits locaux, sans IA)
// ---------------------------------------------------------------------------
function buildProposal(pool, sel) {
  const theme = sel.theme || pick(pool.themes);
  const ambiance = sel.ambiance || pick(pool.ambiances);
  const objectif = sel.objectif || pick(pool.objectifs);
  const format = sel.format || pick(pool.formats);
  const contrainte = sel.contrainte || pick(pool.contraintes);

  const idea = pick(SPIN_IDEAS);
  const variant = pick(idea.variants);
  const gag = pick(GAGS);
  const tips = shuffle(TIPS).slice(0, 2);

  const title = `« ${theme} » — ${ambiance}`;

  const text = [
    `PROPOSITION — ${title}`,
    ``,
    `Thème : ${theme}.`,
    `Ambiance : ${ambiance}.`,
    `Objectif : ${objectif}.`,
    `Format : ${format}.`,
    `Contrainte forte : ${contrainte}.`,
    ``,
    `Angle de spin : ${idea.theme} — ${variant}. ${idea.desc}`,
    `Gag d'antenne : ${gag}`,
    ``,
    `Déroulé suggéré :`,
    `1. Ouverture (0-30 s) : annonce le thème « ${theme} » et le principe de la roue.`,
    `2. Cœur : lance le tirage ${idea.theme.toLowerCase()} et applique la contrainte « ${contrainte} ».`,
    `3. Clôture : récapitule les personnages créés et conclus sur l'objectif « ${objectif} ».`,
    ``,
    `Conseils : ${tips.join(" ")}`
  ].join("\n");

  return { title, theme, ambiance, format, text };
}

function proposalCard(p) {
  return el("div", { class: "panel searchable", dataset: { search: p.text.toLowerCase() } }, [
    el("div", { class: "spread" }, [
      el("div", { class: "panel-title", style: { margin: 0 } }, [ el("span", { class: "dot" }), el("span", { text: p.title }) ]),
      el("button", { class: "btn sm primary", text: "📋 Copier", onclick: () => copyText(p.text, "Proposition copiée") })
    ]),
    el("div", { class: "row tight", style: { marginTop: "10px" } }, [
      el("span", { class: "tag", text: p.theme }),
      el("span", { class: "tag", text: p.ambiance }),
      el("span", { class: "tag", text: p.format })
    ]),
    el("div", { class: "small", style: { whiteSpace: "pre-wrap", lineHeight: "1.6", marginTop: "12px" }, text: p.text })
  ]);
}

// ---------------------------------------------------------------------------
// Export texte de l'ensemble du programme d'aide
// ---------------------------------------------------------------------------
function buildExportText() {
  const out = [];
  const push = (s = "") => out.push(s);
  const rule = () => push("=".repeat(56));

  push("SPINYT — PROGRAMME D'AIDE COMPLET");
  push("Généré localement, 100% hors-ligne.");
  rule();
  push();

  push("# 1. SECTIONS D'AIDE");
  push();
  HELP_SECTIONS.forEach(s => {
    push(`## ${s.icon} ${s.title}`);
    s.blocks.forEach(b => {
      if (b.type === "h") push(`— ${b.text}`);
      else if (b.type === "p") push(b.text);
      else if (b.type === "list") (b.items || []).forEach(it => push(`  • ${it}`));
      else if (b.type === "steps") (b.items || []).forEach((it, i) => push(`  ${i + 1}. ${it}`));
      else if (b.type === "tip") push(`  ASTUCE : ${b.text}`);
      else if (b.type === "warn") push(`  ATTENTION : ${b.text}`);
    });
    push();
  });

  push("# 2. TUTORIELS");
  push();
  TUTORIALS.forEach(t => {
    push(`## ${t.icon} ${t.title}${t.duration ? ` (${t.duration})` : ""}`);
    t.steps.forEach((s, i) => push(`  ${i + 1}. ${s}`));
    push();
  });

  push("# 3. MODÈLES DE RÈGLES");
  push();
  RULE_TEMPLATES.forEach(r => {
    push(`## ${r.name}${r.participants ? ` — ${r.participants} participants` : ""}`);
    r.rules.forEach((x, i) => push(`  ${i + 1}. ${x}`));
    push();
  });

  push("# 4. IDÉES DE SPINS");
  push();
  SPIN_IDEAS.forEach(it => {
    push(`## ${it.theme}`);
    push(`  ${it.desc}`);
    push(`  Variantes : ${it.variants.join(" | ")}`);
    push();
  });

  push("# 5. GAGS EXPRESS");
  push();
  GAGS.forEach((g, i) => push(`  ${i + 1}. ${g}`));
  push();

  push("# 6. QUESTIONS FRÉQUENTES");
  push();
  FAQ.forEach(item => { push(`Q. ${item.q}`); push(`R. ${item.a}`); push(); });

  push("# 7. ASTUCES DE CRÉATEUR");
  push();
  TIPS.forEach((t, i) => push(`  ${i + 1}. ${t}`));
  push();

  push("# 8. BRIQUES POUR LE GÉNÉRATEUR");
  push();
  push(`Thèmes : ${PROPOSALS.themes.join(" | ")}`);
  push(`Ambiances : ${PROPOSALS.ambiances.join(" | ")}`);
  push(`Objectifs : ${PROPOSALS.objectifs.join(" | ")}`);
  push(`Formats : ${PROPOSALS.formats.join(" | ")}`);
  push(`Contraintes : ${PROPOSALS.contraintes.join(" | ")}`);

  return out.join("\n");
}

// ---------------------------------------------------------------------------
// Vue
// ---------------------------------------------------------------------------
export default async function render(root) {
  root.innerHTML = "";

  const jump = (id) => {
    const target = root.querySelector("#" + id);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // En-tête
  const head = el("div", { class: "view-head" }, [
    el("div", {}, [
      el("div", { class: "eyebrow", text: "Programme d'aide" }),
      el("h1", { text: "Centre d'aide & de propositions" }),
      el("p", { text: "Tout pour créer, animer et faire grandir ta roue : aide, tutoriels, règles, idées de spins, générateur de propositions et FAQ. Sans IA, entièrement hors-ligne." })
    ]),
    el("div", { class: "row tight" }, [
      el("button", { class: "btn gold", text: "⬇ Tout exporter en texte", onclick: exportAllText })
    ])
  ]);

  // Recherche globale
  const searchInput = el("input", { type: "search", placeholder: "Rechercher dans l'aide (section, tutoriel, question…)", "aria-label": "Recherche globale" });
  const searchCount = el("div", { class: "small muted", style: { marginTop: "8px" }, text: "" });
  const searchPanel = el("div", { class: "panel reveal" }, [
    sectionTitle("🔎", "Recherche globale"),
    searchInput,
    searchCount
  ]);

  // Sommaire
  const sommaire = el("div", { class: "panel reveal" }, [
    sectionTitle("🧭", "Sommaire"),
    el("div", { class: "scroll-x" }, SECTIONS_NAV.map(s =>
      el("button", { class: "chip", onclick: () => jump(s.id) }, [
        el("span", { text: s.icon }),
        el("span", { text: s.label })
      ])
    ))
  ]);

  const searchEmpty = el("div", { class: "empty", style: { display: "none" }, text: "Aucun résultat pour cette recherche." });

  // Générateur de propositions
  const selTheme = makeSelect(PROPOSALS.themes);
  const selAmbiance = makeSelect(PROPOSALS.ambiances);
  const selObjectif = makeSelect(PROPOSALS.objectifs);
  const selFormat = makeSelect(PROPOSALS.formats);
  const selContrainte = makeSelect(PROPOSALS.contraintes);
  const selCount = el("select", {}, [3, 4, 5].map(n => el("option", { value: String(n), text: `${n} propositions` })));
  selCount.value = "4";

  const genControls = el("div", { class: "grid cols-3", style: { marginTop: "8px" } }, [
    field("Thème", selTheme),
    field("Ambiance", selAmbiance),
    field("Objectif", selObjectif),
    field("Format", selFormat),
    field("Contrainte", selContrainte),
    field("Nombre", selCount)
  ]);

  const genResults = el("div", { class: "grid", style: { marginTop: "16px" } });

  const generate = () => {
    const count = Number(selCount.value) || 4;
    const sel = {
      theme: selTheme.value,
      ambiance: selAmbiance.value,
      objectif: selObjectif.value,
      format: selFormat.value,
      contrainte: selContrainte.value
    };
    genResults.innerHTML = "";
    const seen = new Set();
    let made = 0;
    for (let i = 0; i < count * 10 && made < count; i++) {
      const p = buildProposal(PROPOSALS, sel);
      if (seen.has(p.text)) continue;
      seen.add(p.text);
      genResults.appendChild(proposalCard(p));
      made++;
    }
    applySearch();
    toast(`${made} proposition(s) générée(s)`, "ok");
  };

  const randomize = () => {
    selTheme.value = pick(PROPOSALS.themes);
    selAmbiance.value = pick(PROPOSALS.ambiances);
    selObjectif.value = pick(PROPOSALS.objectifs);
    selFormat.value = pick(PROPOSALS.formats);
    selContrainte.value = pick(PROPOSALS.contraintes);
    generate();
  };

  const generator = el("div", { class: "panel reveal", id: "sec-generateur" }, [
    sectionTitle("🧩", "Générateur de propositions"),
    el("p", { class: "muted small", text: "Choisis des briques (ou laisse « Aléatoire ») : la vue combine localement les éléments pour produire des propositions concrètes, prêtes à l'emploi. Aucune IA, uniquement des gabarits." }),
    genControls,
    el("div", { class: "row tight", style: { marginTop: "14px" } }, [
      el("button", { class: "btn primary", text: "✨ Générer des propositions", onclick: generate }),
      el("button", { class: "btn magenta", text: "🔀 Surprends-moi", onclick: randomize }),
      el("button", { class: "btn sm", text: "🧹 Effacer", onclick: () => { genResults.innerHTML = ""; applySearch(); } })
    ]),
    genResults
  ]);

  // Aide
  const aideSection = el("section", { id: "sec-aide" }, [
    heading("📚", "Aide pas-à-pas"),
    el("div", { class: "grid" }, HELP_SECTIONS.map((s, i) => sectionNode(s, i === 0)))
  ]);

  // Tutoriels
  const tutoSection = el("section", { id: "sec-tutoriels" }, [
    heading("🎓", "Tutoriels"),
    el("div", { class: "grid" }, TUTORIALS.map(tutorialNode))
  ]);

  // Règles
  const reglesSection = el("section", { id: "sec-regles" }, [
    heading("📜", "Modèles de règles"),
    el("p", { class: "muted small", text: "Des règles complètes, prêtes à copier, pour lancer une partie en quelques secondes." }),
    el("div", { class: "grid cols-2" }, RULE_TEMPLATES.map(ruleNode))
  ]);

  // Idées de spins + gags
  const gagsPanel = el("div", { class: "panel searchable", dataset: { search: GAGS.join(" ").toLowerCase() } }, [
    sectionTitle("🤪", "Gags express"),
    el("div", { class: "row tight", style: { marginTop: "6px" } }, GAGS.map(g => el("span", { class: "tag", text: g })))
  ]);
  const ideesSection = el("section", { id: "sec-idees" }, [
    heading("💡", "Idées de spins"),
    el("div", { class: "grid cols-3" }, SPIN_IDEAS.map(ideaNode)),
    gagsPanel
  ]);

  // FAQ
  const faqSection = el("section", { id: "sec-faq" }, [
    heading("❓", "Questions fréquentes"),
    el("div", { class: "grid" }, FAQ.map(faqNode))
  ]);

  // Astuces
  const tipsList = el("ul", { style: { margin: "6px 0 0", paddingLeft: "20px", display: "grid", gap: "6px" } },
    TIPS.map(t => el("li", { class: "small searchable", dataset: { search: t.toLowerCase() }, text: t })));
  const tipsSection = el("section", { id: "sec-astuces" }, [
    heading("⭐", "Astuces de créateur"),
    el("div", { class: "panel" }, [tipsList])
  ]);

  // Recherche en direct
  function applySearch() {
    const q = searchInput.value.trim().toLowerCase();
    let shown = 0;
    root.querySelectorAll(".searchable").forEach(node => {
      const hay = node.dataset.search || "";
      const hit = !q || hay.includes(q);
      node.style.display = hit ? "" : "none";
      if (hit) shown++;
    });
    // Masque une grande partie si aucun de ses éléments ne correspond.
    root.querySelectorAll("[id^='sec-']").forEach(sec => {
      if (!q) { sec.style.display = ""; return; }
      const anyVisible = Array.from(sec.querySelectorAll(".searchable")).some(n => n.style.display !== "none");
      sec.style.display = anyVisible ? "" : "none";
    });
    searchCount.textContent = q ? `${shown} résultat(s) pour « ${q} »` : "";
    searchEmpty.style.display = (q && shown === 0) ? "" : "none";
  }

  function exportAllText() {
    download("spinytt-aide-complet.txt", buildExportText(), "text/plain;charset=utf-8");
    toast("Aide exportée en fichier texte", "ok");
  }

  searchInput.addEventListener("input", applySearch);

  // Assemblage
  root.appendChild(head);
  root.appendChild(searchPanel);
  root.appendChild(sommaire);
  root.appendChild(searchEmpty);
  root.appendChild(generator);
  root.appendChild(aideSection);
  root.appendChild(tutoSection);
  root.appendChild(reglesSection);
  root.appendChild(ideesSection);
  root.appendChild(faqSection);
  root.appendChild(tipsSection);

  applySearch();

  return function cleanup() {
    searchInput.removeEventListener("input", applySearch);
  };
}
