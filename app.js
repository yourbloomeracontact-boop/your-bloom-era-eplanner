/* Your Bloom Era · e-planner — application (aucune dépendance) */
(function () {
"use strict";
const D = window.BLOOM, PG = D.pages;
const KEY = "bloom-eplanner-v2";
const MONTHS = D.months;
const BY = {}; PG.forEach((p, i) => { p.i = i; BY[p.id] = p; });
const CH = {}; D.chapters.forEach(c => { c.pages = PG.filter(p => p.ch === c.id); CH[c.id] = c; });
const ICONS = D.icons || {};

/* ---------- état + sauvegarde ---------- */
let S = { v: {}, ent: [], last: "" };
let storageOK = false, timer = null, ctx = null;
const store = {
  get() { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
  set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
};
function save() {
  const el = document.getElementById("save"); el.textContent = "Enregistrement…";
  clearTimeout(timer);
  timer = setTimeout(() => {
    storageOK = store.set(S);
    el.textContent = storageOK ? "Enregistré sur cet appareil" : "Impossible d'enregistrer (navigation privée ?)";
    el.classList.toggle("warn", !storageOK);
  }, 300);
}
const gv = k => S.v[k];
const sv = (k, val) => { if (val === "" || val === false || val == null) delete S.v[k]; else S.v[k] = val; save(); };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nextKey = () => ctx.pid + "." + (ctx.n++);

/* ---------- briques ---------- */
const chk = (k, label, cls = "") => `<button class="chk ${cls}" role="checkbox" aria-checked="${!!gv(k)}" aria-label="${esc(label)}" data-t="${k}"></button>`;
const tg = (k, text, cls = "") => `<button class="tg ${gv(k) ? "on" : ""}" role="checkbox" aria-checked="${!!gv(k)}" data-t="${k}"><span class="chk ${cls}" aria-checked="${!!gv(k)}"></span><span class="tx">${text}</span></button>`;
const tgBox = (k, text, cls = "") => `<span class="tgw">${tg(k, text, cls)}</span>`;
const inp = (k, ph = "", cls = "line", type = "text", style = "") => `<input class="${cls}" type="${type}" data-k="${k}" value="${esc(gv(k))}" placeholder="${esc(ph)}" ${style ? `style="${style}"` : ""}>`;
const area = (k, ph = "", rows = 4) => `<textarea data-k="${k}" data-rows="${rows}" rows="${rows}" placeholder="${esc(ph)}">${esc(gv(k))}</textarea>`;
const arImg = (n, cls = "ar") => `<img class="${cls}" src="${(window.AR || {})[n] || ""}" alt="">`;

function circle(k, label, cls = "") {   // case ronde cochée proprement (aria + visuel)
  return chk(k, label, cls);
}
function opts(k, items, multi) {
  const cur = gv(k);
  return `<div class="opts" role="${multi ? "group" : "radiogroup"}">` + items.map((t, i) => {
    const on = multi ? (cur || []).includes(i) : cur === i;
    return `<button class="tg ${on ? "on" : ""}" role="${multi ? "checkbox" : "radio"}" aria-checked="${on}" data-o="${k}" data-v="${i}" data-m="${multi ? 1 : 0}"><span class="chk ${multi ? "sq" : ""} s" aria-checked="${on}"></span><span class="tx">${esc(t)}</span></button>`;
  }).join("") + `</div>`;
}

/* ---------- rendu des blocs ---------- */
function rb(b) {
  switch (b.k) {
    case "p": return `<p>${esc(b.t)}</p>`;
    case "q": return `<p class="quote">${esc(b.t)}</p>`;
    case "list": return b.m === "ol" ? `<ol class="lst">${b.items.map(i => `<li>${esc(i)}</li>`).join("")}</ol>` : `<ul class="lst">${b.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
    case "card": return `<div class="card ${b.v === "l" ? "lilac" : ""}">${b.t ? `<h2>${esc(b.t)}</h2>` : ""}${b.b.map(rb).join("")}</div>`;
    case "cols": return `<div class="cols">${b.c.map(c => `<div>${c.map(rb).join("")}</div>`).join("")}</div>`;
    case "write": { const k = nextKey(); return `${b.l ? `<div class="wl">${esc(b.l)}</div>` : ""}${area(k, "", b.rows)}`; }
    case "lines": { let h = `<div class="lines">${b.l ? `<div class="wl">${esc(b.l)}</div>` : ""}`; for (let i = 0; i < b.n; i++) h += inp(nextKey()); return h + "</div>"; }
    case "numlines": { let h = b.l ? `<div class="wl">${esc(b.l)}</div>` : ""; for (let i = 1; i <= b.n; i++) h += `<div class="nl"><span class="n">${i}.</span>${inp(nextKey())}</div>`; return h; }
    case "check": return b.items.map(t => tg(nextKey(), esc(t), "")).join("");
    case "tasks": { let h = ""; for (let i = 0; i < b.n; i++) h += `<div class="nl">${chk(nextKey(), "Fait")}${inp(nextKey())}</div>`; return h; }
    case "dots": { const base = nextKey(); let h = b.l ? `<div class="wl">${esc(b.l)}</div>` : ""; h += `<div class="dotsrow">`; for (let i = 1; i <= b.n; i++) h += `<button aria-label="${i}" role="checkbox" aria-checked="${!!gv(base + "." + i)}" data-t="${base}.${i}"><span class="chk" aria-checked="${!!gv(base + "." + i)}"></span><span>${i}</span></button>`; return h + `</div>`; }
    case "inl": return `<div class="inl">` + b.parts.map(p => typeof p === "string" ? `<span>${esc(p)}</span>` : inp(nextKey(), "", "line", "text", `width:${p[1]}px`)).join("") + `</div>`;
    case "opts": return (b.l ? `<div class="wl">${esc(b.l)}</div>` : "") + opts(nextKey(), b.items, b.multi);
    case "scale": { const k = nextKey(); return `<div class="scale">` + Array.from({ length: b.n }, (_, i) => `<button aria-pressed="${gv(k) === i + 1}" data-s="${k}" data-v="${i + 1}">${i + 1}</button>`).join("") + `</div>`; }
    case "dua": return `<div class="dua">${b.lab ? `<div class="lab"><span class="pill">${esc(b.lab)}</span></div>` : ""}${arImg(b.ar)}<p class="tr">${esc(b.tr)}</p><p class="fr">${esc(b.fr)}</p>${b.src ? `<p class="src">${esc(b.src)}</p>` : ""}</div>`;
    case "arq": return `<div class="dua">${arImg(b.ar)}<p class="fr">${esc(b.fr)}</p><p class="src">${esc(b.src)}</p></div>`;
    case "recipe": return `<div class="card recipe"><h2>${esc(b.t)}</h2><p class="meta">${esc(b.meta)}</p><div class="two"><div><h3>Ingrédients</h3><ul class="lst">${b.ing.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div><div><h3>Étapes</h3><p>${esc(b.steps)}</p></div></div></div>`;
    case "book": { const k = nextKey(); return `<div class="book"><div style="flex:1"><b>${esc(b.t)}</b><small>${esc(b.a)}</small><span>${esc(b.d)}</span></div>${tg(k, "lu", "xs")}</div>`; }
    case "addbook": return `<div class="wl">À ajouter</div>${inp(nextKey(), "Un livre que je veux lire")}`;
    case "name": return inp("profile.name", "Mon prénom", "line", "text", "font-size:20px;font-family:var(--serif);font-style:italic");
    case "datefield": return inp("profile." + b.id, "", "line", "date");
    case "scores": return b.items.map(t => `<div class="nl" style="justify-content:space-between"><span>${esc(t)}</span><span>${inp(nextKey(), "", "line", "number", "width:60px;text-align:center")} /10</span></div>`).join("");
    case "daily": return `<p class="note">${b.items.filter((_, i) => gv(`glow.${b.tag}.${b.start + i}`)).length} / 10 sur cette page</p>` + b.items.map((t, i) => `<div class="tg ${gv(`glow.${b.tag}.${b.start + i}`) ? "on" : ""}" style="gap:14px;border-bottom:1px dotted var(--dusty);padding:10px 2px"><span class="num">${b.start + i}</span><span class="tx" style="flex:1">${esc(t)}</span>${chk(`glow.${b.tag}.${b.start + i}`, t)}</div>`).join("");
    case "days": return b.items.map((t, i) => `<div class="tg" style="gap:14px;border-bottom:1px dotted var(--dusty);padding:10px 2px"><b style="font-family:var(--serif);font-style:italic;font-weight:500;color:var(--burg);width:54px;flex:none">Jour ${i + 1}</b><span class="tx" style="flex:1">${esc(t)}</span>${chk(`${ctx.pid}.day${i + 1}`, "Jour " + (i + 1))}</div>`).join("");
    case "week": return `<div class="dotsrow">` + ["L", "M", "M", "J", "V", "S", "D"].map((d, i) => `<button role="checkbox" aria-checked="${!!gv(ctx.pid + ".w" + i)}" aria-label="${d}" data-t="${ctx.pid}.w${i}"><span class="chk" aria-checked="${!!gv(ctx.pid + ".w" + i)}"></span><span>${d}</span></button>`).join("") + `</div>`;
    case "grid2": { let h = `<table class="t"><thead><tr>${b.h.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>`; for (let i = 0; i < b.n; i++) h += `<tr><td>${inp(nextKey())}</td><td>${inp(nextKey())}</td></tr>`; return h + `</tbody></table><br>`; }
    case "free": return area(nextKey(), "Écris ici…", b.rows);
    case "jq": return `<div class="jq"><div class="jh"><span class="num">${b.n}</span><h2>${esc(b.q)}</h2></div>${area(nextKey(), "", b.rows)}</div>`;
    case "sp": return special(b);
  }
  return "";
}
function dotsFix(html) { return html; }

/* ---------- modules spéciaux ---------- */
function special(b) {
  switch (b.n) {
    case "goals": {
      let h = "";
      for (let n = b.start; n < b.start + 3; n++) {
        const k = "goal." + n, st = gv(k + ".st");
        h += `<div class="card goal"><div class="head"><span class="num">${n}</span>${inp(k + ".t", "Mon objectif, clair, petit au début, et daté")}</div>
          <div class="dates"><label>Début ${inp(k + ".d1", "", "line", "date")}</label><label>Date visée ${inp(k + ".d2", "", "line", "date")}</label></div>
          <div class="status" role="radiogroup">${["Réussi", "En cours", "Pas encore"].map((l, i) => `<button class="tg" role="radio" aria-checked="${st === i}" data-o="${k}.st" data-v="${i}" data-m="0"><span class="chk s" aria-checked="${st === i}"></span><span class="tx">${l}</span></button>`).join("")}</div>
          <div class="inner"><span class="pill">coin amélioration</span>${area(k + ".n", "Ce que je retiens, ce que j'ajusterai", 3)}</div></div>`;
      }
      return h;
    }
    case "jeune": {
      const days = Array.from({ length: 30 }, (_, i) => i + 1);
      const j = days.filter(d => gv("jeune." + d + ".j")).length, c = days.filter(d => gv("jeune." + d + ".c")).length;
      return `<div class="inl"><span>Ramadan</span>${inp("jeune.year", "année", "line", "text", "width:80px")}</div>
        <div class="counts"><span><b>${j}</b> / 30 jours jeûnés</span><span><b>${c}</b> / 30 jours de Coran</span></div>
        <div class="cal">${days.map(d => `<div class="day"><i>${d}</i>${[["j", "jeûné"], ["n", "non"], ["c", "Coran"]].map(([x, l]) => `<button role="checkbox" aria-checked="${!!gv("jeune." + d + "." + x)}" aria-label="Jour ${d} ${l}" data-t="jeune.${d}.${x}"><span class="chk s" aria-checked="${!!gv("jeune." + d + "." + x)}"></span>${l}</button>`).join("")}</div>`).join("")}</div>
        <div class="inl" style="margin-top:14px"><span>Jours à rattraper :</span>${inp("jeune.rattrape", "", "line", "text", "flex:1;min-width:160px")}</div>`;
    }
    case "names": {
      const learned = D.names.filter(x => gv("nom." + x.n)).length;
      let h = `<p class="note">${learned} / 99 noms appris</p>`;
      D.names.filter(x => x.n >= b.a && x.n <= b.b).forEach((x, i) => {
        h += `<div class="card ${i % 2 ? "lilac" : ""} name"><div>${arImg("n" + x.n)}</div><div class="body"><div class="no">N° ${x.n}</div><div class="tr">${esc(x.tr)}</div><p class="fr">${esc(x.fr)}</p><p class="ctx">${esc(x.ctx)}</p>${tg("nom." + x.n, "appris", "xs")}</div></div>`;
      });
      return h;
    }
    case "booktable": {
      let h = `<div class="scroll"><table class="t"><thead><tr><th>Titre</th><th>Auteur</th><th>Ce que j'en retiens</th><th>lu</th></tr></thead><tbody>`;
      for (let i = 0; i < 10; i++) h += `<tr><td>${inp(nextKey())}</td><td>${inp(nextKey())}</td><td>${inp(nextKey())}</td><td style="text-align:center">${chk(nextKey(), "lu", "xs")}</td></tr>`;
      return h + `</tbody></table></div>`;
    }
    case "month": return monthPage(b);
    case "vider": return videPage();
    case "sommaire": return sommaire();
  }
  return "";
}
function monthPage(b) {
  const m = b.m, key = x => `mo.${m}.${x}`;
  const kinds = [["cover", "Intentions"], ["bilan", "Bilan"], ["obj", "Objectifs & habitudes"], ["foi", "Foi & gratitude"], ["libre", "Réflexion libre"]];
  let h = `<div class="chips" role="navigation" aria-label="Mois">${MONTHS.map((n, i) => `<a class="chip" ${i === m ? 'aria-current="page"' : ""} href="#/p/mois-${i + 1}-${b.kind}">${n}</a>`).join("")}</div>
    <div class="chips" role="navigation" aria-label="Pages du mois">${kinds.map(([k, l]) => `<a class="chip" ${k === b.kind ? 'aria-current="page"' : ""} href="#/p/mois-${m + 1}-${k}">${l}</a>`).join("")}</div>`;
  const W = (k, l, r) => `<div class="card"><h2>${l}</h2>${area(key(k), "", r)}</div>`;
  if (b.kind === "cover") {
    h += `<div class="monthhead"><h1 style="margin-right:0">${b.name}</h1><div class="inl" style="justify-content:center"><span>20</span>${inp(key("yr"), "__", "line", "text", "width:46px;text-align:center")}</div><p class="th">${esc(b.theme)}</p><p class="quote">${esc(b.quote)}</p></div>`
      + W("int", "Mon intention du mois", 4) + `<div class="card lilac"><h2>Mon mot du mois</h2>${inp(key("mot"), "")}</div>`
      + `<div class="card"><h2>Mon humeur générale</h2>${opts(key("hum"), ["Sereine", "Motivée", "Fatiguée", "Stressée", "Joyeuse"], false)}</div>`;
  } else if (b.kind === "bilan") {
    h += W("b1", "Ce qui s'est bien passé", 4) + W("b2", "Ce qui a été difficile", 4) + W("b3", "Ce que j'ai appris", 4) + W("b4", "Ce que je veux changer le mois prochain", 4);
  } else if (b.kind === "obj") {
    h += `<div class="card"><h2>3 objectifs du mois</h2>${[1, 2, 3].map(i => `<div class="nl">${chk(key("og" + i), "Objectif " + i + " atteint")}${inp(key("ot" + i), "")}</div>`).join("")}</div>`;
    h += `<div class="card lilac"><h2>Suivi des habitudes (colorie ou coche)</h2><div class="scroll"><table class="hab"><thead><tr><th></th>${Array.from({ length: 31 }, (_, d) => `<th>${d + 1}</th>`).join("")}</tr></thead><tbody>`;
    for (let r = 0; r < 5; r++) h += `<tr><td class="n">${inp(key("hn" + r), "Mon habitude")}</td>${Array.from({ length: 31 }, (_, d) => `<td>${chk(key(`h${r}.${d + 1}`), `Habitude ${r + 1}, jour ${d + 1}`, "xs")}</td>`).join("")}</tr>`;
    h += `</tbody></table></div></div><div class="card"><h2>Mes finances du mois</h2><div class="inl"><span>Budget prévu :</span>${inp(key("f1"), "", "line", "text", "width:110px")}<span>Dépensé :</span>${inp(key("f2"), "", "line", "text", "width:110px")}<span>Économisé :</span>${inp(key("f3"), "", "line", "text", "width:110px")}</div></div>`;
  } else if (b.kind === "foi") {
    h += `<div class="cols"><div>${W("fa", "Ce que j'ai fait pour ma foi", 5)}</div><div>${W("fb", "Ce que je veux améliorer", 5)}</div></div>`
      + `<div class="card lilac"><h2>Mon suivi du mois</h2><div class="faith">${[["pri", "Prières à l'heure"], ["cor", "Jours de Coran"], ["dhi", "Jours de dhikr"], ["sad", "Sadaqa"]].map(([k, l]) => `<div><span>${l} :</span>${inp(key(k), "", "line", "number")}<span>/ 30</span></div>`).join("")}</div></div>`
      + `<div class="card"><h2>5 gratitudes du mois</h2>${[1, 2, 3, 4, 5].map(i => inp(key("g" + i), "")).join("")}</div>` + W("inv", "Mes invocations du mois", 4);
  } else {
    h += `<div class="card"><span class="pill">question du mois</span><p class="quote" style="margin:4px 0 0">${esc(b.q)}</p>${area(key("lib"), "", 9)}</div>`
      + `<div class="card lilac"><span class="pill">lettre à moi du mois prochain</span>${area(key("let"), "", 6)}</div>`;
  }
  return h;
}
function videPage() {
  const prompts = ["Aujourd'hui, je ressens…", "Ce que je n'ai dit à personne…", "Une chose qui m'a blessée…", "Ce que j'aimerais entendre…", "Ce qui me fait peur…", "Page libre"];
  let h = `<p class="note">Ces pages restent sur cet appareil. Choisis un début de phrase, ou écris librement.</p><div class="chips">${prompts.map((p, i) => `<button class="chip" data-newent="${i}">+ ${esc(p)}</button>`).join("")}</div>`;
  if (!S.ent.length) h += `<p class="quote">Aucune page pour l'instant. Choisis un début de phrase ci-dessus.</p>`;
  S.ent.forEach((e, i) => {
    h += `<div class="card entry"><div class="eh"><span>${esc(new Date(e.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }))}</span><button data-delent="${i}">Supprimer</button></div>${e.p !== 5 ? `<h2>${esc(prompts[e.p])}</h2>` : ""}<textarea data-ent="${i}" data-rows="8" rows="8">${esc(e.t)}</textarea></div>`;
  });
  return h;
}
function sommaire() {
  let h = `<input class="search" id="q" type="search" placeholder="Chercher une page (ex. stress, Ramadan, gratitude)" aria-label="Chercher une page"><div id="res"></div><div class="toc" id="toc">`;
  D.chapters.forEach(c => {
    if (!c.pages.length) return;
    h += `<a href="#/p/${c.pages[0].id}"><b>${c.n ? c.n + " · " : ""}${esc(c.t)}</b><span class="k">${c.pages.length} page${c.pages.length > 1 ? "s" : ""}</span></a>`;
  });
  return h + `</div>`;
}

/* ---------- pages et écrans ---------- */
function icon(p) {
  const arr = ICONS[p.ch]; if (!arr || !arr.length) return "";
  const idx = CH[p.ch].pages.indexOf(p);
  return `<img class="corner" src="assets/icons/i${arr[idx % arr.length]}.webp" alt="">`;
}
function pager(p) {
  const prev = PG[p.i - 1], next = PG[p.i + 1];
  const lab = q => q ? esc(q.label || q.t) : "";
  return `<nav class="pager" aria-label="Pages"><a class="${prev ? "" : "off"}" href="#/p/${prev ? prev.id : p.id}">‹ ${lab(prev)}</a><a class="mid" style="max-width:20%" href="#/">Accueil</a><a class="${next ? "" : "off"}" style="text-align:right" href="#/p/${next ? next.id : p.id}">${lab(next)} ›</a></nav>`;
}
function coverPage(p) {
  const c = CH[p.ch], pages = c.pages.slice(1);
  let toc = "";
  if (p.ch === "reflexion") {
    toc = `<div class="toc">${MONTHS.map((m, i) => `<a href="#/p/mois-${i + 1}-cover"><b>${m}</b><span class="k">5 pages</span></a>`).join("")}</div>`;
  } else if (p.ch === "journaling") {
    const cats = []; pages.forEach(q => { if (!cats.find(c2 => c2.cat === q.cat)) cats.push(q); });
    toc = `<div class="toc">${cats.map(q => `<a href="#/p/${q.id}"><b>${esc(q.cat)}</b><span class="k">${pages.filter(z => z.cat === q.cat).length * 2} questions</span></a>`).join("")}</div>`;
  } else {
    toc = `<div class="toc">${pages.map(q => `<a href="#/p/${q.id}"><b>${esc(q.label || q.t)}</b></a>`).join("")}</div>`;
  }
  return `<div class="cover"><p class="part">PARTIE ${c.n}</p><div class="disc"><img src="assets/stickers/${c.img}.webp" alt=""></div><h1>${esc(p.t)}</h1><p class="sub">${esc(p.s)}</p><p class="quote">${esc(p.quote)}</p><span class="pill">écris au clavier ou au stylet, comme tu préfères</span></div>${toc}`;
}
function chapterChips(p) {
  if (p.cover || p.ch === "reflexion") return "";
  const c = CH[p.ch]; if (c.pages.length < 3 || c.pages.length > 12) return "";
  return `<div class="chips" role="navigation" aria-label="Pages du chapitre">${c.pages.map((q, i) => `<a class="chip" ${q === p ? 'aria-current="page"' : ""} href="#/p/${q.id}">${i === 0 ? "Début" : esc(q.label || q.t)}</a>`).join("")}</div>`;
}
function renderPage(p) {
  ctx = { pid: p.id, n: 0 };
  let body;
  if (p.cover) body = coverPage(p);
  else body = `<div class="topline"><p class="run">${esc(p.run || "")}</p></div>${icon(p)}<h1>${esc(p.month != null && /^(Objectifs|Foi|Réflexion libre)/.test(p.t) ? p.t + " · " + MONTHS[p.month].toLowerCase() : p.t)}</h1>${p.s ? `<p class="sub">${esc(p.s)}</p>` : `<div style="height:14px"></div>`}${chapterChips(p)}${p.b.map(rb).join("")}`;
  return body + pager(p);
}
function homeView() {
  const g = k => Object.keys(S.v).filter(x => x.startsWith(k) && S.v[x]).length;
  const nm = g("nom."), jj = Object.keys(S.v).filter(x => /^jeune\.\d+\.j$/.test(x) && S.v[x]).length, go = Object.keys(S.v).filter(x => /^goal\.\d+\.st$/.test(x) && S.v[x] === 0).length;
  const name = gv("profile.name");
  const last = S.last && BY[S.last] ? BY[S.last] : null;
  return `<div class="hero"><img src="assets/cover.jpg" alt="Couverture Your Bloom Era"><div><p class="run">planner · journal · guide</p><h1>Your Bloom Era</h1><p class="hello">${name ? "Bonjour " + esc(name) + ", " : ""}ton petit coin de douceur.</p>
    ${last ? `<a class="btn solid" href="#/p/${last.id}">Reprendre : ${esc(last.label || last.t)}</a> ` : `<a class="btn solid" href="#/p/garde">Commencer</a> `}<a class="btn" href="#/p/sommaire">Chercher une page</a></div></div>
    <div class="stats"><span><b>${nm}</b>/ 99 noms appris</span><span><b>${jj}</b>/ 30 jours jeûnés</span><span><b>${go}</b>objectifs réussis</span></div>
    <div class="tiles">${D.chapters.filter(c => c.img).map(c => `<a class="tile" href="#/p/${c.pages[0].id}"><span class="disc"><img src="assets/stickers/${c.img}.webp" alt=""></span><b>${esc(c.t)}</b></a>`).join("")}</div>
    <div class="toc"><a href="#/p/garde"><b>Bienvenue</b><span class="k">page de garde, mode d'emploi</span></a><a href="#/p/notes"><b>Mes notes</b></a><a href="#/p/mot"><b>Un petit mot pour toi</b></a><a href="#/reglages"><b>Réglages et sauvegarde</b></a></div>`;
}
function settingsView() {
  return `<p class="run">réglages</p><h1>Réglages et sauvegarde</h1><p class="sub">Tout ce que tu écris reste sur cet appareil. Fais une sauvegarde de temps en temps.</p>
    <div class="card"><h2>Sauvegarder mes pages</h2><p>Télécharge un fichier avec tout ce que tu as écrit. Garde-le précieusement : il te permet de tout retrouver si tu changes de téléphone ou de tablette.</p><button class="btn solid" id="exp">Télécharger ma sauvegarde</button></div>
    <div class="card lilac"><h2>Restaurer une sauvegarde</h2><p>Choisis ton fichier de sauvegarde. Cela remplace ce qui est écrit actuellement sur cet appareil.</p><input type="file" id="imp" accept="application/json,.json"><p class="note" id="impmsg"></p></div>
    <div class="card"><h2>Installer sur l'écran d'accueil</h2><p>Sur iPhone et iPad : bouton Partager, puis « Sur l'écran d'accueil ». Sur Android : menu du navigateur, puis « Installer l'application ». Ensuite, l'e-planner s'ouvre comme une application, même sans internet.</p></div>
    <div class="card"><h2>Tout effacer</h2><p>Supprime toutes tes réponses de cet appareil. Pense à faire une sauvegarde avant.</p><button class="btn" id="wipe">Effacer toutes mes pages</button></div>
    <nav class="pager"><a href="#/">‹ Accueil</a></nav>`;
}

/* ---------- routage ---------- */
function setActive(ch) {
  document.querySelectorAll("#rail .nav").forEach(a => a.removeAttribute("aria-current"));
  const a = document.querySelector(`#rail .nav[data-ch="${ch}"]`); if (a) { a.setAttribute("aria-current", "page"); if (innerWidth <= 900) a.scrollIntoView({ inline: "center", block: "nearest" }); }
}
function render(keep) {
  const y = scrollY, el = document.getElementById("page");
  const h = location.hash.replace(/^#/, "") || "/";
  let ch = "";
  if (h.startsWith("/p/") && BY[h.slice(3)]) {
    const p = BY[h.slice(3)]; S.last = p.id; save(); el.innerHTML = renderPage(p); ch = p.ch; document.title = p.t + " · Your Bloom Era";
  } else if (h === "/reglages") { el.innerHTML = settingsView(); document.title = "Réglages · Your Bloom Era"; ch = "set"; }
  else { el.innerHTML = homeView(); document.title = "Your Bloom Era · e-planner"; ch = "home"; }
  setActive(ch);
  el.querySelectorAll("textarea").forEach(grow);
  bindSpecial();
  scrollTo(0, keep ? y : 0);
}
function grow(t) { const r = +t.dataset.rows || 3, min = r * 32; t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight, min) + "px"; }
function bindSpecial() {
  const q = document.getElementById("q");
  if (q) q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase(), res = document.getElementById("res"), toc = document.getElementById("toc");
    if (!v) { res.innerHTML = ""; toc.hidden = false; return; }
    toc.hidden = true;
    const hit = PG.filter(p => !p.cover && ((p.label || p.t) + " " + (p.run || "")).toLowerCase().includes(v)).slice(0, 30);
    res.innerHTML = `<div class="toc">${hit.map(p => `<a href="#/p/${p.id}"><b>${esc(p.label || p.t)}</b><span class="k">${esc(CH[p.ch].t)}</span></a>`).join("") || "<p class='quote'>Aucune page trouvée.</p>"}</div>`;
  });
  const exp = document.getElementById("exp");
  if (exp) exp.onclick = () => {
    const blob = new Blob([JSON.stringify(S)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "bloom-era-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
  };
  const imp = document.getElementById("imp");
  if (imp) imp.onchange = () => {
    const f = imp.files[0]; if (!f) return; const r = new FileReader(), msg = document.getElementById("impmsg");
    r.onload = () => { try { const o = JSON.parse(r.result); if (!o || typeof o.v !== "object") throw 0; S = { v: o.v, ent: o.ent || [], last: o.last || "" }; save(); msg.textContent = "Sauvegarde restaurée."; } catch (e) { msg.textContent = "Ce fichier n'est pas une sauvegarde valide."; } };
    r.readAsText(f);
  };
  const wipe = document.getElementById("wipe");
  if (wipe) wipe.onclick = () => {
    if (wipe.dataset.arm) { S = { v: {}, ent: [], last: "" }; save(); location.hash = "#/"; render(false); return; }
    wipe.dataset.arm = 1; wipe.textContent = "Confirmer : tout effacer"; wipe.classList.add("danger");
  };
}

/* ---------- événements ---------- */
document.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset.k) { sv(t.dataset.k, t.value); if (t.tagName === "TEXTAREA") grow(t); }
  else if (t.dataset.ent !== undefined) { S.ent[+t.dataset.ent].t = t.value; save(); grow(t); }
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-t],[data-o],[data-s],[data-newent],[data-delent]"); if (!t) return;
  const d = t.dataset;
  if (d.t) { sv(d.t, !gv(d.t)); render(true); }
  else if (d.o) {
    const v = +d.v;
    if (d.m === "1") { const cur = (gv(d.o) || []).slice(), i = cur.indexOf(v); i >= 0 ? cur.splice(i, 1) : cur.push(v); sv(d.o, cur.length ? cur : ""); }
    else sv(d.o, gv(d.o) === v ? "" : v);
    render(true);
  }
  else if (d.s) { sv(d.s, gv(d.s) === +d.v ? "" : +d.v); render(true); }
  else if (d.newent !== undefined) { S.ent.unshift({ d: new Date().toISOString(), p: +d.newent, t: "" }); save(); render(true); }
  else if (d.delent !== undefined) { if (t.dataset.arm) { S.ent.splice(+d.delent, 1); save(); render(true); } else { t.dataset.arm = 1; t.textContent = "Confirmer"; } }
});
window.addEventListener("hashchange", () => render(false));

