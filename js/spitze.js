// Spitze des Hauses: Staatssekretär/in und Minister/in.
// Mehrere Kennzahlen, Gesetzgebung in Stufen, Krisen, Affären, Personal.
import * as D from "./spitze-daten.js"

export const SP_MECHS = ["briefing", "presse", "auftritt", "anfrage", "vorhaben", "krise", "personal", "haushalt", "befragung", "koalition", "wahlkampf", "skandal", "kabinett"]
export const SP_META = {
  vorhaben: { label: "[GESETZ]", follow: "", doing: "bringt ein Gesetz auf den Weg" }, krise: { label: "[KRISE]", follow: "", doing: "managt eine Krise" },
  personal: { label: "[PERSONAL]", follow: "", doing: "besetzt eine Leitungsstelle" }, haushalt: { label: "[HAUSHALT]", follow: "", doing: "verhandelt mit dem Finanzministerium" },
  befragung: { label: "[BUNDESTAG]", follow: "", doing: "steht in der Regierungsbefragung" }, koalition: { label: "[KOALITION]", follow: "", doing: "sitzt im Koalitionsausschuss (3 Uhr nachts)" },
  wahlkampf: { label: "[WAHLKREIS]", follow: "", doing: "verteilt Kugelschreiber im Wahlkreis" }, skandal: { label: "[AFFÄRE]", follow: "", doing: "steht im Kreuzfeuer" },
  kabinett: { label: "[KABINETT]", follow: "", doing: "sitzt im Kabinett" },
}
const UNIQUE = ["haushalt", "koalition", "kabinett", "vorhaben", "krise", "skandal", "personal"]

