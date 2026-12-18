// Lekepanel for skrift og farger på blåtrykk-siden. Et verktøy i skissen, ikke en del av designet.
// Valgene settes som CSS-variabler på <html> og lagres i nettleseren. «Kopier valgene» gir en tekst som kan limes inn i samtalen.
// Panelet er skjult fra 2026-12-18 (Marte). De lagrede valgene brukes fortsatt. Legg ?lek bak adressen for å få panelet fram.
{
  // [navn, tillegg i adressen til Google Fonts, reserve, vekt i overskrifter, sperring i overskrifter, forstørring når den brukes i logoen]
  const TITLER = [
    ["Gloock", "", "serif", 400, "-.005em"],
    ["Instrument Serif", ":ital@0;1", "serif", 400, "-.005em"],
    ["Fraunces", ":opsz,wght@9..144,300..700", "serif", 400, "-.02em"],
    ["Newsreader", ":opsz,wght@6..72,300..700", "serif", 400, "-.02em"],
    ["EB Garamond", ":wght@400;500;600", "serif", 400, "-.01em"],
    ["Cormorant Garamond", ":wght@400;500;600", "serif", 500, "-.01em"],
    ["Playfair Display", ":wght@400;500;600", "serif", 400, "-.01em"],
    ["Lora", ":wght@400;500;600", "serif", 400, "-.015em"],
    ["Spectral", ":wght@300;400;500", "serif", 400, "-.02em"],
    ["Libre Caslon Text", ":wght@400;700", "serif", 400, "-.02em"],
    ["Bodoni Moda", ":opsz,wght@6..96,400..700", "serif", 400, "-.01em"],
    ["DM Serif Display", "", "serif", 400, "-.005em"],
    ["Young Serif", "", "serif", 400, "-.01em"],
    ["Hedvig Letters Serif", ":opsz@12..24", "serif", 400, "-.02em"],
    ["Marcellus", "", "serif", 400, "0em"],
    ["Manrope", ":wght@400;500;600;700", "sans-serif", 500, "-.035em"],
    ["Host Grotesk", ":wght@400;500;600;700", "sans-serif", 500, "-.04em"],
    ["Schibsted Grotesk", ":wght@400;500;600;700", "sans-serif", 500, "-.035em"],
    ["Bricolage Grotesque", ":wght@400;500;600;700", "sans-serif", 500, "-.035em"],
    ["Familjen Grotesk", ":wght@400;500;600;700", "sans-serif", 500, "-.03em"],
    ["Instrument Sans", ":wght@400;500;600;700", "sans-serif", 500, "-.035em"],
    // Lagt til av Marte 2026-12-17. Smale og håndskrevne, så de forstørres i logoen.
    ["Sue Ellen Francisco", "", "cursive", 400, "0em", 1.45],
    ["Yuyu", "", "serif", 400, "0em", 1.1],
    ["Zen Loop", ":ital@0;1", "cursive", 400, "0em", 1.5],
  ];
  const TEKSTER = [
    ["Manrope", ":wght@400;500;600;700", "sans-serif"],
    ["Figtree", ":wght@400;500;600;700", "sans-serif"],
    ["Inter", ":wght@400;500;600;700", "sans-serif"],
    ["DM Sans", ":wght@400;500;600;700", "sans-serif"],
    ["Hanken Grotesk", ":wght@400;500;600;700", "sans-serif"],
    ["Host Grotesk", ":wght@400;500;600;700", "sans-serif"],
    ["Instrument Sans", ":wght@400;500;600;700", "sans-serif"],
    ["Albert Sans", ":wght@400;500;600;700", "sans-serif"],
    ["Schibsted Grotesk", ":wght@400;500;600;700", "sans-serif"],
    ["Work Sans", ":wght@400;500;600;700", "sans-serif"],
    ["Karla", ":wght@400;500;600;700", "sans-serif"],
    ["Hedvig Letters Sans", "", "sans-serif"],
    ["Newsreader", ":opsz,wght@6..72,400..700", "serif"],
    ["EB Garamond", ":wght@400;500;600;700", "serif"],
    ["Lora", ":wght@400;500;600;700", "serif"],
  ];
  const LOGOER = [[""], ...TITLER]; // tomt navn betyr «som overskriftene»
  // Fargeforslag. Første farge i hver rad er den siden har fra før.
  const FARGER = {
    tekst: [["#000000", "Helt svart"], ["#1F1D1A", "Svart"], ["#2E2A26", "Varm koks"], ["#3B2F27", "Mørk brun"], ["#17311E", "Mørk grønn"], ["#14233F", "Marine"], ["#1546BD", "Blå"], ["#3B1F33", "Aubergine"]],
    tittel: [["#5E1A2B", "Burgunder"], ["#701C32", "Vinrød"], ["#4A1522", "Dyp burgunder"], ["#3B1F33", "Aubergine"], ["", "Som teksten"], ["#1546BD", "Blå"], ["#14233F", "Marine"], ["#17311E", "Mørk grønn"], ["#7A2E2E", "Rust"]],
    trykk: [["#1546BD", "Blå"], ["#00662C", "Grønn"], ["#1B2F7A", "Mørk blå"], ["#1F1D1A", "Svart"], ["#3B1F33", "Aubergine"], ["#B5432E", "Tegl"], ["#7C3A5E", "Plomme"]],
    bunn: [["#FFEDE0", "Fersken"], ["#FBF7EC", "Krem"], ["#FFFFFF", "Hvit"], ["#F6F5F1", "Kritt"], ["#F4EFE7", "Sand"], ["#EEF2F8", "Blek blå"], ["#F3EFE0", "Lin"]],
    knapp: [["", "Som overskriftene"], ["#000000", "Svart"], ["#1546BD", "Blå"], ["#14233F", "Marine"], ["#17311E", "Mørk grønn"], ["#7A2E2E", "Rust"], ["#B5432E", "Tegl"]],
  };
  // Hver blomst i tegningene kan ha sin egen farge. Uten eget valg følger den trykket.
  const BLOMSTER = [["kosmos", "Kosmos"], ["knopp", "Knopp"], ["skabiosa", "Skabiosa"], ["blad-1", "Blad 1"], ["blad-2", "Blad 2"], ["erteblomst", "Erteblomst"], ["valmue", "Valmue"], ["revebjelle", "Revebjelle"], ["kosmos-2", "Kosmos 2"], ["saks", "Saks"], ["lovemunn", "Løvemunn"], ["valmue-2", "Valmue 2"], ["matrem", "Matrem"]];
  const BLANDET = { kosmos: "#1546BD", knopp: "#B5432E", skabiosa: "#7C3A5E", "blad-1": "#00662C", "blad-2": "#00662C", erteblomst: "#7C3A5E", valmue: "#B5432E", revebjelle: "#7C3A5E", "kosmos-2": "#1546BD", saks: "#3B1F33", lovemunn: "#B5432E", "valmue-2": "#1546BD", matrem: "#00662C" };
  // Utgangspunktet er det samme som står i blaatrykk.css.
  const STANDARD = { tittel: "Gloock", brod: "Manrope", logo: "", tekst: "#000000", tittelfarge: "#5E1A2B", trykk: "#1546BD", bunn: "#FFEDE0", knapp: "fylt", knappfarge: "", blomster: {} };
  // Knappene har en form (fylt, kontur eller hvit) og en farge. Uten egen farge følger de overskriftene.
  const KNAPPER = [["fylt", "Fylt"], ["kontur", "Bare kontur"], ["hvit", "Hvit"]];
  const NØKKEL = "bk-lek-5"; // nytt navn når utgangspunktet endres, så gamle lagrede valg ikke henger igjen
  const valg = { ...STANDARD, ...JSON.parse(localStorage.getItem(NØKKEL) || "{}") };
  valg.blomster = { ...valg.blomster };

  const hentet = new Set();
  const hent = ([navn, tillegg]) => {
    if (hentet.has(navn + tillegg)) return;
    hentet.add(navn + tillegg);
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${navn.replaceAll(" ", "+")}${tillegg}&display=swap`;
    document.head.append(l);
  };
  const bruk = () => {
    const t = TITLER.find(f => f[0] === valg.tittel) || TITLER[0], b = TEKSTER.find(f => f[0] === valg.brod) || TEKSTER[0];
    const l = TITLER.find(f => f[0] === valg.logo) || t;
    hent(t); hent(b); hent(l);
    const s = document.documentElement.style;
    s.setProperty("--serif", `"${t[0]}", ${t[2]}`);
    s.setProperty("--tittelvekt", t[3]);
    s.setProperty("--tittelspor", t[4]);
    s.setProperty("--sans", `"${b[0]}", ${b[2]}`);
    s.setProperty("--logofont", `"${l[0]}", ${l[2]}`);
    s.setProperty("--logovekt", l[3]);
    s.setProperty("--logospor", l[4]);
    s.setProperty("--logoskala", l[5] || 1);
    s.setProperty("--blekk", valg.tekst);
    s.setProperty("--tittelfarge", valg.tittelfarge || valg.tekst);
    s.setProperty("--trykk", valg.trykk);
    s.setProperty("--bunn", valg.bunn);
    s.setProperty("--knapp", valg.knappfarge || valg.tittelfarge || valg.tekst);
    document.documentElement.dataset.knapp = valg.knapp;
    for (const [id] of BLOMSTER) valg.blomster[id] ? s.setProperty(`--b-${id}`, valg.blomster[id]) : s.removeProperty(`--b-${id}`);
    localStorage.setItem(NØKKEL, JSON.stringify(valg));
    window.tilpassTittel?.();
  };

  const panel = document.createElement("aside");
  panel.id = "lek";
  panel.hidden = !new URLSearchParams(location.search).has("lek");
  panel.setAttribute("aria-label", "Lek med skrift og farger");
  const fargerad = (felt, navn, liste) => `<fieldset><legend>${navn}</legend><div class="lek-farger">
      ${liste.map(([kode, hva]) => `<button type="button" data-felt="${felt}" data-kode="${kode}" title="${hva}${kode ? " " + kode : ""}" aria-label="${navn}: ${hva}" style="background:${kode || "linear-gradient(135deg,#fff 50%,#999 50%)"}"></button>`).join("")}
      <label title="Velg selv"><input type="color" data-felt="${felt}" aria-label="${navn}: velg selv"></label></div></fieldset>`;
  const skriftrad = (felt, navn, liste) => `<fieldset><legend>${navn}</legend><div class="lek-skrift">
      <button type="button" data-bla="${felt}" data-d="-1" aria-label="Forrige ${navn.toLowerCase()}">‹</button>
      <select data-felt="${felt}" aria-label="${navn}">${liste.map(f => `<option value="${f[0]}">${f[0] || "Som overskriftene"}</option>`).join("")}</select>
      <button type="button" data-bla="${felt}" data-d="1" aria-label="Neste ${navn.toLowerCase()}">›</button></div></fieldset>`;
  const apent = innerWidth >= 900; // åpent fra start på stor skjerm, lukket på mobil
  panel.innerHTML = `<button type="button" class="lek-apne" aria-expanded="${apent}">Skrift og farger</button>
    <div class="lek-inn" ${apent ? "" : "hidden"}>
      ${skriftrad("tittel", "Overskrifter", TITLER)}
      ${skriftrad("brod", "Brødtekst", TEKSTER)}
      ${skriftrad("logo", "Logo", LOGOER)}
      ${fargerad("tekst", "Tekstfarge", FARGER.tekst)}
      ${fargerad("tittelfarge", "Farge på overskrifter", FARGER.tittel)}
      ${fargerad("trykk", "Trykket", FARGER.trykk)}
      <fieldset><legend>Blomstene hver for seg</legend>
        <div class="lek-blomster">${BLOMSTER.map(([id, navn]) => `<label><input type="color" data-blomst="${id}" aria-label="Farge på ${navn}"><span>${navn}</span></label>`).join("")}</div>
        <div class="lek-slutt"><button type="button" data-gjor="like">Alle som trykket</button><button type="button" data-gjor="blandet">Blandet</button></div>
      </fieldset>
      ${fargerad("bunn", "Bunnen", FARGER.bunn)}
      <fieldset><legend>Knapper</legend><div class="lek-knapp">${KNAPPER.map(([id, navn]) => `<label><input type="radio" name="lek-knapp" value="${id}"> ${navn}</label>`).join("")}</div></fieldset>
      ${fargerad("knappfarge", "Farge på knappene", FARGER.knapp)}
      <div class="lek-slutt"><button type="button" data-gjor="nullstill">Nullstill</button><button type="button" data-gjor="kopier" class="lek-mork">Kopier valgene</button></div>
      <output class="lek-ut"></output>
    </div>`;
  const stil = document.createElement("style");
  stil.textContent = `
    #lek { position: fixed; left: 14px; bottom: 14px; z-index: 50; width: 276px; font: 13px/1.35 system-ui, sans-serif; color: #111; letter-spacing: 0; }
    #lek * { box-sizing: border-box; font: inherit; color: inherit; letter-spacing: 0; }
    #lek .lek-apne { padding: 9px 14px; border: 0; border-radius: 999px; background: #111; color: #fff; font-weight: 600; cursor: pointer; }
    #lek .lek-inn { margin-top: 8px; padding: 12px; border-radius: 12px; background: #fff; box-shadow: 0 8px 30px rgba(0,0,0,.22); max-height: calc(100vh - 70px); overflow: auto; }
    #lek .lek-inn[hidden] { display: none; }
    #lek fieldset { border: 0; margin: 0 0 10px; padding: 0; min-width: 0; }
    #lek legend { padding: 0; margin-bottom: 4px; font-weight: 600; font-size: 12px; color: #555; }
    #lek .lek-skrift { display: grid; grid-template-columns: 30px 1fr 30px; gap: 4px; }
    #lek select, #lek .lek-skrift button, #lek .lek-slutt button { height: 30px; border: 1px solid #bbb; border-radius: 6px; background: #fff; cursor: pointer; }
    #lek select { padding: 0 6px; min-width: 0; }
    #lek .lek-farger { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
    #lek .lek-farger button { width: 24px; height: 24px; padding: 0; border: 1px solid rgba(0,0,0,.25); border-radius: 50%; cursor: pointer; }
    #lek .lek-farger button[aria-pressed="true"] { outline: 2px solid #111; outline-offset: 2px; }
    #lek .lek-farger label { display: inline-flex; }
    #lek input[type=color] { width: 30px; height: 26px; padding: 0; border: 1px solid #bbb; border-radius: 6px; background: #fff; cursor: pointer; }
    #lek .lek-blomster { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px 4px; margin-bottom: 6px; }
    #lek .lek-blomster label { display: flex; flex-direction: column; align-items: center; gap: 1px; font-size: 10px; color: #555; cursor: pointer; text-align: center; line-height: 1.15; }
    #lek .lek-blomster input { width: 100%; }
    #lek .lek-knapp { display: flex; flex-wrap: wrap; gap: 6px 14px; }
    #lek .lek-knapp label { display: flex; gap: 5px; align-items: center; cursor: pointer; }
    #lek .lek-slutt { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    #lek .lek-slutt .lek-mork { background: #111; color: #fff; border-color: #111; font-weight: 600; }
    #lek .lek-ut { display: block; margin-top: 8px; font-size: 12px; color: #555; white-space: pre-wrap; user-select: all; }
    #lek :focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
    .blomst.lek-pek { scale: 1.07; }
  `;
  document.head.append(stil);
  document.body.append(panel);

  const oppsummering = () => {
    const egne = BLOMSTER.filter(([id]) => valg.blomster[id]).map(([id, navn]) => `${navn} ${valg.blomster[id]}`);
    return `Overskrifter: ${valg.tittel}\nBrødtekst: ${valg.brod}\nLogo: ${valg.logo || "som overskriftene"}\nTekstfarge: ${valg.tekst}\nOverskrifter, farge: ${valg.tittelfarge || "som teksten"}\nTrykket: ${valg.trykk}\nBlomster med egen farge: ${egne.join(", ") || "ingen"}\nBunnen: ${valg.bunn}\nKnapper: ${(KNAPPER.find(k => k[0] === valg.knapp) || KNAPPER[0])[1].toLowerCase()}, farge ${valg.knappfarge || "som overskriftene"}`;
  };
  const vis = () => {
    panel.querySelectorAll("select").forEach(s => { s.value = valg[s.dataset.felt]; });
    panel.querySelectorAll(".lek-farger button").forEach(b => b.setAttribute("aria-pressed", String(valg[b.dataset.felt].toLowerCase() === b.dataset.kode.toLowerCase())));
    panel.querySelectorAll("input[type=color][data-felt]").forEach(i => { i.value = valg[i.dataset.felt] || valg.tekst; });
    panel.querySelectorAll("input[data-blomst]").forEach(i => { i.value = valg.blomster[i.dataset.blomst] || valg.trykk; });
    panel.querySelectorAll("input[type=radio]").forEach(r => { r.checked = r.value === valg.knapp; });
    panel.querySelector(".lek-ut").textContent = "";
  };
  const sett = (felt, verdi) => { valg[felt] = verdi; bruk(); vis(); };

  panel.addEventListener("click", async e => {
    const k = e.target.closest("button");
    if (!k) return;
    if (k.classList.contains("lek-apne")) { const inn = panel.querySelector(".lek-inn"); inn.hidden = !inn.hidden; k.setAttribute("aria-expanded", String(!inn.hidden)); return; }
    if (k.dataset.kode !== undefined) return sett(k.dataset.felt, k.dataset.kode);
    if (k.dataset.bla) { const liste = { tittel: TITLER, brod: TEKSTER, logo: LOGOER }[k.dataset.bla]; const i = liste.findIndex(f => f[0] === valg[k.dataset.bla]); return sett(k.dataset.bla, liste[(i + Number(k.dataset.d) + liste.length) % liste.length][0]); }
    if (k.dataset.gjor === "like") return sett("blomster", {});
    if (k.dataset.gjor === "blandet") return sett("blomster", { ...BLANDET });
    if (k.dataset.gjor === "nullstill") { Object.assign(valg, STANDARD, { blomster: {} }); bruk(); vis(); return; }
    if (k.dataset.gjor === "kopier") { const tekst = oppsummering(); const ut = panel.querySelector(".lek-ut"); ut.textContent = tekst; try { await navigator.clipboard.writeText(tekst); k.textContent = "Kopiert"; } catch { k.textContent = "Merk teksten under"; } setTimeout(() => { k.textContent = "Kopier valgene"; }, 2500); }
  });
  panel.addEventListener("input", e => {
    const f = e.target;
    if (f.dataset.blomst) { valg.blomster[f.dataset.blomst] = f.value; bruk(); }
    else if (f.matches("select, input[type=color]")) sett(f.dataset.felt, f.value);
    else if (f.matches("input[type=radio]")) sett("knapp", f.value);
  });
  // Pek på et fargefelt, så viser siden hvilken blomst det gjelder.
  const pek = (e, på) => { const id = e.target.closest?.("label")?.querySelector("[data-blomst]")?.dataset.blomst; if (id) document.querySelectorAll(`.b-${id}`).forEach(b => b.classList.toggle("lek-pek", på)); };
  panel.addEventListener("mouseover", e => pek(e, true));
  panel.addEventListener("mouseout", e => pek(e, false));

  bruk();
  vis();
}