/* ---------- démarrage ---------- */
(function init() {
  const o = store.get(); if (o && o.v) S = { v: o.v, ent: o.ent || [], last: o.last || "" };
  document.getElementById("rail").innerHTML = `<a class="brand" href="#/">Your Bloom Era<small>by Mey · e-planner</small></a>` +
    D.chapters.filter(c => c.img).map(c => `<a class="nav" data-ch="${c.id}" href="#/p/${c.pages[0].id}"><img src="assets/stickers/${c.img}.webp" alt="">${esc(c.t)}</a>`).join("") +
    `<div class="sep"></div><a class="nav" data-ch="notes" href="#/p/notes"><span class="dot">✎</span>Mes notes</a><a class="nav" data-ch="fin" href="#/p/sommaire"><span class="dot">☰</span>Sommaire</a><a class="nav" data-ch="intro" href="#/p/garde"><span class="dot">✿</span>Bienvenue</a><a class="nav" data-ch="set" href="#/reglages"><span class="dot">⚙</span>Réglages</a>`;
  storageOK = store.set(S);
  const el = document.getElementById("save"); el.textContent = storageOK ? "Enregistré sur cet appareil" : "Impossible d'enregistrer (navigation privée ?)"; el.classList.toggle("warn", !storageOK);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  render(false);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
})();