export function createSpitze(A) {
  const { H, rnd, ri, shuffle, clamp, mmss } = A
  const fresh = () => ({ k: { chef: 60, presse: 60, parl: 50, geld: 50, haus: 55, koal: 60, umf: 40 }, hist: [], proj: null, nextProj: 0, gesetze: [], krise: null, krNext: 0, lastKrise: -1, sk: null, skNext: 0, al: [], port: "", sts: null, minCd: 0, termine: 0 })
  const S = fresh()
  let tn = 0, warn = {}, exiting = false, deskAt = 0
  const isMin = () => A.role() === "min"
  const isTop = () => A.role() === "st" || A.role() === "min"
  const now = () => Date.now()
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1)
  const stats = () => A.stats()

  /* ---------- Kennzahlen ---------- */
  const label = k => D.KENN[k] ? D.KENN[k][isMin() ? "min" : "st"] : k === "vp" ? "VP" : k === "an" ? "Ansehen" : k
  const tip = k => { const t = D.KENN[k]?.tip; return typeof t === "string" ? t : t?.[isMin() ? "min" : "st"] || "" }
  const add = (k, d) => { if (k in S.k) S.k[k] = clamp(S.k[k] + d, 0, 100) }
  const sumFx = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) if (v) o[k] = (o[k] || 0) + v; return o }
  function applyFx(fx) {
    for (const [k, v] of Object.entries(fx || {})) {
      if (!v) continue
      if (k in S.k) add(k, v); else if (k === "vp") A.addVP(v); else if (k === "an") A.adjust(v)
    }
  }
  const shown = fx => Object.entries(fx || {}).filter(([k, v]) => v && (k !== "umf" || isMin()) && k !== "koalBonus")
  const chips = fx => { const e = shown(fx); return e.length ? H`${e.map(([k, v]) => H`<span class="fx ${v > 0 ? "up" : "down"}">${label(k)} ${v > 0 ? "+" : ""}${Math.round(v)}</span>`)}` : H`<span class="fx">Keine erkennbaren Folgen</span>` }
  const fxText = fx => shown(fx).map(([k, v]) => `${label(k)} ${v > 0 ? "+" : ""}${Math.round(v)}`).join(" · ")

  /* ---------- Szenen: Entscheidungen mit Folgen ---------- */
  function scenes(t, el, gen, fin) {
    let i = 0, tm = null, dead = false
    const log = []
    const show = () => {
      if (dead) return
      const sc = gen(i, log)
      if (!sc) { if (fin) fin(log); A.complete(t); return }
      let opts = sc.o.filter(o => o && !o.hide)
      if (!sc.keep) opts = shuffle([...opts])
      el.innerHTML = H`${sc.kick ? H`<p class="px tiny">${sc.kick}</p>` : ""}${sc.h ? H`<p class="hint">${sc.h}</p>` : ""}${sc.info ? H`<div class="slip">${sc.info}</div>` : ""}<p class="phrase">${sc.p}</p>${sc.T ? H`<div class="ftimer"><i style="animation-duration:${sc.T}ms"></i></div>` : ""}<div class="pick" id="spo">${opts.map((o, k) => H`<button class="btn ghost" data-k="${k}">${o.t}${o.sub ? H`<small class="fxh">${o.sub}</small>` : ""}</button>`)}</div>${sc.n ? H`<p class="small">${sc.step || "Schritt"} ${i + 1}/${sc.n}</p>` : ""}`
      el.querySelector("#spo").onclick = e => { const b = e.target.closest("[data-k]"); if (b) choose(sc, opts[+b.dataset.k]) }
      if (sc.T) tm = setTimeout(() => choose(sc, sc.timeout || { t: "(Schweigen)", fx: { presse: -5 }, r: "Zu langsam. Das Protokoll vermerkt: „Keine Antwort.“" }), sc.T)
    }
    const choose = (sc, o) => {
      clearTimeout(tm); if (dead) return
      const res = typeof o.go === "function" ? o.go() || {} : {}
      const fx = sumFx(o.fx || {}, res.fx)
      const r = res.r ?? (typeof o.r === "function" ? o.r() : o.r) ?? ""
      applyFx(fx); log.push({ o, fx })
      const score = shown(fx).reduce((s, [k, v]) => s + v, 0)
      if (score >= 0) A.blip(720, .06); else A.bad()
      el.innerHTML = H`${sc.kick ? H`<p class="px tiny">${sc.kick}</p>` : ""}<p class="phrase">${sc.p}</p><p>Ihre Entscheidung: <b>${o.t}</b></p>${r ? H`<p>${r}</p>` : ""}<div class="fxrow">${chips(fx)}</div><div class="btns"><button class="btn red" id="spn">Weiter</button></div>`
      el.querySelector("#spn").onclick = () => { i++; show() }
      A.renderStatus()
    }
    show(); return () => { dead = true; clearTimeout(tm) }
  }

  /* ---------- Gesetzesvorhaben ---------- */
  function newProj() {
    const z = rnd(D.ZWECK), g = rnd(D.GEGENSTAND), zu = rnd(D.ZUSATZ)
    return { name: `Gesetz zur ${z[0]} ${g[0]}${zu ? " " + zu : ""}`, kurz: `${g[1]}${z[1]}G`, stage: 0, seiten: ri(8, 20), aufwand: ri(3, 14), ehrgeiz: 50, laender: 0, zug: [], koalBonus: 0, vote: 0, delay: 0, tries: 0, flags: {}, due: now() + 1500 }
  }
  function startProj(manual) {
    if (S.proj || !isTop()) return
    S.proj = newProj()
    const wer = isMin() ? "Die Regierungschefin" : "Die Ministerin"
    A.infoModal(manual ? "Leitungsvorlage" : isMin() ? "Kanzleramt" : "Ministerbüro", manual ? "Neues Gesetzesvorhaben" : `${wer} hat eine Idee`,
      `${S.proj.name} (${S.proj.kurz}). Der Weg: Referentenentwurf, Ressortabstimmung, Anhörung, Normenkontrollrat, Kabinett, drei Lesungen, Bundesrat. Jede Stufe erscheint im Terminkalender. Ihre Entscheidungen wirken bis zum Schluss nach.`, "An die Arbeit")
    A.save(); refreshDesk(true)
  }
  const fachSum = () => S.al.reduce((s, a) => s + (a?.name ? a.fach : 0), 0) + (S.sts?.name ? S.sts.fach : 0)
  function stageDone(p, advance) {
    const base = ri(22, 45) * 1000 * Math.max(.45, 1 - .05 * fachSum()) * (S.k.haus < 25 ? 1.5 : 1)
    if (advance) p.stage++
    p.due = now() + base + (p.delay || 0); p.delay = 0
    p.ehrgeiz = clamp(p.ehrgeiz, 0, 120); p.seiten = Math.max(1, p.seiten); p.aufwand = Math.max(0, p.aufwand)
    if (p.stage >= D.STAGES.length) finishLaw(p)
  }
  function finishLaw(p) {
    const gain = 250 + Math.round(Math.max(0, p.ehrgeiz) * 4) - p.tries * 40
    applyFx({ chef: 8, presse: p.ehrgeiz >= 50 ? 5 : -2, vp: gain })
    S.gesetze.push({ name: p.name, kurz: p.kurz, ehrgeiz: Math.round(p.ehrgeiz), seiten: p.seiten, g: !!p.flags.geschoent })
    if (S.gesetze.length > 12) S.gesetze.shift()
    const s = stats(); s.gesetze = (s.gesetze || 0) + 1
    S.proj = null; S.nextProj = now() + ri(80, 140) * 1000
    const urteil = p.ehrgeiz >= 70 ? "ein echter Wurf" : p.ehrgeiz >= 40 ? "solides Handwerk" : "vor allem ein Gesetz, das sich selbst regelt"
    A.infoModal("Bundesgesetzblatt", "Gesetz verkündet!", `Das ${p.kurz} ist in Kraft. ${p.seiten} Seiten, ${p.zug.length} Zugeständnisse, Erfüllungsaufwand ${p.aufwand} Mio. € jährlich. Fachpresse: „${urteil}“. +${gain} VP.`, "Füller zurück ins Etui")
    A.logBuch(`bringt das ${p.kurz} ins Bundesgesetzblatt`, gain); A.fanfare(); A.checkOrden()
  }
  const vb = (p, n) => shuffle([...D.VORBEHALTE]).slice(0, n).map(v => ({ v, r: rnd(D.RESSORTS) }))
  function stageScenes(p) {
    const st = p.stage, kick = n => `${p.kurz} · ${D.STAGES[st]}${n ? " · " + n : ""}`
    if (st === 0) return [
      { kick: kick("1/2"), keep: 1, p: `${isMin() ? "Sie wollen" : "Die Ministerin will"} das „${p.name}“. Wie ambitioniert wird der Entwurf?`, o: [
        { t: "Der große Wurf: alles neu, alles digital", fx: { chef: 5, haus: -6 }, go: () => { p.ehrgeiz += 30; p.seiten += 40; p.aufwand += 16 }, r: "Das Haus schiebt Nachtschichten. Der Entwurf hat jetzt ein Inhaltsverzeichnis für das Inhaltsverzeichnis." },
        { t: "Solides Handwerk", fx: { chef: 2 }, go: () => { p.ehrgeiz += 10; p.seiten += 12; p.aufwand += 6 }, r: "Ein ordentlicher Entwurf. Niemand ist begeistert, niemand empört." },
        { t: "Minimalinvasiv: nur die Überschrift ändern", fx: { haus: 5, chef: -3 }, go: () => { p.ehrgeiz -= 20; p.seiten += 1 }, r: "Der Entwurf besteht aus einer neuen Überschrift und einer Fußnote." }] },
      { kick: kick("2/2"), keep: 1, p: "Wie lange bekommen Länder und Verbände für ihre Stellungnahmen?", o: [
        { t: "Vier Wochen, wie es sich gehört", fx: { parl: 2 }, go: () => { p.delay += 15000 }, r: "Ordentlich. Und langsam." },
        { t: "48 Stunden, Freitagnachmittag", fx: { chef: 2 }, go: () => { p.flags.frist48 = true }, r: "Schnell ist es. Ob es gut ankommt, wird sich zeigen." },
        { t: "Sechs Monate, wir wollen niemanden überfordern", fx: { presse: -2, parl: 4 }, go: () => { p.delay += 40000; p.laender += 10 }, r: "Die Länder sind gerührt. Im Ministerbüro fragt man, ob das ein Scherz war." }] },
    ]
    if (st === 1) { const list = vb(p, S.k.koal < 40 ? 3 : 2); return list.map(({ v, r: ress }, k) => ({ kick: kick(`Vorbehalt ${k + 1}/${list.length}`), p: `${cap(ress)} ${v.d}`, o: [
      { t: "Zugeständnis machen", fx: { koal: 4 }, go: () => { p.zug.push(v.zug); p.ehrgeiz -= 6; p.seiten += 3 }, r: `Neu im Entwurf: ${v.zug}.` },
      { t: "Auf Arbeitsebene vertagen", fx: { haus: -3 }, go: () => { p.delay += 20000 }, r: "Eine Arbeitsgruppe wird gegründet. Sie tagt mittwochs, wenn niemand Urlaub hat." },
      { t: "Zur Leitungsebene eskalieren", go: () => Math.random() < .35 + S.k.chef / 200 ? { fx: { chef: 3, koal: -5 }, r: "Sie setzen sich durch. Das andere Ressort merkt sich das." } : { fx: { chef: -6, koal: -3 }, r: "Die Leitung findet, das hätte man auf Arbeitsebene klären müssen." } },
      { t: "Mit einer Protokollerklärung heilen", fx: { koal: 1, haus: -1 }, go: () => { p.seiten += 1 }, r: "Die Protokollerklärung ist länger als der Paragraf, um den es geht." }] })) }
    if (st === 2) {
      const vbd = rnd(D.VERBAENDE)
      const a = p.flags.frist48 ? { kick: kick("Verbände"), p: "Die Verbände beschweren sich über die Frist von 48 Stunden. Einer hat die Mail erst am Montag gelesen.", o: [
        { t: "Entschuldigen und Frist verlängern", fx: { presse: 3, chef: -2 }, go: () => { p.delay += 15000 }, r: "Die Verbände sind besänftigt. Die Ministerin weniger." },
        { t: "„Die Frist war angemessen.“", fx: { presse: -6, chef: 1 }, r: "Der Satz wird in drei Fachzeitschriften zitiert. Nicht freundlich." },
        { t: "Stellungnahmen trotzdem „sorgfältig auswerten“", fx: { presse: -2, haus: -2 }, r: "Das Referat liest 900 Seiten in einer Nacht." }] }
        : { kick: kick("Verbände"), p: `${vbd[0]} ${vbd[1]}.`, o: [
          { t: "Bedenken aufnehmen", fx: { presse: 3 }, go: () => { p.ehrgeiz -= 5; p.zug.push("Verbändeklausel") }, r: "Ein neuer Absatz regelt, dass alles bleibt, wie es war. Für die Verbände." },
          { t: "Freundlich zur Kenntnis nehmen", fx: { presse: -1 }, r: "Die Stellungnahme wird abgeheftet. Zwischen zwei anderen." },
          { t: "Lobbyeinfluss öffentlich anprangern", fx: { presse: 4, koal: -3 }, r: "Applaus im Feuilleton. Ein Anruf aus der Koalition." }] }
      const b = p.aufwand > 20 ? { kick: kick("Länder"), p: `Die Länder rechnen mit Mehrkosten von ${p.aufwand * 3} Mio. € und verlangen einen Ausgleich.`, o: [
        { t: "Der Bund zahlt", fx: { geld: -12 }, go: () => { p.laender += 25 }, r: "Die Länder sind zufrieden. Das Finanzministerium nicht." },
        { t: "Länderöffnungsklausel anbieten", go: () => { p.ehrgeiz -= 10; p.laender += 15 }, r: "Jedes Land darf es jetzt anders machen. Das nennt man Föderalismus." },
        { t: "Ablehnen: „Das ist Ihre Aufgabe.“", fx: { chef: 2 }, go: () => { p.laender -= 20 }, r: "Die Länder merken sich das. Bis zum Bundesrat." }] }
        : { kick: kick("Länder"), p: "Die Länder fordern eine Öffnungsklausel. Aus Prinzip.", o: [
          { t: "Gewähren", go: () => { p.ehrgeiz -= 5; p.laender += 12 }, r: "Prinzip gewahrt. Gesetz etwas dünner." },
          { t: "Ablehnen", go: () => { p.laender -= 10 }, r: "Die Länder schreiben einen Brief. Mit Durchschlag." },
          { t: "Einen Bund-Länder-Arbeitskreis gründen", fx: { haus: -2 }, go: () => { p.laender += 5; p.delay += 15000 }, r: "Der Arbeitskreis tagt. Er hat ein Logo." }] }
      return [a, b]
    }
    if (st === 3) { const oo = shuffle([...D.ONE_OUT]).slice(0, 3); return [
      { kick: kick("1/2"), p: `Der Normenkontrollrat prüft: Erfüllungsaufwand ${p.aufwand} Mio. € pro Jahr, ${p.seiten} Seiten.`, o: [
        { t: "Aufwand neu berechnen (sportlich)", fx: { chef: 2 }, go: () => { p.aufwand = Math.round(p.aufwand * .4); p.flags.geschoent = true }, r: "Auf dem Papier ist alles günstiger. Auf dem Papier." },
        { t: "Stellungnahme hinnehmen", go: () => p.aufwand > 20 ? { fx: { presse: -5 }, r: "„Teuer“, schreibt der Rat. Die Presse schreibt es ab." } : { fx: { presse: 2 }, r: "Der Rat ist zufrieden. Selten genug." } },
        { t: "Digitalcheck nachholen", fx: { haus: -4 }, go: () => { p.seiten += 6; p.ehrgeiz += 5; p.delay += 20000 }, r: "Ergebnis des Digitalchecks: Es gibt ein Fax. Es ist digital ausgedruckt." }] },
      { kick: kick("2/2"), p: "Der Rat fragt: Welche Regel fällt dafür weg (One in, one out)?", o: oo.map(([t, fx, r]) => ({ t, fx, r })) },
    ] }
    if (st === 4) {
      const a = S.k.koal + p.koalBonus < 45 ? { kick: kick("Vorlage"), p: "Der Koalitionspartner legt einen Leitungsvorbehalt ein. Die Vorlage hängt.", o: [
        { t: "Nachverhandeln", fx: { koal: 10 }, go: () => { p.ehrgeiz -= 8; p.zug.push("Koalitionsfriedensparagraf") }, r: "Ein Paragraf regelt jetzt, dass sich alle lieb haben." },
        { t: "Auf den Koalitionsvertrag verweisen", go: () => Math.random() < .5 ? { fx: { chef: 3 }, r: "Seite 87, Zeile 12. Der Partner gibt nach." } : { fx: { koal: -8 }, r: "Der Partner zitiert Seite 88. Sie verlieren." } },
        { t: "Von der Tagesordnung nehmen", fx: { chef: -5 }, go: () => { p.flags.vertagt = true }, r: "Nächste Woche ist auch noch ein Kabinett." }] }
        : { kick: kick("Vorlage"), p: "Das Kanzleramt wünscht redaktionelle Änderungen: 212 Kommata und ein Semikolon.", o: [
          { t: "Alle übernehmen", fx: { chef: 3, haus: -2 }, r: "Das Referat setzt 212 Kommata. Einzeln." },
          { t: "Nur das Semikolon", fx: { chef: -1, haus: 1 }, r: "Ein Kompromiss; immerhin." },
          { t: "„Kommata sind Ressorthoheit.“", fx: { chef: -4, presse: 1 }, r: "Ein Grundsatzstreit beginnt. Er wird in die Verwaltungsgeschichte eingehen." }] }
      const b = { kick: kick("Beschluss"), p: `Das Kabinett beschließt das ${p.kurz}. Welche Überschrift bekommt die Pressemitteilung?`, o: [
        { t: "„Großer Wurf für eine moderne Verwaltung“", go: () => p.ehrgeiz >= 60 ? { fx: { presse: 6 }, r: "Die Presse stimmt zu. Ausnahmsweise." } : { fx: { presse: -6 }, r: `Ein Kommentator zählt nach: ${p.seiten} Seiten, wenig Wurf.` } },
        { t: "„Ein guter Tag für die Verwaltung“", fx: { presse: 2 }, r: "Unverfänglich. Ein guter Tag für die Pressestelle." },
        { t: "„Kabinett beschließt Gesetz“ (sachlich, ohne Adjektive)", fx: { chef: 1 }, r: "Niemand liest es. Niemand regt sich auf." }] }
      return (i, log) => i === 0 ? a : i === 1 && !p.flags.vertagt ? b : null
    }
    if (st === 5) { const f = rnd(D.FRAKTIONEN.filter(x => x.typ === "opp")); return [
      { kick: kick("Rede"), p: `Plenarsaal. Sie haben 6 Minuten Redezeit für das ${p.kurz}.`, o: [
        { t: "Sachlich: Zahlen, Daten, Fakten", fx: { parl: 4 }, r: "Ein Drittel des Saals hört zu. Rekord." },
        { t: "Emotional: „Denken Sie an die Formulare!“", fx: { presse: 5, parl: -2 }, r: "Der Clip läuft abends in den Nachrichten." },
        { t: "Angriff auf die Opposition", fx: { koal: 3, parl: -6, presse: 2 }, r: "Die eigenen Reihen klopfen auf die Tische. Die anderen auch, aber anders." },
        { t: "Die ganze Redezeit über Kaffee reden", go: () => Math.random() < .5 ? { fx: { presse: 6, parl: 2 }, r: "Überraschend nahbar. Der Saal lacht mit Ihnen." } : { fx: { presse: -5, chef: -3 }, r: "Der Saal lacht über Sie." } }] },
      { kick: kick("Zwischenfrage"), p: `Die ${f.n} möchte eine Zwischenfrage stellen.`, o: [
        { t: "Zulassen", go: () => Math.random() < .45 + S.k.parl / 250 ? { fx: { parl: 4, presse: 3 }, r: "Sie kontern brillant. Applaus von ungewohnter Seite." } : { fx: { parl: -3, presse: -4 }, r: "Die Frage war besser als Ihre Antwort." } },
        { t: "Nicht zulassen", fx: { parl: -2 }, r: "Ein Raunen. Es wird protokolliert." },
        { t: "„Gern, nach der Rede.“ (Die Rede dauert bis zum Schluss.)", fx: { presse: 1, parl: -1 }, r: "Ein alter Trick. Er funktioniert noch." }] },
    ] }
    if (st === 6) return [{ kick: kick("Anhörung"), p: `Öffentliche Anhörung im Ausschuss. Geladen sind unter anderem ${rnd(D.SACHVERSTAENDIGE)} und ${rnd(D.SACHVERSTAENDIGE)}. Ergebnis: neun Meinungen.`, o: [
      { t: "Änderungsanträge der Opposition teilweise übernehmen", fx: { parl: 10, koal: -4 }, go: () => { p.ehrgeiz -= 3 }, r: "Die Opposition ist verwirrt, aber angetan." },
      { t: "Omnibus: fachfremde Änderung anhängen (Kantinenordnung)", fx: { chef: 4, presse: -5 }, go: () => { p.seiten += 12; p.flags.omnibus = true }, r: "Ihr Gesetz regelt jetzt auch die Soße zur Currywurst." },
      { t: "Alles unverändert durchwinken", fx: { parl: -6, koal: 3 }, r: "Ausschussvorsitz: „Dann halt so.“" }] }]
    if (st === 7) {
      let res = null
      const a = { kick: kick("Vorbereitung"), p: "2./3. Lesung. Es wird knapp. Was tun Sie vor der Abstimmung?", o: [
        { t: "Fraktionsdisziplin einfordern", fx: { koal: -3 }, go: () => { p.vote += 12 }, r: "Die Fraktionsführung zählt durch. Zweimal." },
        { t: "Auf Abweichler bei der Opposition hoffen", go: () => { p.vote += ri(-10, 18) }, r: "Hoffnung ist kein Verfahren. Aber manchmal ein Ergebnis." },
        { t: "Hammelsprung provozieren", go: () => { p.vote += ri(-6, 12) }, r: "Alle laufen durch die Türen. Einige durch die falsche." },
        { t: "Mit Kaffee und Keksen werben", fx: { geld: -2 }, go: () => { p.vote += 6 }, r: "Die Kekse sind weg. Die Stimmen hoffentlich da." }] }
      const b = () => {
        const sc = S.k.parl * .45 + S.k.koal * .35 + p.zug.length * 3 + p.koalBonus + p.vote + ri(-8, 8) - (p.ehrgeiz > 90 ? 8 : 0) + (A.has("fraktionsdraht") ? 10 : 0) + (S.sts?.name ? S.sts.fach * 2 : 0)
        const pass = sc >= 48, enth = ri(5, 30), diff = Math.max(3, Math.round(Math.abs(sc - 48) * 4) + ri(1, 9)), ja = Math.round((630 - enth + (pass ? diff : -diff)) / 2), nein = 630 - enth - ja
        res = pass
        return { kick: kick("Abstimmung"), keep: 1, p: `Abstimmungsergebnis: Ja ${ja}, Nein ${nein}, Enthaltungen ${enth}. ${pass ? "Das Gesetz ist angenommen!" : "Das Gesetz ist abgelehnt."}`, o: [
          pass ? { t: "Erleichtert lächeln", fx: { chef: 6, presse: 4 }, r: "Glückwünsche aus allen Richtungen. Auch aus unerwarteten." } : { t: "Zurück in den Ausschuss", fx: { chef: -8, presse: -6 }, go: () => { p.stage = 6; p.tries++; p.vote = 0 }, r: "Eine Niederlage im Plenum. Das Gesetz geht in eine Ehrenrunde." }] }
      }
      return (i) => i === 0 ? a : i === 1 ? b() : null
    }
    if (st === 8) {
      if (p.laender >= 0) return [{ kick: kick(), p: `Bundesrat, TOP ${ri(30, 80)}. Die Länder sind ${p.laender >= 15 ? "zufrieden" : "einverstanden"}. Der Punkt dauert vier Minuten.`, o: [
        { t: "Eine kurze Rede halten", fx: { presse: 1 }, r: "Kurz und schmerzlos." }, { t: "Rede zu Protokoll geben", fx: { haus: 1 }, r: "Das Protokoll freut sich." },
        { t: "Den Ländern ausführlich danken", fx: { parl: 1, chef: -1 }, r: "Die Länder fühlen sich gesehen. Die Ministerin schaut auf die Uhr." }] }]
      return [{ kick: kick("Vermittlungsausschuss"), p: "Der Bundesrat ruft den Vermittlungsausschuss an. Sitzung um 22 Uhr, Ende offen.", o: [
        { t: "Kompromiss: Öffnungsklausel für alle", go: () => { p.ehrgeiz -= 15; p.laender = 5 }, r: "Ein Kompromiss, mit dem niemand glücklich und alle einverstanden sind." },
        { t: "Hart bleiben", go: () => { if (Math.random() < .45) { p.laender = 1; return { fx: { chef: 4 }, r: "Die Länder knicken um 3 Uhr ein." } } p.flags.brFail = true; p.laender += 10; return { fx: { chef: -4 }, r: "Keine Einigung. Nächster Versuch nach der Sommerpause." } } },
        { t: "Den Ländern ein Bundesprogramm versprechen", fx: { geld: -15 }, go: () => { p.laender = 10 }, r: "Geld heilt viele föderale Wunden." }] }]
    }
    return [{ kick: kick(), keep: 1, p: `Das ${p.kurz} wird ausgefertigt und im Bundesgesetzblatt verkündet. ${p.seiten} Seiten, ${p.zug.length} Zugeständnisse, Erfüllungsaufwand ${p.aufwand} Mio. €.`, o: [
      { t: "Mit dem Füller unterschreiben und ihn verschenken", fx: { presse: 3 }, r: "Ein schönes Foto." }, { t: "Ein Foto mit dem Bundesgesetzblatt machen", fx: { presse: 2, haus: 1 }, r: "Das Bundesgesetzblatt war selten so fotogen." },
      { t: "Dem Haus eine Feierstunde spendieren", fx: { haus: 6, geld: -2 }, r: "Sekt (alkoholfrei) und Schnittchen. Das Haus ist gerührt." }] }]
  }
  function playVorhaben(t, el) {
    const p = S.proj
    if (!p) { el.innerHTML = H`<p class="phrase">Das Vorhaben wurde inzwischen erledigt oder eingestellt.</p>`; setTimeout(() => A.complete(t), 1200); return null }
    const sc = stageScenes(p), gen = typeof sc === "function" ? sc : i => sc[i]
    const stage0 = p.stage
    return scenes(t, el, gen, () => {
      if (p.flags.vertagt) { delete p.flags.vertagt; stageDone(p, false); return }
      if (p.flags.brFail) { delete p.flags.brFail; stageDone(p, false); return }
      if (p.stage !== stage0) { stageDone(p, false); return }
      stageDone(p, true)
    })
  }

  /* ---------- Krisen ---------- */
  function spawnKrise() {
    let i; do i = ri(0, D.KRISEN.length - 1); while (i === S.lastKrise && D.KRISEN.length > 1)
    S.lastKrise = i; S.krise = { i, lvl: 2, until: now() + 80000, used: [] }
    push("krise"); A.toast(`Eilmeldung: ${D.KRISEN[i].n}!`); A.blip(220, .3, "sawtooth")
  }
  function krEnd(win) {
    S.krise = null; S.krNext = now() + ri(150, 260) * 1000
    if (win) { const s = stats(); s.krisen = (s.krisen || 0) + 1 }
    A.inboxRemove(x => x.mech === "krise" && x.id !== A.curTask()?.id)
  }
  function playKrise(t, el) {
    const kr = S.krise
    if (!kr) { el.innerHTML = H`<p class="phrase">Die Krise hat sich erledigt. Von selbst.</p>`; setTimeout(() => A.complete(t), 1200); return null }
    const c = D.KRISEN[kr.i], hasAL = S.al.some(a => a?.name)
    const ids = shuffle(Object.keys(D.REAKT).filter(id => id !== "bock" || hasAL))
    const pickIds = [c.good[0], ...ids.filter(id => id !== c.good[0])].slice(0, 4)
    return scenes(t, el, i => i > 0 ? null : {
      kick: `Krisenstab · Stufe ${kr.lvl}/4`, p: `${c.n}: ${c.lv[clamp(kr.lvl - 1, 0, 3)]}`, info: `Wenn nichts passiert, eskaliert die Lage in ${mmss(kr.until - now())}.`,
      o: pickIds.map(id => ({ t: D.REAKT[id].t, fx: D.REAKT[id].fx, go: () => {
        const again = kr.used.includes(id); kr.used.push(id)
        let d = c.good.includes(id) ? (id === c.good[0] && !again ? -2 : -1) : c.bad.includes(id) ? 1 : Math.random() < .5 ? -1 : 1
        if (again && d < 0 && Math.random() < .5) d = 0
        let r = d < 0 ? "Die Lage entspannt sich." : d > 0 ? "Das hat es schlimmer gemacht." : "Wirkung: überschaubar. Man hat das schon einmal versucht."
        if (id === "bock") { const a = rnd(S.al.filter(x => x?.name)); r = `${a.name} (Abteilung ${a.abt}) wird entlassen. ${r}`; a.name = null; a.cd = now() + 20000 }
        kr.lvl += d
        if (kr.lvl <= 0) { krEnd(true); return { fx: { chef: 5, presse: 5, umf: 3, vp: 60 }, r: `${r} Die Krise ist überstanden. Ein Orden für den Krisenstab ist beantragt.` } }
        if (kr.lvl >= 4) { krEnd(false); return { fx: { chef: -10, presse: -12, umf: -5 }, r: `${r} Die Lage ist außer Kontrolle. Es gibt einen Untersuchungsausschuss.` } }
        kr.until = now() + 80000
        return { r: `${r} Stufe jetzt ${kr.lvl}/4. Der Krisenstab tagt weiter.` }
      } })),
    })
  }

  /* ---------- Affären ---------- */
  function spawnSk() {
    const s = stats(), pool = D.SKANDALE.filter(x => (x.id !== "aufwand" || S.gesetze.some(g => g.g)) && (x.id !== "plagiat" || s.ausbildung) && (x.id !== "wagen" || A.has("dienstwagen") || isMin()))
    const x = rnd(pool); S.sk = { id: x.id, n: x.n, round: 1, heat: ri(35, 50), salami: 0, rueck: false, due: 0 }
    push("skandal"); A.toast(`Eilmeldung: ${x.n}!`); A.blip(180, .3, "sawtooth")
  }
  function skOver() { S.sk = null; S.skNext = now() + ri(360, 600) * 1000 * (isMin() ? 1 : 1.6) }
  function playSkandal(t, el) {
    const sk = S.sk
    if (!sk) { el.innerHTML = H`<p class="phrase">Die Affäre ist vorbei. Die Karawane ist weitergezogen.</p>`; setTimeout(() => A.complete(t), 1200); return null }
    const x = D.SKANDALE.find(s => s.id === sk.id) || D.SKANDALE[0]
    let pre = ""
    if (sk.round > 1 && !sk.started) {
      sk.started = true
      if (sk.salami) { sk.heat += 7 * sk.salami; pre += "Neue Salamischeibe: Es kommt mehr ans Licht. " }
      if (sk.rueck && sk.heat > 50) { sk.heat += 18; pre += "Das volle Vertrauen wirkt. Leider so, wie es immer wirkt. " }
      if (A.has("spindoctor")) { sk.heat -= 8; pre += "Ihr Spin-Doctor dreht die Geschichte ein wenig. " }
      sk.heat = clamp(sk.heat, 0, 100)
    }
    const opts = shuffle([...D.SK_REAKT]).slice(0, 4)
    return scenes(t, el, i => i > 0 ? null : {
      kick: `Affäre · Runde ${sk.round}/4`, p: x.r[clamp(sk.round - 1, 0, 3)], info: `${pre}Hitze der Affäre: ${Math.round(sk.heat)} von 100. Ab 100 ist der Rücktritt unvermeidlich.`,
      o: opts.map(o => ({ t: o.t, go: () => {
        let fx = {}, r = ""
        if (o.id === "salami") { sk.heat -= 12; sk.salami++; r = "Für heute ist Ruhe. Für heute." }
        if (o.id === "transp") { sk.heat -= 30; fx = { chef: -6, umf: -2, presse: 3 }; r = "Alles liegt auf dem Tisch. Der Tisch ist voll." }
        if (o.id === "angriff") { const d = ri(-12, 22); sk.heat += d; fx = { parl: -4, koal: 2 }; r = d > 0 ? "Die Presse fühlt sich herausgefordert. Sie recherchiert jetzt erst richtig." : "Die Kampagnen-These verfängt. Erstaunlich." }
        if (o.id === "schweig") { const d = ri(-15, 15); sk.heat += d; r = d < 0 ? "Niemand fragt nach. Ein ruhiger Tag." : "Ihr Schweigen wird als Schuldeingeständnis gelesen." }
        if (o.id === "rueck") { sk.rueck = true; fx = { chef: 4 }; r = isMin() ? "Die Regierungschefin spricht Ihnen ihr volles Vertrauen aus. Erfahrene Beobachter werden nervös." : "Die Ministerin stellt sich vor Sie. Vorerst." }
        if (o.id === "sorry") { sk.heat -= 20; fx = { presse: 4, umf: 2, chef: -3 }; r = "Eine echte Entschuldigung. Die Hauptstadt ist verwirrt." }
        sk.heat = clamp(Math.round(sk.heat), 0, 100)
        if (sk.heat >= 100) { sk.lost = true; return { fx, r: `${r} Die Hitze ist nicht mehr auszuhalten.` } }
        if (sk.heat <= 15 || (sk.round >= 4 && sk.heat < 60)) { const s = stats(); s.teflon = (s.teflon || 0) + 1; skOver(); return { fx: sumFx(fx, { chef: 3, vp: 80 }), r: `${r} Die Karawane zieht weiter. Sie haben die Affäre überstanden.` } }
        if (sk.round >= 4) { sk.lost = true; return { fx, r: `${r} Nach vier Runden ist die Luft raus. Ihre auch.` } }
        sk.round++; sk.started = false; sk.due = now() + ri(30, 50) * 1000
        return { fx, r: `${r} Hitze jetzt ${sk.heat}. Fortsetzung folgt.` }
      } })),
    }, () => { if (S.sk?.lost) { const n = S.sk.n; skOver(); setTimeout(() => forcedExit(`Die Affäre „${n}“ war nicht mehr zu halten. Sie erklären Ihren Rücktritt, um Schaden vom Amt abzuwenden.`, true), 900) } })
  }

  /* ---------- Personal ---------- */
  const usedNames = () => new Set([...S.al.map(a => a?.name), S.sts?.name].filter(Boolean))
  function cand() { const u = usedNames(); return { name: rnd(D.ALNAMEN.filter(n => !u.has(n))) || rnd(D.ALNAMEN), fach: ri(1, 3), loy: ri(1, 3), eig: rnd(D.EIGEN) } }
  const fill = (slot, c) => Object.assign(slot, { name: c.name, fach: c.fach, loy: c.loy, eig: c.eig.t, cd: 0 })
  function initAL(filled) { S.al = D.ABT.map(([abt, n], k) => { const s = { abt, n, name: null, cd: 0 }; if (k < filled) fill(s, cand()); return s }) }
  const vacant = () => (isMin() && !S.sts?.name && !(S.sts?.cd > now())) ? "sts" : S.al.findIndex(a => !a.name && !(a.cd > now()))
  function playPersonal(t, el) {
    const v = vacant()
    if (v === -1) { el.innerHTML = H`<p class="phrase">Alle Stellen sind besetzt. Das Personalreferat ist ratlos.</p>`; setTimeout(() => A.complete(t), 1200); return null }
    const sts = v === "sts", slot = sts ? (S.sts ||= { abt: "StS", n: "Staatssekretär/in", name: null, cd: 0 }) : S.al[v]
    const cs = [cand(), cand(), cand()]
    return scenes(t, el, i => i > 0 ? null : {
      kick: "Personalentscheidung", keep: 1,
      p: sts ? "Sie brauchen eine Staatssekretärin oder einen Staatssekretär. Drei Namen liegen auf dem Tisch:" : `Die Leitung der Abteilung ${slot.abt} (${slot.n}) ist zu besetzen. Drei Bewerbungen liegen vor:`,
      o: [...cs.map(c => ({ t: `${c.name} · Fach ${"★".repeat(c.fach)}${"☆".repeat(3 - c.fach)} · Loyalität ${"★".repeat(c.loy)}${"☆".repeat(3 - c.loy)}`, sub: c.eig.t, fx: sumFx(c.eig.fx, c.fach === 3 ? { haus: 2 } : {}), go: () => { fill(slot, c) }, r: `${c.name} tritt das Amt an und ${c.eig.t}.${c.loy === 1 ? " Die Loyalität gilt als „situativ“." : ""}` })),
        { t: "Neu ausschreiben (dauert sechs Wochen)", fx: { haus: 2 }, go: () => { slot.cd = now() + 70000 }, r: "Die Ausschreibung läuft. Das Haus schätzt Verfahren." }],
    })
  }

  /* ---------- Haushalt, Koalition, Kabinett, Wahlkreis, Befragung ---------- */
  function playHaushalt(t, el) {
    const h = { ford: ri(8, 24) * 10, ang: 0, done: false }; h.ang = Math.round(h.ford * ri(30, 45) / 100)
    const round = i => ({ kick: `Chefgespräch · Runde ${i + 1}/3`, p: `Sie fordern ${h.ford} Mio. €. Das Finanzministerium bietet ${h.ang} Mio. €.`, o: [
      { t: "Auf die Bedeutung des Hauses pochen", go: () => { h.ang += Math.round(h.ford * .08) }, r: "Das Finanzministerium nickt. Es nickt viel." },
      { t: "Mit Rücktritt drohen", go: () => { if (Math.random() < .45) { h.ang += Math.round(h.ford * .3); return { r: "Das wirkt. Man bietet Ihnen Kekse an." } } h.ang -= Math.round(h.ford * .05); return { fx: { chef: -8 }, r: "Man nimmt Sie fast beim Wort. Die Kekse werden abgeräumt." } } },
      { t: "Globale Minderausgabe akzeptieren", fx: { haus: -6 }, go: () => { h.ang += Math.round(h.ford * .18) }, r: "Irgendwo wird irgendwann irgendetwas gespart. Niemand weiß, wo." },
      { t: "Sondervermögen vorschlagen", fx: { presse: -4, parl: -2 }, go: () => { h.ang += Math.round(h.ford * .25) }, r: "Ein Schattenhaushalt entsteht. Er ist sehr schattig." },
      { t: "Einigung jetzt", go: () => { h.done = true }, r: "Handschlag. Das Protokoll wird nachgereicht." }] })
    return scenes(t, el, (i) => {
      h.ang = clamp(h.ang, 0, h.ford)
      if (i < 3 && !h.done) return round(i)
      if (h.fin) return null
      h.fin = true
      const q = h.ang / h.ford, g = Math.round(q * 34 - 12)
      return { kick: "Ergebnis", keep: 1, p: `Einigung: ${h.ang} Mio. € statt ${h.ford} Mio. € (${Math.round(q * 100)} %).`, o: [{ t: q >= .8 ? "Triumphierend verkünden" : q >= .5 ? "Als Erfolg verkaufen" : "Tapfer lächeln", fx: { geld: g, chef: q >= .7 ? 3 : 0 }, r: q >= .8 ? "Das Haus feiert. Das Finanzministerium sucht den Fehler." : q >= .5 ? "„Ein gutes Ergebnis für alle Beteiligten.“ So steht es in der Pressemitteilung." : "Das Haushaltsreferat seufzt hörbar." }] }
    })
  }
  function playKoalition(t, el) {
    const fs = shuffle([...D.KOAL_FORD]).slice(0, 3), p = S.proj, uhr = ["22:40", "01:15", "03:50"]
    return scenes(t, el, i => i < 3 ? { kick: `Koalitionsausschuss · ${uhr[i]} Uhr`, n: 3, step: "Forderung", p: `Der Koalitionspartner fordert ${fs[i].d}.`, o: [
      { t: "Zustimmen", fx: { koal: 8, geld: -fs[i].g }, r: "Der Partner strahlt. Das Haushaltsreferat nicht." },
      { t: "Ablehnen", fx: { koal: -10, chef: 2 }, r: "Eisiges Schweigen. Jemand bestellt Pizza." },
      p ? { t: `Gegengeschäft: Zustimmung zum ${p.kurz}`, fx: { koal: 2 }, go: () => { p.koalBonus += 8 }, r: `Der Partner stimmt beim ${p.kurz} mit. Wahrscheinlich.` } : { t: "Einen Prüfauftrag erteilen", fx: { koal: 3, haus: -2 }, r: "Prüfaufträge sind die Währung der Nacht." },
      { t: "Auf nach der Sommerpause vertagen", fx: { koal: -3, chef: 1 }, r: "Die Sommerpause wird voll." }] }
      : i === 3 ? { kick: "Koalitionsausschuss · 04:12 Uhr", keep: 1, p: `Ergebnispapier: ${ri(28, 48)} Seiten, davon ${ri(20, 27)} Seiten Präambel.`, o: [{ t: "Gähnend unterschreiben", r: "Die Pressekonferenz ist um 9 Uhr. Sie lächeln trotzdem." }] } : null)
  }
  function playKabinett(t, el) {
    const tops = shuffle([...D.KAB_TOPS]).slice(0, 3)
    return scenes(t, el, i => i < 3 ? { kick: "Kabinettssitzung · Mittwoch, 9:30 Uhr", n: 3, step: "TOP", p: `${tops[i][0]} legt vor: ${tops[i][1]}.`, o: [
      { t: "Zustimmen", fx: { chef: 2, koal: 1 }, r: "Einstimmig. Wie immer." },
      { t: "Protokollerklärung abgeben", fx: { haus: 1, koal: -1 }, r: "Ihre Protokollerklärung wird protokolliert. Das war's." },
      { t: "Widersprechen", go: () => tops[i][2] ? { fx: { presse: 3, chef: -3 }, r: "Sie haben recht. Das Kanzleramt mag es trotzdem nicht." } : { fx: { chef: -6, koal: -3 }, r: "Das war eigentlich vernünftig. Peinlich." } }] } : null)
  }
  function playWahlkampf(t, el) {
    const p = S.proj, ruf = rnd(D.ZWISCHENRUFE)
    const sc = [
      { kick: "Wahlkreistermin · Stand aufbauen", p: "Was verteilen Sie am Stand?", o: [
        { t: "Kugelschreiber mit Ministeriumslogo", fx: { umf: 1 }, r: "Die Kugelschreiber sind nach 10 Minuten weg. Die Leute auch." },
        { t: "Gummibärchen", fx: { umf: 2, geld: -1 }, r: "Ein Kind fragt, ob Sie die Gummibärchen selbst gemacht haben." },
        p ? { t: `Faltblatt zum ${p.kurz}`, go: () => p.ehrgeiz >= 50 ? { fx: { umf: 3 }, r: "Die Leute lesen es. Freiwillig!" } : { fx: { umf: -1 }, r: "Das Faltblatt wird als Untersetzer benutzt." } } : { t: "Faltblatt „Ihre Verwaltung“", fx: { umf: 0 }, r: "Es regnet. Das Faltblatt schützt Köpfe." },
        { t: "Nichts, Haushaltsdisziplin", fx: { umf: -1, chef: 2 }, r: "Konsequent. Ein bisschen trist." }] },
      { kick: "Wahlkreistermin · Rede auf der Bierbank", p: "Ihr Kernsatz?", o: [
        { t: `„Wir machen das ${p ? p.kurz : "Formularwesen"} zum Exportschlager!“`, fx: { umf: 3, presse: -1 }, r: "Applaus. Was ein Exportschlager ist, fragt niemand." },
        { t: "„Mit mir gibt es keine Steuer auf Filterkaffee!“", fx: { umf: 2, geld: -2 }, r: "Eine Seniorin umarmt Sie." },
        { t: "„Ich verspreche nichts, was ich nicht halten kann. Also nichts.“", go: () => Math.random() < .5 ? { fx: { umf: 4, presse: 2 }, r: "Ehrlichkeit kommt an. Diesmal." } : { fx: { umf: -3 }, r: "Die Bierbank leert sich." } },
        { t: "„Ich danke den Beschäftigten im öffentlichen Dienst!“", fx: { umf: 1, haus: 4 }, r: "Im Haus wird der Clip weitergeleitet. Per Umlauf." }] },
      { kick: "Wahlkreistermin · Zwischenruf", p: `Jemand ruft: ${ruf}`, o: [
        { t: "„Ich kümmere mich persönlich darum!“", fx: { umf: 3, haus: -3 }, r: "Das Haus hat jetzt einen Vorgang mehr." },
        { t: "„Das ist Ländersache.“", fx: { umf: -3 }, r: "Technisch korrekt. Menschlich kühl." },
        { t: "Humorvoll kontern", go: () => Math.random() < .55 ? { fx: { umf: 4, presse: 2 }, r: "Der Marktplatz lacht. Mit Ihnen." } : { fx: { umf: -3, presse: -2 }, r: "Der Witz ist am nächsten Tag in der Zeitung. Ohne Kontext." } },
        { t: "Einen Kugelschreiber schenken", fx: { umf: 1 }, r: "Der Rufer ist besänftigt. Er hätte gern zwei." }] },
    ]
    return scenes(t, el, i => sc[i])
  }
  function topic() {
    const p = S.proj, kr = S.krise, sk = S.sk, L = []
    if (p) L.push({ q: rnd([`„Wann kommt eigentlich das ${p.kurz}?“`, `„Ist das ${p.kurz} mit ${p.seiten} Seiten nicht ein Bürokratiemonster?“`]), konkret: `„Das ${p.kurz} ist in der Phase ${D.STAGES[p.stage]}. Es kommt.“`, good: p.stage >= 3 && p.ehrgeiz >= 40 })
    if (kr) L.push({ q: `„Haben Sie die Lage beim Thema ${D.KRISEN[kr.i].n} im Griff?“`, konkret: `„Wir sind auf Stufe ${kr.lvl} von 4 und arbeiten mit Hochdruck.“`, good: kr.lvl <= 2, hot: true })
    if (sk) L.push({ q: `„Was sagen Sie zu den Vorwürfen in der ${sk.n}?“`, konkret: "„Ich habe Fehler gemacht und stehe dazu.“", good: sk.heat < 50, hot: true })
    if (S.k.geld < 35) L.push({ q: "„Stimmt es, dass Ihrem Haus das Geld ausgeht?“", konkret: `„Unser Spielraum liegt bei ${Math.round(S.k.geld)} Prozent. Das ist knapp.“`, good: false })
    if (S.gesetze.length) { const g = rnd(S.gesetze); L.push({ q: `„Hat das ${g.kurz} eigentlich irgendetwas gebracht?“`, konkret: `„Das ${g.kurz} wirkt. ${g.seiten} Seiten, jede einzelne wichtig.“`, good: g.ehrgeiz >= 50 }) }
    L.push({ q: rnd(D.PRESSE_ALLG), konkret: "„Gute Frage. Die Antwort ist kompliziert, aber ich versuche es.“", good: Math.random() < .5 })
    return rnd(L)
  }
  function playPresse(t, el) {
    const med = shuffle([...D.MEDIEN]), n = 3
    const qs = Array.from({ length: n }, (_, i) => ({ m: med[i], tp: topic() }))
    return scenes(t, el, i => {
      if (i >= n) return null
      const { m, tp } = qs[i], f = v => Math.round(v * m.m)
      const best = tp.hot ? "konkret" : tp.good ? "konkret" : "floskel"
      const sub = k => A.has("redenschreiber") && k === best ? "Empfehlung der Redenschreiberin" : ""
      return { kick: `Pressetermin · Frage ${i + 1}/${n}`, h: `Am Mikrofon: ${m.n}${m.m >= 1.3 ? " (große Reichweite)" : m.m <= .6 ? " (kleine Reichweite)" : ""}.`, p: tp.q, T: 14000, o: [
        { t: `„${rnd(D.FLOSKELN)}“`, sub: sub("floskel"), fx: { presse: tp.hot && !A.has("pressesprecher") ? f(-6) : f(2) }, r: tp.hot ? "Die Floskel fällt auf. Der Clip läuft in Dauerschleife." : "Unverfänglich. Keine Schlagzeile, kein Ärger." },
        { t: tp.konkret, sub: sub("konkret"), go: () => tp.good ? { fx: { presse: f(7) }, r: "Klar und konkret. Selbst die Kritiker nicken." } : { fx: { presse: f(-5), chef: -2 }, r: "Konkret, aber leider ein Eigentor. Der Faktencheck läuft schon." } },
        { t: `„${rnd(D.WITZE)}“`, go: () => Math.random() < .55 ? { fx: { presse: f(6) }, r: "Lacher im Saal. Der Satz wird zum Zitat des Tages." } : { fx: { presse: f(-7) }, r: "Niemand lacht. Außer einer Satiresendung, später." } },
        { t: `„${rnd(D.ANGRIFFE)}“`, fx: { presse: f(3), parl: -3, koal: -1 }, r: "Angriff ist die beste Verteidigung. Sagt man." }] }
    })
  }
  function playAnfrage(t, el) {
    const f = rnd(D.FRAKTIONEN.filter(x => x.typ !== "eigen")), q = `${f.n}: „Wie viele ${rnd(D.ANF_DING)} ${rnd(D.ANF_VERB)} das Ministerium seit ${ri(1990, 2024)}, und warum?“`
    const parts = [["Vorbemerkung", D.ANF_VOR], ["Kernantwort", D.ANF_KERN], ["Schlusssatz", D.ANF_SCHLUSS]]
    let nS = 0, kS = 0
    return scenes(t, el, i => {
      if (i < 3) return { kick: `Kleine Anfrage · ${parts[i][0]}`, n: 3, step: "Baustein", h: "Gesucht ist eine Antwort, die technisch korrekt ist. Wie viel sie verrät, entscheiden Sie.", p: q, o: parts[i][1].map(b => ({ t: b.t.replace("{zahl}", ri(3, 999)), go: () => { nS += b.n; kS += b.k }, r: "Baustein übernommen." })) }
      if (i === 3) {
        const leer = nS >= 5, klar = kS >= 4
        return { kick: "Kleine Anfrage · Ergebnis", keep: 1, p: leer ? "Technisch korrekt, inhaltlich leer." : klar ? "Erstaunlich konkret für eine Kleine Anfrage." : "Eine Antwort wie viele.", o: [
          leer ? { t: "Abzeichnen", fx: { chef: 4, parl: -3 }, r: "Die Leitung ist begeistert. Die Fragesteller nicht." }
            : klar ? { t: "Abzeichnen", fx: { parl: 5, presse: 3, chef: -4 }, go: () => { if (Math.random() < .6) setTimeout(() => push("anfrage", { prio: "Folgeanfrage" }), 4000) }, r: "Die Fragesteller freuen sich. Eine Folgeanfrage ist vermutlich schon unterwegs." }
              : { t: "Abzeichnen", fx: { parl: 1 }, r: "Sie wird abgeheftet und als Drucksache veröffentlicht. Gelesen wird sie nicht." }] }
      }
      return null
    })
  }
  function playBefragung(t, el) {
    const n = 4
    const qs = Array.from({ length: n }, () => ({ f: rnd(D.FRAKTIONEN), tp: topic() }))
    return scenes(t, el, i => {
      if (i >= n) return null
      const { f, tp } = qs[i]
      const o = f.typ === "opp" ? [
        { t: "Ausweichen mit einer Floskel", fx: { parl: -1, presse: -2 }, r: "Ein Raunen geht durch den Saal." },
        { t: "Konkret antworten", go: () => tp.good ? { fx: { parl: 5, presse: 3, umf: 1 }, r: "Präzise. Die Fragestellerin setzt sich verwirrt hin." } : { fx: { parl: -4, presse: -3 }, r: "Konkret, aber leider falsch. Der Faktencheck läuft schon." } },
        { t: "Gegenfrage stellen", fx: { presse: 2, parl: -4 }, r: "Die Präsidentin erinnert daran, wer hier fragt." },
        { t: "Schriftliche Beantwortung zusagen", fx: { parl: -2, haus: -2 }, r: "Das Referat freut sich auf die Arbeit." }]
        : f.typ === "koal" ? [
          { t: "Ausweichen", fx: { koal: -4 }, r: "Der Partner notiert sich das." },
          { t: "Konkret antworten", fx: { koal: 4, parl: 1 }, r: "Koalitionsfrieden, live im Fernsehen." },
          { t: "Dem Partner öffentlich danken", fx: { koal: 3, chef: -2 }, r: "Das Kanzleramt findet den Dank etwas zu herzlich." }]
          : [
            { t: "Ausführlich und dankbar antworten", fx: { chef: 2, presse: -2 }, r: "Sie reden sieben Minuten. Einige im Saal schlafen." },
            { t: "Kurz und knackig", fx: { parl: 2, presse: 1 }, r: "Endlich mal eine kurze Antwort. Applaus." },
            { t: "Die Steilvorlage für einen Angriff nutzen", fx: { presse: 3, koal: -2, parl: -2 }, r: "Ein Treffer. Der Partner findet ihn unnötig." }]
      return { kick: `Regierungsbefragung · Frage ${i + 1}/${n}`, h: `Es fragt: ${f.n}.`, p: tp.q, T: 13000, o }
    })
  }
  function playBriefing(t, el) {
    const p = S.proj, kr = S.krise, sf = []
    const alt3 = (v, xs) => [...new Set(xs.filter(x => x !== v))].slice(0, 2)
    if (p) sf.push(() => { const v = D.STAGES[p.stage]; return { k: `Stand ${p.kurz}`, q: `„Wo steht eigentlich das ${p.kurz}?“`, v, alt: alt3(v, shuffle([...D.STAGES])) } })
    if (p) sf.push(() => { const v = `${p.seiten} Seiten`; return { k: `Umfang ${p.kurz}`, q: `„Wie dick ist das ${p.kurz} inzwischen?“`, v, alt: alt3(v, [`${p.seiten + ri(3, 20)} Seiten`, `${Math.max(1, p.seiten - ri(2, 9))} Seiten`, `${p.seiten * 2} Seiten`]) } })
    if (kr) sf.push(() => { const v = `Stufe ${kr.lvl}`; return { k: "Krisenstufe", q: `„Wie ernst ist das mit ${D.KRISEN[kr.i].n}?“`, v, alt: alt3(v, ["Stufe 1", "Stufe 2", "Stufe 3"]) } })
    if (S.gesetze.length) sf.push(() => { const v = String(S.gesetze.length); return { k: "Verkündete Gesetze", q: "„Wie viele Gesetze haben wir eigentlich schon durchgebracht?“", v, alt: alt3(v, [String(S.gesetze.length + 1), String(S.gesetze.length + 2), String(Math.max(0, S.gesetze.length - 1))]) } })
    if (S.al.some(a => a.name)) sf.push(() => { const a = rnd(S.al.filter(x => x.name)), v = a.name; return { k: `Leitung Abt. ${a.abt}`, q: `„Wer leitet noch mal die Abteilung ${a.abt}?“`, v, alt: alt3(v, shuffle([...D.ALNAMEN])) } })
    let F = []
    const wer = isMin() ? "Die Regierungschefin" : "Die Ministerin"
    return A.choiceGame(t, el, () => { F = [...shuffle(sf).slice(0, 2), ...shuffle([...A.FAKTEN])].slice(0, 4).map(f => f()); return F.map(f => ({ h: isMin() ? "Morgenlage im Kanzleramt. Die Regierungschefin fragt:" : "Der Fahrstuhl fährt. Die Ministerin fragt:", p: f.q, r: "„Gut, dass Sie das wissen.“", o: [{ t: f.v }, ...f.alt.map(a => ({ t: a, why: `Falsch. ${wer} nennt die Zahl heute Abend im Fernsehen.` }))] })) },
      { T: 8000, maxErr: 1, pre: { btn: isMin() ? "Lage beginnt" : "Fahrstuhl fährt los", sec: 15, html: () => H`<p class="hint">${isMin() ? "Sie haben 15 Sekunden für die Lagemappe. Dann wird sie eingesammelt." : "Sie haben 15 Sekunden für den Sprechzettel. Dann steigt die Ministerin ein, und der Zettel bleibt draußen."}</p><div class="slip"><b>${isMin() ? "Lagemappe" : "Sprechzettel"}</b><ul>${F.map(f => H`<li>${f.k}: <b>${f.v}</b></li>`)}</ul></div>` },
        onOk: () => add("chef", 2), onBad: () => add("chef", -3) })
  }

  /* ---------- Kalender ---------- */
  function push(mech, extra = {}) { const t = A.makeTask(mech, extra); A.addTask(t); A.renderInbox() }
  function decorate(t) {
    const m = t.mech, min = isMin()
    const set = (title, ref, prio, vp) => Object.assign(t, { title, ref, prio, vp })
    if (m === "vorhaben") { const p = S.proj, st = t.stage ?? p?.stage ?? 0; set(`${p ? p.kurz : "Gesetz"}: ${D.STAGES[st] || "Verkündung"}`, "Leitungsstab", "Leitungssache", 140 + st * 12) }
    else if (m === "krise") { const kr = S.krise; set(kr ? `KRISE: ${D.KRISEN[kr.i].n} (Stufe ${kr.lvl}/4)` : "Krisenstab", "Lagezentrum", "EILT SEHR", 160) }
    else if (m === "skandal") { const sk = S.sk; set(sk ? `Affäre „${sk.n}“, Runde ${sk.round}/4` : "Affäre", "Pressestelle", "EILT SEHR", 150) }
    else if (m === "personal") { const v = vacant(); set(v === "sts" ? "Personalentscheidung: Staatssekretär/in" : v >= 0 ? `Personalentscheidung: Abteilungsleitung ${S.al[v].abt}` : "Personalentscheidung", "Personalreferat", "Leitungssache", 90) }
    else if (m === "haushalt") set(min ? "Kabinett: Haushaltsverhandlung mit dem Finanzministerium" : "Chefgespräch mit dem Finanzministerium", "Haushaltsreferat", "Leitungssache", 130)
    else if (m === "befragung") set("Regierungsbefragung im Bundestag (Mittwoch, 13 Uhr)", "Parlamentsreferat", "EILT SEHR", 150)
    else if (m === "koalition") set("Koalitionsausschuss (Beginn 20 Uhr, Ende offen)", "Kanzleramt", "Leitungssache", 160)
    else if (m === "wahlkampf") set(`Wahlkreistermin: ${rnd(D.ORTE)}`, "Wahlkreisbüro", "normal", 110)
    else if (m === "kabinett") set("Kabinettssitzung (Mittwoch, 9:30 Uhr)", "Kabinettsreferat", "Leitungssache", 120)
    else if (m === "briefing") set(min ? "Morgenlage im Kanzleramt" : "Die Ministerin im Fahrstuhl briefen (4 Stockwerke)", min ? "Kanzleramt" : "Ministerbüro", "Leitungssache", 110)
    else if (m === "presse") set(rnd(["Pressekonferenz zur Lage des Hauses", "Hintergrundgespräch mit der Hauptstadtpresse", "Interview im Frühstücksfernsehen", "Statement vor der Kamera (Treppe, Wind)"]), "Pressestelle", "EILT SEHR", 130)
    else if (m === "anfrage") set(t.prio === "Folgeanfrage" ? "Folgeanfrage zu Ihrer letzten Kleinen Anfrage" : "Kleine Anfrage aus dem Bundestag beantworten", "Parlamentsreferat", t.prio === "Folgeanfrage" ? "Folgeanfrage" : "Leitungssache", 100)
  }
  function pick() {
    const W = isMin() ? [["befragung", 2], ["presse", 2], ["kabinett", 2], ["koalition", 1], ["wahlkampf", 2], ["haushalt", 1], ["briefing", 1], ["auftritt", 1], ["anfrage", 1]]
      : [["briefing", 3], ["presse", 3], ["auftritt", 2], ["anfrage", 2], ["haushalt", 1]]
    const bag = W.filter(([m]) => !(UNIQUE.includes(m) && A.inboxHas(t => t.mech === m)) && A.inboxCount(t => t.mech === m) < 2).flatMap(([m, w]) => Array(w).fill(m))
    return rnd(bag.length ? bag : ["presse"])
  }
  function play(t, el) {
    const F = { vorhaben: playVorhaben, krise: playKrise, skandal: playSkandal, personal: playPersonal, haushalt: playHaushalt, koalition: playKoalition, kabinett: playKabinett, wahlkampf: playWahlkampf, presse: playPresse, anfrage: playAnfrage, befragung: playBefragung, briefing: playBriefing }[t.mech]
    return F ? F(t, el) : null
  }

  /* ---------- Rollenwechsel ---------- */
  function onBecome(kind) {
    const t = now()
    if (kind === "st") {
      const keep = S.gesetze
      Object.assign(S, fresh()); S.gesetze = keep
      initAL(3); S.krNext = t + ri(100, 150) * 1000; S.nextProj = t + 35000; S.skNext = t + ri(500, 700) * 1000
      A.infoModal("Ministerbüro", "Willkommen an der Spitze", "Ab jetzt zählen sechs Werte: das Vertrauen der Ministerin, Presse, Parlament, Koalition, Haushalt und die Stimmung im Haus. Gesetze, Krisen und Personalentscheidungen landen im Terminkalender. Wer ein Gesetz durchbringt und die Ministerin überzeugt, wird vielleicht selbst Minister/in.", "Ins 7. OG")
    } else {
      S.port = `${rnd(D.PORT_A)} und ${rnd(D.PORT_B)}`; S.k.chef = 60; S.k.umf = 40; S.k.koal = Math.max(S.k.koal, 55); S.k.presse = Math.max(S.k.presse, 55)
      S.sts = { abt: "StS", n: "Staatssekretär/in", name: null, cd: 0 }; S.hist = [40]; S.skNext = t + ri(200, 320) * 1000; S.krNext = Math.max(S.krNext, t + 90000)
      if (!S.al.length) initAL(3)
      const s = stats(); s.min = 1
      A.infoModal("Bundespräsidialamt", "Ernennungsurkunde", `Sie sind jetzt Bundesminister/in für ${S.port}. Neu: Umfragewerte, Kabinett, Koalitionsausschuss, Regierungsbefragung, Wahlkreistermine und Affären. Unter 8 % Zufriedenheit oder ohne Rückhalt im Kanzleramt ist es schnell vorbei.`, "Amtseid leisten")
      A.logBuch(`wird Bundesminister/in für ${S.port}`, 0)
    }
    exiting = false; warn = {}
  }
  function offerMin() {
    S.minCd = now() + 8 * 60000
    A.queueModal(() => {
      A.modal.innerHTML = H`<div class="card urkunde"><p class="px tiny">Kabinettsumbildung</p><h3 class="px">Ein eigenes Ministerium?</h3><p>Die Regierungschefin bildet ihr Kabinett um. Die Ministerin empfiehlt Sie als Nachfolge. Sie würden Bundesminister/in, mit eigenem Haus, eigenen Umfragewerten und eigenen Affären.</p><div class="pick"><button class="btn red" data-mn="1">Annehmen</button><button class="btn ghost" data-mn="0">Lieber Staatssekretär/in bleiben</button></div></div>`
      A.modal.onclick = e => { const b = e.target.closest("[data-mn]"); if (!b) return; A.nextModal(); if (b.dataset.mn === "1") A.becomeRole("min"); else S.minCd = now() + 6 * 60000 }
    })
  }
  function forcedExit(why, ruecktritt) {
    if (exiting) return; exiting = true
    if (ruecktritt) { const s = stats(); s.ruecktritt = (s.ruecktritt || 0) + 1 }
    A.logBuch(ruecktritt ? "tritt zurück" : "wird in den einstweiligen Ruhestand versetzt", 0)
    A.ruhestand(true, why)
  }
  function ruecktrittDialog() {
    const ERKL = ["um Schaden vom Amt abzuwenden", "um mehr Zeit mit meiner Familie und meiner Topfpflanze zu verbringen", "um mich neuen Herausforderungen in der freien Wirtschaft zu stellen", "weil ich das Fax nicht mehr hören kann"]
    A.queueModal(() => {
      A.modal.innerHTML = H`<div class="card panel"><h2>${isMin() ? "Rücktritt erklären" : "Um Entlassung bitten"}</h2><p>Sie verlassen das Amt, gehen in den Ruhestand und werden wie üblich reaktiviert (+1 Stern, VP beginnen bei null). Ihre Begründung:</p><div class="pick">${ERKL.map((e, k) => H`<button class="btn ghost" data-er="${k}">„Ich trete zurück, ${e}.“</button>`)}</div><button class="btn red" data-close="1">Doch nicht</button></div>`
      A.modal.onclick = e => {
        if (e.target.closest("[data-close]")) return A.nextModal()
        const b = e.target.closest("[data-er]"); if (!b) return
        A.nextModal(); forcedExit(`Sie erklären vor der Presse: „Ich trete zurück, ${ERKL[+b.dataset.er]}.“ Es gibt warme Worte und einen Blumenstrauß.`, true)
      }
    })
  }

  /* ---------- Schreibtisch ---------- */
  function curve() {
    const h = S.hist.length > 1 ? S.hist : [S.k.umf, S.k.umf]
    const pts = h.map((v, i) => `${Math.round(i / (h.length - 1) * 200)},${Math.round(60 - v / 100 * 60)}`).join(" ")
    return H`<div class="dbox"><b>Umfrage: Zufriedenheit mit Ihrer Amtsführung</b><svg class="curve" viewBox="0 0 200 60" preserveAspectRatio="none"><line x1="0" y1="55" x2="200" y2="55" stroke="#ff4d4d" stroke-dasharray="3 3"></line><polyline points="${pts}" fill="none" stroke="#9ef01a" stroke-width="2"></polyline></svg><p class="small">Aktuell ${Math.round(S.k.umf)} %. Rote Linie: 8 %.</p></div>`
  }
  function projBox(p) {
    return H`<div class="dbox"><b>${p.kurz}</b><p class="small">${p.name}</p><div class="stepper">${D.STAGES.map((s, i) => H`<span class="stp ${i < p.stage ? "ok" : i === p.stage ? "now" : ""}">${s}</span>`)}</div>
      <p class="small">${p.seiten} Seiten · Erfüllungsaufwand ${p.aufwand} Mio. € · Substanz ${Math.round(p.ehrgeiz)} · Länder ${p.laender >= 0 ? "+" : ""}${p.laender} · Zugeständnisse ${p.zug.length}${p.koalBonus ? ` · Koalitionszusage +${p.koalBonus}` : ""}</p>
      <p class="small">${p.due ? `Nächster Schritt (${D.STAGES[p.stage]}) in ${mmss(p.due - now())}` : `Nächster Schritt: ${D.STAGES[p.stage]} (im Terminkalender)`}</p></div>`
  }
  function meter(k) { const v = Math.round(S.k[k]); return H`<div class="kz ${v < 30 ? "low" : ""}" title="${tip(k)}"><span>${label(k)}</span><span class="abar"><i style="width:${v}%"></i></span><b>${v}</b></div>` }
  function desk(el) {
    if (!el) return
    const min = isMin(), keys = min ? ["chef", "umf", "presse", "parl", "koal", "geld", "haus"] : ["chef", "presse", "parl", "koal", "geld", "haus"]
    const p = S.proj, kr = S.krise, sk = S.sk
    const slots = [...(min ? [S.sts || { abt: "StS", n: "Staatssekretär/in", name: null }] : []), ...S.al]
    const tipp = kr ? "Eine Krise läuft. Wer zu lange wartet, lässt sie eskalieren." : sk ? "Eine Affäre läuft. Zu viel Hitze, und Sie müssen gehen." : !p ? "Ohne Gesetzesvorhaben wird es ruhig. Zu ruhig." : min ? "Halten Sie Umfrage und Kanzleramt im Blick. Unter 8 % wird es eng." : S.gesetze.length ? "Mit einem Gesetz im Rücken und dem Vertrauen der Ministerin (ab 55) kann ein Ministerium winken." : "Bringen Sie ein Gesetz durch, dann winkt vielleicht ein eigenes Ministerium."
    el.innerHTML = H`<div class="stbox desk"><p class="px tiny">${min ? `Bundesministerium für ${S.port}` : "Leitungsetage · 7. OG"}</p>
      <div class="kzgrid">${keys.map(meter)}</div>
      ${min ? curve() : ""}
      ${kr ? H`<div class="dbox alarm"><b>Krise: ${D.KRISEN[kr.i].n}</b><p class="small">Stufe ${kr.lvl}/4 · ${D.KRISEN[kr.i].lv[clamp(kr.lvl - 1, 0, 3)]}</p><p class="small">Eskaliert in ${mmss(kr.until - now())}</p></div>` : ""}
      ${sk ? H`<div class="dbox alarm"><b>Affäre: ${sk.n}</b><p class="small">Hitze <span class="abar rum"><i style="width:${Math.round(sk.heat)}%"></i></span> ${Math.round(sk.heat)} · Runde ${sk.round}/4</p></div>` : ""}
      ${p ? projBox(p) : H`<div class="dbox"><b>Kein Gesetzesvorhaben</b><p class="small">${S.nextProj > now() ? `Die nächste Idee aus der Leitung kommt in etwa ${mmss(S.nextProj - now())}. Oder Sie werden selbst aktiv.` : "Die Leitung wird bald unruhig."}</p><div class="btns"><button class="btn" id="spnew">Gesetzesvorhaben anstoßen</button></div></div>`}
      <div class="dbox"><b>${min ? "Leitungsebene" : "Abteilungsleitungen"}</b><ul class="allist">${slots.map(a => H`<li><span class="abt">${a.abt}</span>${a.name ? H`${a.name} <small>(Fach ${a.fach}, Loyalität ${a.loy}) ${a.eig}</small>` : H`<i>unbesetzt${a.cd > now() ? " (Ausschreibung läuft)" : ""}</i>`}</li>`)}</ul></div>
      ${S.gesetze.length ? H`<div class="dbox"><b>Gesetzessammlung (${S.gesetze.length})</b><ul class="allist">${S.gesetze.slice(-5).reverse().map(g => H`<li><b>${g.kurz}</b> <small>${g.name}</small></li>`)}</ul></div>` : ""}
      <p class="small">${tipp}</p>
      <div class="btns"><button class="btn ghost" id="sprt">${min ? "Rücktritt erklären" : "Um Entlassung bitten"}</button></div></div>`
    el.querySelector("#spnew")?.addEventListener("click", () => startProj(true))
    el.querySelector("#sprt")?.addEventListener("click", ruecktrittDialog)
    deskAt = now()
  }
  function refreshDesk(force) { if (A.activeId() || !isTop()) return; const el = A.ws(); if (!el || (!force && !el.querySelector(".desk"))) return; desk(el) }

  /* ---------- Takt ---------- */
  function tick() {
    if (!isTop() || exiting) return
    const t = now(), min = isMin(), k = S.k
    tn++
    add("presse", -(A.has("dienstwagen") ? .025 : .05) * (A.has("pressesprecher") ? .6 : 1))
    add("chef", -(min ? (S.sts?.name && S.sts.loy >= 2 ? .015 : .03) : .025))
    add("haus", -.012); k.parl += (50 - k.parl) * .002; if (min) add("koal", -.015)
    if (min) { const tgt = 18 + k.presse * .28 + k.koal * .12 + k.chef * .06 - (S.sk ? S.sk.heat * .15 : 0) - (S.krise ? S.krise.lvl * 2 : 0); k.umf = clamp(k.umf + (tgt - k.umf) * .012 + (Math.random() - .5) * .35, 0, 100) }
    if (min && tn % 15 === 0) { S.hist.push(Math.round(k.umf)); if (S.hist.length > 40) S.hist.shift() }
    const p = S.proj
    if (!p && t > S.nextProj && S.nextProj) startProj(false)
    if (p && p.due && t >= p.due && !A.inboxHas(x => x.mech === "vorhaben")) { p.due = 0; push("vorhaben", { stage: p.stage }); A.toast(`${p.kurz}: ${D.STAGES[p.stage]} steht an.`) }
    if (!S.krise && S.krNext && t > S.krNext) spawnKrise()
    const kr = S.krise
    if (kr && t > kr.until && A.curTask()?.mech !== "krise") {
      kr.lvl++; kr.until = t + 80000; applyFx({ presse: -5, chef: -3, umf: -2 })
      if (kr.lvl >= 4) { const n = D.KRISEN[kr.i].n; krEnd(false); applyFx({ chef: -6, presse: -6 }); A.infoModal("Lagezentrum", "Die Krise ist eskaliert", `${n}: ${D.KRISEN[kr.i].lv[3]} Niemand hat reagiert. Es gibt einen Untersuchungsausschuss.`, "Oh.") }
      else { A.toast(`Krise eskaliert: ${D.KRISEN[kr.i].lv[kr.lvl - 1]}`); A.inboxEach(x => { if (x.mech === "krise") decorate(x) }); A.renderInbox() }
    }
    if (S.krise && !A.inboxHas(x => x.mech === "krise")) push("krise")
    if (!S.sk && S.skNext && t > S.skNext) spawnSk()
    if (S.sk && S.sk.due && t >= S.sk.due && !A.inboxHas(x => x.mech === "skandal")) { S.sk.due = 0; push("skandal"); A.toast(`Die Affäre „${S.sk.n}“ geht weiter.`) }
    if (vacant() !== -1 && !A.inboxHas(x => x.mech === "personal")) push("personal")
    if (tn % 25 === 0) for (const a of S.al) if (a.name && (a.loy === 1 || k.haus < 25) && Math.random() < .1) { applyFx({ presse: -3, chef: -2 }); A.toast(`Durchstecherei: Ein interner Vermerk aus der Abteilung ${a.abt} steht in der Zeitung.`); break }
    if (tn % 90 === 0 && Math.random() < .5) A.toast(`Eilmeldung: ${rnd(D.EILMELDUNG)}`)
    for (const key of ["chef", "umf", "koal", "haus"]) { if ((key === "umf" || key === "koal") && !min) continue; if (k[key] < 25 && !warn[key]) { warn[key] = 1; A.toast(`Warnung: ${label(key)} nur noch bei ${Math.round(k[key])}.`) } else if (k[key] > 35) warn[key] = 0 }
    if (!min && k.chef < 12) forcedExit("Die Ministerin hat das Vertrauen in Sie verloren. Sie werden in den einstweiligen Ruhestand versetzt.")
    else if (min && (k.chef < 12 || k.umf < 8)) forcedExit(k.umf < 8 ? `Bei ${Math.round(k.umf)} % Zufriedenheit zieht die Regierungschefin die Reißleine. Sie werden entlassen und in den Ruhestand verabschiedet.` : "Die Regierungschefin bildet das Kabinett um. Ohne Sie. Sie dankt Ihnen für Ihre Verdienste.")
    if (tn % 30 === 0) A.save()
    if (t - deskAt > 4000) refreshDesk(false)
  }

  /* ---------- Speichern ---------- */
  function dump() { return JSON.parse(JSON.stringify({ ...S, k: Object.fromEntries(Object.entries(S.k).map(([a, b]) => [a, Math.round(b * 10) / 10])) })) }
  function load(d) {
    if (!d || typeof d !== "object") return
    try {
      const num = (v, a, b, def) => typeof v === "number" && isFinite(v) ? clamp(v, a, b) : def
      const str = (v, n) => typeof v === "string" ? v.slice(0, n) : ""
      if (d.k && typeof d.k === "object") for (const key of Object.keys(S.k)) S.k[key] = num(d.k[key], 0, 100, S.k[key])
      S.hist = Array.isArray(d.hist) ? d.hist.filter(x => typeof x === "number").slice(-40) : []
      for (const key of ["nextProj", "krNext", "skNext", "minCd"]) S[key] = num(d[key], 0, 1e15, 0)
      S.termine = num(d.termine, 0, 1e6, 0); S.lastKrise = num(d.lastKrise, -1, 99, -1); S.port = str(d.port, 120)
      S.gesetze = Array.isArray(d.gesetze) ? d.gesetze.filter(g => g && typeof g.kurz === "string").slice(-12).map(g => ({ name: str(g.name, 200), kurz: str(g.kurz, 30), ehrgeiz: num(g.ehrgeiz, 0, 120, 50), seiten: num(g.seiten, 1, 999, 10), g: !!g.g })) : []
      const p = d.proj
      S.proj = p && typeof p.kurz === "string" ? { name: str(p.name, 200), kurz: str(p.kurz, 30), stage: num(p.stage, 0, D.STAGES.length - 1, 0) | 0, seiten: num(p.seiten, 1, 999, 10), aufwand: num(p.aufwand, 0, 999, 5), ehrgeiz: num(p.ehrgeiz, 0, 120, 50), laender: num(p.laender, -99, 99, 0), zug: Array.isArray(p.zug) ? p.zug.filter(z => typeof z === "string").slice(0, 20).map(z => z.slice(0, 120)) : [], koalBonus: num(p.koalBonus, 0, 60, 0), vote: num(p.vote, -60, 60, 0), delay: num(p.delay, 0, 3e5, 0), tries: num(p.tries, 0, 20, 0), flags: p.flags && typeof p.flags === "object" ? { frist48: !!p.flags.frist48, geschoent: !!p.flags.geschoent, omnibus: !!p.flags.omnibus } : {}, due: num(p.due, 0, 1e15, now() + 5000) || now() + 5000 } : null
      const kr = d.krise
      S.krise = kr && typeof kr.i === "number" && D.KRISEN[kr.i] ? { i: kr.i, lvl: num(kr.lvl, 1, 3, 2), until: Math.max(num(kr.until, 0, 1e15, 0), now() + 40000), used: Array.isArray(kr.used) ? kr.used.filter(x => D.REAKT[x]).slice(0, 10) : [] } : null
      const sk = d.sk, skx = sk && D.SKANDALE.find(x => x.id === sk.id)
      S.sk = skx ? { id: skx.id, n: skx.n, round: num(sk.round, 1, 4, 1) | 0, heat: num(sk.heat, 0, 99, 40), salami: num(sk.salami, 0, 9, 0), rueck: !!sk.rueck, started: !!sk.started, due: num(sk.due, 0, 1e15, 0) } : null
      const slot = (a, abt, n) => ({ abt, n, name: a && typeof a.name === "string" ? a.name.slice(0, 40) : null, fach: num(a?.fach, 1, 3, 2), loy: num(a?.loy, 1, 3, 2), eig: str(a?.eig, 120), cd: num(a?.cd, 0, 1e15, 0) })
      S.al = D.ABT.map(([abt, n], i) => slot(Array.isArray(d.al) ? d.al[i] : null, abt, n))
      S.sts = d.sts ? slot(d.sts, "StS", "Staatssekretär/in") : null
      if (isTop() && !S.krNext) S.krNext = now() + 120000
      if (isTop() && !S.proj && !S.nextProj) S.nextProj = now() + 40000
    } catch (e) { console.warn("Spitze: Spielstand teilweise nicht lesbar", e) }
  }
  function ensure() {
    const t = now()
    if (!S.al.length) initAL(3)
    if (!S.krNext) S.krNext = t + 120000
    if (!S.proj && !S.nextProj) S.nextProj = t + 40000
    if (!S.skNext) S.skNext = t + ri(400, 600) * 1000
    if (isMin() && !S.port) S.port = `${rnd(D.PORT_A)} und ${rnd(D.PORT_B)}`
  }
  function reset() { const keep = S.gesetze; Object.assign(S, fresh()); S.gesetze = keep; exiting = false }
  function statusLine() { const k = S.k; return isMin() ? `Bundesminister/in für ${S.port} · Umfrage ${Math.round(k.umf)} % · Kanzleramt ${Math.round(k.chef)}` : `Staatssekretär/in · Ministerin ${Math.round(k.chef)} · Presse ${Math.round(k.presse)} · Parlament ${Math.round(k.parl)}` }
  function done(t) {
    if (!SP_MECHS.includes(t.mech)) return
    S.termine++; add("chef", 1)
    if (!isMin() && (S.gesetze.length >= 1 || S.termine >= 14) && S.k.chef >= 55 && now() > S.minCd && Math.random() < .35) setTimeout(offerMin, 1500)
  }

  return { get k() { return S.k }, get S() { return S }, add, applyFx, fxText, pick, decorate, play, desk, tick, dump, load, reset, ensure, onBecome, statusLine, done, isTopMech: m => SP_MECHS.includes(m) && !["briefing", "presse", "auftritt", "anfrage"].includes(m) }
}
