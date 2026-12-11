import { createSpitze, SP_MECHS, SP_META } from "./spitze.js"
const H = cartridge.html, $ = s => document.querySelector(s)
const rnd = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const clip = (s, n) => String(s || "").trim().slice(0, n), clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` }
const segs20 = () => H`${Array.from({ length: 20 }, () => H`<i></i>`)}`
const avg = arr => arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0
function sprite(rows, pal, s = 4) { const c = document.createElement("canvas"); c.width = Math.max(...rows.map(r => r.length)) * s; c.height = rows.length * s; const x = c.getContext("2d"); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i * s, j * s, s, s) } })); return c.toDataURL() }
const K = "#22223b"
const BEAMTER = ["...hhhhhh...","..hhhhhhhh..","..hssssssh..","..sggsggss..","..sggsggss..","..ssssssss..","..sssmmsss..","...ssssss...","..bbbtbbbb..",".bbbbtbbbbb.",".bbbbtbbbbb.",".bbbbtbbbbb."]
const bsp = (h, b, t, s = 4) => sprite(BEAMTER, { h, s: "#f1c27d", g: K, m: "#a0522d", b, t }, s)
const SPR = {
  beamter: bsp("#5c4033", "#6b7a8f", "#c1121f"),
  folder: sprite(["kkkkk.........","kyyyykkkkkkkk.","kyyyyyyyyyyyyk","kyywwwwwwwwyyk","kyywkkkkkkwyyk","kyyyyyyyyyyyyk","kkkkkkkkkkkkkk"], { k: K, y: "#e9c46a", w: "#fff8e7" }, 3),
  hour: sprite(["kkkkkkkk",".k....k.",".kssssk.","..kssk..","...kk...","..k..k..",".kssssk.","kkkkkkkk"], { k: "#9ef01a", s: "#e9c46a" }, 5),
  cup: sprite(["kkkkkkk...","kcccccckk.","kcccccck.k","kcccccckk.",".kccccck..","..kkkkk..."], { k: "#f2e8cf", c: "#8d5524" }, 3),
  eraser: sprite(["pppppppppp","pppppppppp","bbbbbbbbbb","bbbbbbbbbb"], { p: "#f4a3b5", b: "#3a6ea5" }, 4),
  clips: ["#cfd8dc", "#e63946", "#2a9d8f", "#f4d35e"].map(c => sprite(["..kkkk..",".k....k.",".k.kk.k.",".k.k..k.",".k.k..k.",".k.kk.k.",".k....k.","..kkkk.."], { k: c }, 4)),
}
const PEOPLE = [["#2d2d2d","#7d8597"],["#c9a227","#386641"],["#8b0000","#5e548e"],["#dddddd","#9c6644"],["#3d2b1f","#264653"]].map(([h, b]) => bsp(h, b, "#e9c46a", 3))
const VSPR = [["#5d4037","#1b5e20"],["#455a64","#7f0000"],["#6d4c41","#283593"]].map(([b, t]) => bsp("#e0e0e0", b, t))
$("#avatar").src = SPR.beamter; $("#cup").src = SPR.cup

let snd = true
try { snd = localStorage.getItem("abm-snd") !== "0" } catch {}
let ac, curTask = null
function blip(f = 220, d = .08, type = "square") { if (!snd) return; try { ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.value = .05; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d) } catch {} }
const fanfare = () => [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => blip(f, .14), k * 140))
const bad = () => { if (curTask) curTask.err = (curTask.err || 0) + 1; blip(80, .25, "sawtooth") }
function sndLabel() { $("#snd").textContent = "Ton: " + (snd ? "an" : "aus") }
sndLabel()
$("#snd").addEventListener("click", () => { snd = !snd; try { localStorage.setItem("abm-snd", snd ? "1" : "0") } catch {} sndLabel() })
$("#acc").addEventListener("click", () => cartridge.account())

/* ---------- Stammdaten ---------- */
const RAENGE = [[0,"A2","Amtsgehilfe/in"],[100,"A4","Amtsmeister/in"],[250,"A6","Sekretär/in"],[500,"A8","Hauptsekretär/in"],[850,"A9","Inspektor/in"],[1300,"A11","Amtmann/Amtfrau"],[1900,"A13","Regierungsrat/-rätin"],[2700,"A14","Oberregierungsrat/-rätin"],[3700,"A15","Regierungsdirektor/in"],[5000,"A16","Ministerialrat/-rätin"],[6600,"B3","Ministerialdirigent/in"],[8500,"B6","Ministerialdirektor/in"],[11000,"B11","Staatssekretär/in"]]
const rankFor = v => { let i = 0; RAENGE.forEach((r, j) => { if (v >= r[0]) i = j }); return i }
const BEHOERDEN = ["Bundesamt für Formularwesen", "Landesamt für Stempelkissenversorgung", "Ministerium für Vorgangsverwaltung", "Referat für Referatsangelegenheiten", "Oberste Behörde für untere Behörden", "Bundesanstalt für Wiedervorlage"]
const OBJ = ["Formular A38", "Antrag auf Antragstellung", "Umlaufmappe 7b", "Durchschlag des Durchschlags", "Aktenvermerk zum Aktenvermerk", "Hausmitteilung 12/1987", "Laufzettel Nr. 4711", "Inventarliste Topfpflanzen", "Faxprotokoll (Baujahr 1994)", "Urlaubsantrag für den Urlaubsantrag"]
const REF = ["Referat Z II 4", "Unterabteilung 3b", "Poststelle (Keller)", "Hausmeisterei", "Registratur Ost", "Referat für Mitzeichnungen", "Stabsstelle Stabsstellen"]
const UMLAUF_EXTRA = ["Personalrat", "Haushaltsreferat", "Kantinenausschuss", "Vorzimmer der Leitung"]
const GRUND = ["gem. § 17 Abs. 4 ABM-Verwaltungsordnung", "da der Vorgang sonst als nicht erledigt gilt", "wegen Dezemberfieber (Restmittel)", "auf Weisung des Referats für Weisungen", "weil es schon immer so gemacht wurde", "wegen eines Formfehlers im Formfehlerformular"]
const PHRASES = ["Ich bestätige hiermit, dass ich bestätige.", "Gelesen, verstanden, abgeheftet.", "Ohne Einwände, jedoch mit Bedenken.", "Nach Prüfung keine Prüfung erforderlich.", "Mitgezeichnet unter Vorbehalt der Mitzeichnung."]
const STEMPEL = ["EINGEGANGEN", "GEPRÜFT", "ERLEDIGT", "ZUR KENNTNIS", "WIEDERVORLAGE", "EILT"]
const FORMFELDER = ["Ich stelle diesen Antrag selbst.", "Ich stelle diesen Antrag nicht selbst.", "Der Antrag wird in Vertretung gestellt.", "Ich beantrage nichts.", "Zutreffendes wurde angekreuzt.", "Nichtzutreffendes wurde gestrichen.", "Dieses Feld bleibt frei.", "Ich bin zuständig.", "Ich bin nicht zuständig."]
const KOLLEGEN = ["Fr. Ablage", "Hr. Stempel", "Fr. Frist", "Hr. Vorgang", "Dr. Akte", "Fr. Umlauf", "Hr. Durchschlag"]
const NAMEN = [...KOLLEGEN, "Fr. Locher", "Hr. Heftklammer", "Fr. Paraphe", "Hr. Siegel", "Fr. Laufzettel"]
const FLURFUNK = ["Die Topfpflanze im 2. OG wurde umgestellt.", "Angeblich gibt es nächsten Monat neue Kugelschreiber. Blau.", "Hr. Stempel war gestern 4 Minuten zu früh da.", "Das Faxgerät im Keller soll schon zweimal gelächelt haben.", "Die neue Staatssekretärin soll den Fahrstuhl selbst bedienen."]
const FEUERQ = [
  { q: "Der Alarm ertönt. Was tun Sie zuerst?", a: [{ t: "Arbeit unterbrechen, Gebäude verlassen", ok: 1 }, { t: "Vorgang noch zu Ende bearbeiten", why: "Der Vorgang läuft nicht weg. Sie schon." }, { t: "Zuständigkeit prüfen", why: "Für Alarme sind alle zuständig." }] },
  { q: "Was nehmen Sie mit?", a: [{ t: "Nichts – nur mich selbst", ok: 1 }, { t: "Alle Akten", why: "Akten bleiben, Sie gehen." }, { t: "Die Kaffeemaschine", why: "Die kommt allein zurecht." }] },
  { q: "Wie verlassen Sie das 4. OG?", a: [{ t: "Über das Treppenhaus", ok: 1 }, { t: "Mit dem Aufzug", why: "Aufzüge sind im Brandfall tabu." }, { t: "Per Rohrpost", why: "Seit 1987 außer Betrieb." }] },
  { q: "Die Bürotür hinter Ihnen …", a: [{ t: "… schließe ich (nicht abschließen)", ok: 1 }, { t: "… bleibt offen", why: "Offene Türen helfen dem Rauch." }, { t: "… schließe ich doppelt ab", why: "Dann kommt die Feuerwehr schlecht rein." }] },
  { q: "Wohin gehen Sie?", a: [{ t: "Zum Sammelplatz", ok: 1 }, { t: "In die Kantine", why: "Nicht der Sammelplatz." }, { t: "Zurück an den Schreibtisch", why: "Genau das Gegenteil." }] },
]
const TEL = { l: "Hauptmenü", o: [
  { k: "1", l: "Formulare und Anträge", c: [{ k: "1", l: "Anträge auf Anträge", z: "Referat A1" }, { k: "2", l: "Formblätter", z: "Formblattstelle" }, { k: "3", l: "Faxe", z: "Faxstelle" }] },
  { k: "2", l: "Personal und Kantine", c: [{ k: "1", l: "Kantine", z: "Kantine" }, { k: "2", l: "Urlaub und Gleitzeit", z: "Personalstelle" }, { k: "3", l: "Pflanzen und Gebäude", z: "Hausmeisterei" }] },
  { k: "3", l: "Bürgeranliegen", c: [{ k: "1", l: "Parken", z: "Parkraumreferat" }, { k: "2", l: "Tiere", c: [{ k: "1", l: "Hunde", z: "Hundesteuerstelle" }, { k: "2", l: "alle anderen Tiere", z: "Referat für sonstige Tiere" }] }] },
  { k: "0", l: "die Vermittlung", z: "Vermittlung" }] }
const CALLERS = [{ t: "„Ich möchte meinen Dackel ummelden.“", z: "Hundesteuerstelle" }, { t: "„Wo ist mein Urlaubsantrag von 2019?“", z: "Personalstelle" }, { t: "„Gibt es heute Currywurst?“", z: "Kantine" }, { t: "„Ich brauche ein Formular für ein Formular.“", z: "Formblattstelle" }, { t: "„Mein Nachbar parkt seit 1998 auf meinem Platz.“", z: "Parkraumreferat" }, { t: "„Mein Leguan braucht eine Genehmigung.“", z: "Referat für sonstige Tiere" }, { t: "„Ihr Faxgerät antwortet nicht.“", z: "Faxstelle" }, { t: "„Die Pflanze im Foyer wirkt traurig.“", z: "Hausmeisterei" }, { t: "„Ich möchte einen Antrag auf Antragstellung stellen.“", z: "Referat A1" }]
const VET = [{ n: "Oberamtsrat Früher", s: "seit 1979 im Haus" }, { n: "Reg.-Dir. a. D. Damals", s: "reaktiviert, freiwillig" }, { n: "Amtsrätin Schonimmer", s: "hat das Faxgerät eingeweiht" }]
const ALT = ["Früher hatten wir für so etwas ein Formular. Heute haben wir drei.", "Zu meiner Zeit hat man noch mit Kohlepapier durchgeschlagen.", "Dieses Homeoffice, das ist doch nichts.", "Ich war ja schon hier, als das Faxgerät neu war.", "Papier ist geduldig.", "Wissen Sie, wie wir das 1987 gelöst haben? Gar nicht. Lief trotzdem.", "Diese Hausleitungen kommen und gehen. Ich bleibe.", "Wir hatten damals keine Ausbildung. Wir hatten Ordner."]
const LECTURE = ["Das ist ein weit verbreiteter Irrtum. Ich erkläre Ihnen das mal.", "Junger Mensch, das sehen Sie falsch. Setzen Sie sich.", "Das wurde 1994 schon mal versucht. Ich hole kurz den Ordner."]
const HOLD = ["Ach, eins noch …", "Warten Sie, das Beste kommt noch.", "Wo wollen Sie denn so schnell hin?"]
const CURRYL = ["Die Currywurst war früher auch besser.", "Früher gab es Currywurst sogar dienstags!"]
const PRIOS = ["niedrig", "normal", "normal", "eilt", "EILT SEHR", "Wiedervorlage"]
const BUZZPRIO = { "niedrig": "Nice-to-have", "normal": "Backlog", "eilt": "P1", "EILT SEHR": "P0 Blocker", "Wiedervorlage": "Retro-Item", "Leitungsauftrag": "Epic" }
const MECH = {
  stamp: { label: "[STEMPEL]", follow: "per Stempel bestätigen", doing: "stempelt" }, wait: { label: "[WARTEN]", follow: "bestätigen lassen", doing: "wartet" },
  sort: { label: "[ABLAGE]", follow: "ablegen", doing: "legt ab" }, count: { label: "[INVENTUR]", follow: "durch Klammerzählung belegen", doing: "zählt Büroklammern" },
  sign: { label: "[VERMERK]", follow: "schriftlich bestätigen", doing: "schreibt einen Vermerk" }, fax: { label: "[FAX]", follow: "per Fax melden", doing: "faxt" },
  copy: { label: "[KOPIERER]", follow: "kopieren", doing: "kämpft mit dem Kopierer" }, form: { label: "[FORMBLATT]", follow: "auf Formblatt Z-17 anzeigen", doing: "füllt Formblatt Z-17 aus" },
  umlauf: { label: "[UMLAUF]", follow: "per Umlauf zur Kenntnis geben", doing: "schickt eine Umlaufmappe herum" }, termin: { label: "[TERMIN]", follow: "in einer Besprechung erörtern", doing: "sucht einen Termin" },
  kaffee: { label: "[KAFFEE]", follow: "bei Kaffee würdigen", doing: "kocht Kaffee" }, post: { label: "[HAUSPOST]", follow: "per Hauspost bekanntgeben", doing: "schlendert mit der Hauspost" },
  faxsort: { label: "[FAXEINGANG]", follow: "quittieren lassen", doing: "sortiert Faxe" }, praezision: { label: "[SIEGEL]", follow: "beglaubigen", doing: "siegelt Urkunden" },
  schredder: { label: "[SCHREDDER]", follow: "vernichten", doing: "schreddert" }, telefon: { label: "[TELEFON]", follow: "telefonisch nachfassen", doing: "telefoniert" },
  reise: { label: "[REISEKOSTEN]", follow: "abrechnen", doing: "rechnet Reisekosten ab" }, memory: { label: "[DURCHSCHLÄGE]", follow: "mit Durchschlag dokumentieren", doing: "sucht Durchschläge" },
  video: { label: "[VIDEOCALL]", follow: "per Videocall abstimmen", doing: "ist im Call (stumm)" }, vpn: { label: "[VPN]", follow: "übers Behördennetz bestätigen", doing: "kämpft mit dem VPN" },
  runde: { label: "[KAFFEEECKE]", follow: "mit den Dienstältesten erörtern", doing: "hört in der Kaffeeecke zu" }, feuer: { label: "[ALARM]", follow: "", doing: "flieht vor dem Feueralarm" }, curry: { label: "[KANTINE]", follow: "", doing: "steht für Currywurst an" },
  briefing: { label: "[MINISTERIN]", follow: "", doing: "brieft die Ministerin im Fahrstuhl" }, presse: { label: "[PRESSE]", follow: "", doing: "gibt eine Pressekonferenz" },
  auftritt: { label: "[GRUSSWORT]", follow: "", doing: "hält ein Grußwort" }, anfrage: { label: "[PARLAMENT]", follow: "", doing: "beantwortet eine Kleine Anfrage" },
}
Object.assign(MECH, SP_META)
const MECHS = ["stamp", "stamp", "wait", "sort", "count", "sign", "fax", "copy", "form", "umlauf", "termin", "kaffee", "post", "faxsort", "praezision", "schredder", "telefon", "reise", "memory", "runde"]
const MECHS_HO = ["stamp", "sign", "form", "termin", "umlauf", "memory", "reise", "telefon", "wait", "praezision", "kaffee", "video", "video", "vpn", "runde"]
const MECHS_ST = ["briefing", "presse", "auftritt", "anfrage", "briefing", "presse"]
const HO_BLOCK = ["fax", "copy", "faxsort", "schredder", "post", "curry"]
const UMECHS = [...new Set([...MECHS, "video", "vpn"])]
const MINI = ["kaffee", "post", "faxsort", "feuer", "curry", "praezision", "schredder", "telefon", "reise", "memory", "video", "vpn", "runde", "briefing", "presse", "auftritt", "anfrage"]
for (const m of SP_MECHS) if (!MINI.includes(m)) MINI.push(m)
const NMAX = { stamp: 12, sort: 10, count: 19, copy: 15, umlauf: 8, post: 9, faxsort: 10, schredder: 15 }

/* ---------- Spitze des Hauses ---------- */
const zahl = (a, b) => { const v = ri(a, b); const alt = new Set(); while (alt.size < 2) { const x = rnd([v + ri(1, 9), Math.max(1, v - ri(1, 9)), v * 2]); if (x !== v) alt.add(x) } return { v: String(v), alt: [...alt].map(String) } }
const FAKTEN = [
  () => ({ k: "Faxgeräte im Haus", q: "„Wie viele Faxgeräte haben wir eigentlich noch?“", ...zahl(30, 90) }),
  () => ({ k: "Offene Vorgänge", q: "„Wie viele Vorgänge sind gerade offen?“", ...zahl(1000, 9999) }),
  () => ({ k: "Bearbeitungsdauer (Monate)", q: "„Wie lange dauert ein Antrag im Schnitt?“", ...zahl(9, 30) }),
  () => ({ k: "Topfpflanzen (lebend)", q: "„Wie viele Topfpflanzen leben noch?“", ...zahl(3, 25) }),
  () => ({ k: "Umlaufmappen unterwegs", q: "„Wie viele Umlaufmappen sind gerade unterwegs?“", ...zahl(40, 400) }),
  () => ({ k: "Kaffeeecken", q: "„Wie viele Kaffeeecken hat das Haus?“", ...zahl(4, 19) }),
]
const PRESSE = [
  { p: "„Warum dauert ein Antrag bei Ihnen 14 Monate?“", o: [{ t: "Gründlichkeit ist bei uns kein Zufall, sondern Verfahren." }, { t: "Weil die Umlaufmappe verschollen ist.", why: "Ehrlich. Zu ehrlich. Seite 1." }, { t: "Das weiß ehrlich gesagt niemand.", why: "Das Zitat läuft heute Abend in jeder Satiresendung." }] },
  { p: "„Was hat die neue Kaffeemaschine gekostet?“", o: [{ t: "Die Beschaffung erfolgte haushaltsrechtlich einwandfrei." }, { t: "Weniger als die alte. Pro Tasse.", why: "Die Rechnung wird nachgerechnet. Öffentlich." }, { t: "Kein Kommentar, aber sie ist wirklich gut.", why: "Ein Kaffee-Skandal ist geboren." }] },
  { p: "„Ist die Hausleitung zerstritten?“", o: [{ t: "Wir arbeiten vertrauensvoll und ergebnisorientiert zusammen." }, { t: "Nur dienstags.", why: "Der Satz geht viral." }, { t: "Fragen Sie den Flurfunk.", why: "Der Flurfunk gibt Interviews." }] },
  { p: "„Wann wird Ihre Behörde endlich digital?“", o: [{ t: "Wir sind auf einem sehr guten Weg." }, { t: "2041, laut Übergangsregelung.", why: "Schlagzeile: „Behörde plant Digitalisierung für 2041“." }, { t: "Wir haben jetzt ein zweites Faxgerät.", why: "Die Pressestelle seufzt hörbar." }] },
  { p: "„Wie viele Menschen arbeiten bei Ihnen eigentlich?“", o: [{ t: "Genau so viele, wie der Stellenplan vorsieht." }, { t: "Etwa die Hälfte.", why: "Ein Klassiker. Er steht morgen in jeder Zeitung." }, { t: "Das müsste ich nachzählen lassen.", why: "Die Inventur wird live übertragen." }] },
  { p: "„Wurde die Weihnachtsfeier aus Restmitteln bezahlt?“", o: [{ t: "Dazu äußere ich mich nicht, das ist ein laufendes Verfahren." }, { t: "Nur der Glühwein.", why: "Glühwein-Gate beginnt." }, { t: "Dezemberfieber ist kein Straftatbestand.", why: "Der Rechnungshof notiert mit." }] },
  { p: "„Gibt es bei Ihnen Homeoffice?“", o: [{ t: "Wir setzen auf flexible, bedarfsgerechte Arbeitsmodelle." }, { t: "Ja, aber nur mit Kartoffel-Filter.", why: "Das Kartoffel-Foto taucht auf." }, { t: "Nur freitags, außer freitags.", why: "Niemand versteht es, alle zitieren es." }] },
  { p: "„Haben Sie selbst je einen Vorgang bearbeitet?“", o: [{ t: "Ich habe in meiner Laufbahn jede Station durchlaufen, inklusive Kaffeeecke." }, { t: "Dafür habe ich Leute.", why: "Der Satz wird zum Meme." }, { t: "Was genau ist ein Vorgang?", why: "Stille. Dann Blitzlichtgewitter." }] },
]
const ANLASS = ["die Eröffnung des neuen Faxzentrums", "den Spatenstich für das Aktenarchiv Nord", "das Jubiläum „50 Jahre Formular A38“", "die Einweihung der renovierten Kaffeeecke"]
const GRUSS = a => [
  { h: "Grußwort, Teil 1: Anrede", p: `Anlass: ${a}. Wie beginnen Sie?`, o: [{ t: "Sehr geehrte Damen und Herren, liebe Gäste," }, { t: "Hallo Leute!", why: "Etwas zu locker. Die Bürgermeisterin hebt eine Augenbraue." }, { t: "Sehr geehrte Presse, die anderen auch,", why: "Die anderen fühlen sich mitgemeint, aber nicht gemeint." }] },
  { h: "Teil 2: Einstieg", p: "Wie steigen Sie ein?", o: [{ t: `Es ist mir eine große Freude, heute ${a} zu begleiten.` }, { t: "Ich wurde kurzfristig gebeten, etwas zu sagen. Ich weiß nicht genau, wozu.", why: "Ehrlich, aber unglücklich." }, { t: "Bevor ich beginne: Wo ist das Buffet?", why: "Das Buffet ist noch zu. Peinlich." }] },
  { h: "Teil 3: Kernbotschaft", p: "Ihre Kernbotschaft:", o: [{ t: "Dies ist ein Meilenstein für eine moderne, bürgernahe Verwaltung." }, { t: "Ehrlich gesagt hätten wir das Geld auch für Kaffee ausgeben können.", why: "Der Satz landet im Lokalteil. Auf Seite 1." }, { t: "Früher war alles besser, sagen zumindest unsere Dienstältesten.", why: "Die Dienstältesten nicken. Alle anderen nicht." }] },
  { h: "Teil 4: Schluss", p: "Wie schließen Sie?", o: [{ t: "Ich danke allen Beteiligten und wünsche gutes Gelingen!" }, { t: "So, das war's. Das Buffet ist eröffnet.", why: "Begeisterter Applaus. Für das Buffet." }, { t: "Fragen bitte schriftlich, in dreifacher Ausfertigung.", why: "Die Fragen kommen. In dreifacher Ausfertigung." }] },
  { h: "Feierlicher Moment", p: "Man reicht Ihnen die Schere. Was schneiden Sie durch?", o: [{ t: "Das rote Band" }, { t: "Das Mikrofonkabel", why: "Der Rest der Veranstaltung findet ohne Ton statt." }, { t: "Die Krawatte des Bürgermeisters", why: "Er nimmt es sportlich. Die Presse auch." }] },
]
const ANFRAGEN = [
  { p: "Frage 1: „Wie viele Faxgeräte betreibt das Ministerium?“", o: [{ t: "Dem Ministerium liegen hierzu keine Erkenntnisse im Sinne der Fragestellung vor." }, { t: "47, davon drei im Keller.", why: "Zu konkret. Eine Anschlussanfrage folgt." }, { t: "Das geht Sie nichts an.", why: "Rüge des Präsidiums." }] },
  { p: "„Welche Kosten entstanden durch verschollene Umlaufmappen?“", o: [{ t: "Eine statistische Erfassung im Sinne der Fragestellung erfolgt nicht." }, { t: "Rund 4,2 Millionen, geschätzt.", why: "Der Haushaltsausschuss möchte das genauer wissen." }, { t: "Keine, sie sind ja nicht weg, nur woanders.", why: "Philosophisch. Aber protokolliert." }] },
  { p: "„Wann wurde zuletzt ein Antrag innerhalb eines Jahres bearbeitet?“", o: [{ t: "Auf die Antwort zu Frage 1 wird verwiesen." }, { t: "1996.", why: "Untersuchungsausschuss in Vorbereitung." }, { t: "Das wird gerade geprüft.", why: "Die Opposition fragt, seit wann." }] },
  { p: "„Wie viele Kaffeeecken unterhält das Ministerium?“", o: [{ t: "Die Beantwortung würde einen unverhältnismäßigen Verwaltungsaufwand erfordern." }, { t: "Elf. Plus eine inoffizielle.", why: "Die inoffizielle wird jetzt offiziell geprüft." }, { t: "Zu wenige.", why: "Eine Petition entsteht." }] },
  { p: "„Plant das Ministerium die Abschaffung des Faxes?“", o: [{ t: "Die Meinungsbildung ist noch nicht abgeschlossen." }, { t: "Nur über unsere Leiche.", why: "Zitat des Tages." }, { t: "Ja, ab 2041.", why: "Die Faxlobby ist alarmiert." }] },
]

/* ---------- Ausbildung ---------- */
const LAUFBAHN = [
  { n: "Einfacher Dienst", kurz: "e. D.", start: 0, st: 2, quiz: 4, exam: 2, d: "1 Jahr. Start in A2." },
  { n: "Mittlerer Dienst", kurz: "m. D.", start: 2, st: 3, quiz: 5, exam: 3, d: "2 Jahre. Start in A6." },
  { n: "Gehobener Dienst", kurz: "g. D.", start: 4, st: 4, quiz: 6, exam: 4, d: "3 Jahre Verwaltungshochschule. Start in A9." },
  { n: "Höherer Dienst", kurz: "h. D.", start: 6, st: 5, quiz: 8, exam: 5, d: "Referendariat mit Hospitation in allen Kaffeeecken. Start in A13." },
]
const STATIONEN = [{ n: "Registratur", m: ["sort", "memory"] }, { n: "Poststelle", m: ["post", "faxsort"] }, { n: "Kopierraum", m: ["copy", "stamp"] }, { n: "Telefonzentrale", m: ["telefon", "fax"] }, { n: "Kaffeeecke (Praxisphase Zuhören)", m: ["runde", "kaffee"] }, { n: "Haushalt & Reisekosten", m: ["reise", "count"] }, { n: "Rechtsabteilung", m: ["form", "sign"] }]
const EXAM_POOL = ["count", "faxsort", "schredder", "telefon", "reise", "memory", "runde", "sort", "copy", "termin", "form", "fax"]
const QUIZ = [
  { q: "Was ist eine Wiedervorlage?", a: ["Ein Vorgang, der zu einem festgelegten Termin erneut vorgelegt wird", "Eine Vorlage für Wiedervorlagen", "Ein Stapel, der wieder vorne liegt", "Ein Vorgang, der von selbst zurückkommt"] },
  { q: "Was bedeutet „i. A.“ vor einer Unterschrift?", a: ["Im Auftrag", "Im Allgemeinen", "Ich auch", "Irgendwann anders"] },
  { q: "Was bedeutet „z. K.“?", a: ["Zur Kenntnis", "Zum Kaffee", "Zurück zur Kantine", "Zweiter Kopierer"] },
  { q: "In welcher Farbe zeichnet traditionell die Leitung ab?", a: ["Grün", "Rot", "Gold", "Bleistift (radierbar)"] },
  { q: "Was ist eine Mitzeichnung?", a: ["Zustimmung beteiligter Stellen durch Abzeichnen", "Gemeinsames Malen in der Mittagspause", "Unterschrift mit beiden Händen", "Gruppenfoto fürs Organigramm"] },
  { q: "Wer ist für die Topfpflanze auf dem Flur zuständig?", a: ["Das ist seit 1998 ungeklärt", "Die Hausmeisterei", "Der Personalrat", "Die Topfpflanze selbst"] },
  { q: "Wie viele Löffel Kaffeepulver für 6 Tassen (DA-K 3)?", a: ["7", "6", "12", "Bis der Löffel steht"] },
  { q: "Was ist das „Dezemberfieber“?", a: ["Ausgeben übriger Haushaltsmittel zum Jahresende", "Grippewelle im Dezember", "Planung der Weihnachtsfeier", "Heizung auf Stufe 5"] },
  { q: "Was tun Sie, wenn Sie nicht zuständig sind?", a: ["An die zuständige Stelle abgeben", "Liegen lassen", "Schreddern", "Wiedervorlage in 10 Jahren"] },
  { q: "Welche Reisekosten werden erstattet?", a: ["Bahnfahrt 2. Klasse", "Minibar", "Schneekugel", "Taxi, weil bequemer"] },
  { q: "Was ist ein Durchschlag?", a: ["Kopie, die beim Schreiben mit Kohlepapier entsteht", "Ein erfolgreicher Vorgang", "Ein Schlag gegen den Kopierer", "Ein Zwischenzeugnis"] },
]
const NOTEN = ["", "sehr gut", "gut", "befriedigend", "ausreichend", "mangelhaft"]

/* ---------- Hausleitungen ---------- */
const LEITUNGEN = [
  { name: "Dr. Reinhold Vorgang", motto: "Das haben wir schon immer so gemacht.", effekt: "Stempel, Ablage, Kaffeeecke +50 % VP.", mod: { stamp: 1.5, sort: 1.5, runde: 1.5 }, likes: ["stamp", "sort", "runde"], theme: "", col: ["#bbbbbb", "#3d405b", "#2a9d8f"], ho: .3, hoNo: "„Das haben wir noch nie so gemacht.“" },
  { name: "Dr. Kim Agilowski", motto: "Wir denken Verwaltung disruptiv neu.", effekt: "Alle VP +20 %, Videocalls +50 %. Warten dauert doppelt.", mod: { all: 1.2, video: 1.5 }, wait: 2, buzz: true, likes: ["termin", "form", "video"], theme: "agil", col: ["#ff006e", "#1b263b", "#7ae582"], ho: 1 },
  { name: "Ministerialdirigentin Ute Umlauf", motto: "Kein Vorgang ohne Mitzeichnung.", effekt: "Umlauf doppelt, Termine und Warten 1,5-fach. Mehr Folgevorgänge.", mod: { umlauf: 2, termin: 1.5, wait: 1.5 }, follow: .7, likes: ["umlauf", "wait", "termin"], theme: "", col: ["#6d4c41", "#5e548e", "#e9c46a"], ho: .5, hoNo: "Es fehlt die Mitzeichnung von vier Stellen." },
  { name: "Herr Sparfuchs (kommissarisch)", motto: "Jeder Cent zählt doppelt.", effekt: "Alle VP −10 %, Inventur und Reisekosten doppelt. Kaffee 1 €.", mod: { all: .9, count: 2, reise: 2 }, kaffeePreis: 2, jam: .4, likes: ["count", "schredder", "reise"], theme: "spar", col: ["#9e9e9e", "#6b705c", "#7f5539"], ho: .9, hoNo: "Ihr Antrag verursacht Papierkosten." },
  { name: "Prof. Dr. Digitalia Faxmann", motto: "Digital first, per Fax.", effekt: "Fax doppelt, Kopieren, Telefon und VPN 1,5-fach.", mod: { fax: 2, faxsort: 2, copy: 1.5, telefon: 1.5, vpn: 1.5 }, likes: ["fax", "faxsort", "vpn"], theme: "digital", col: ["#3a0ca3", "#4361ee", "#a2d2ff"], ho: .7, hoNo: "Bitte erneut stellen. Per Fax." },
  { name: "Interimsleitung (seit 2014)", motto: "Entscheidungen werden zu gegebener Zeit getroffen.", effekt: "Keine Änderungen. Das ist die Änderung.", mod: {}, likes: [], theme: "", col: ["#555555", "#777777", "#999999"], ho: "pending" },
  { name: "Frau Dr. Wohlfühl", motto: "Der Mensch im Mittelpunkt, außer freitags.", effekt: "Kaffee, Hauspost, Currywurst, Memory +50 %. Mehr Ereignisse.", mod: { kaffee: 1.5, post: 1.5, curry: 1.5, memory: 1.5 }, events: 2, likes: ["kaffee", "post", "curry"], theme: "pastell", col: ["#e5989b", "#84a59d", "#fad2e1"], ho: 1 },
  { name: "Generaldirektor a. D. Horst Eilig", motto: "Gestern war zu spät.", effekt: "Alle VP +10 %, alles EILT SEHR. Mehr Probealarme.", mod: { all: 1.1 }, eilt: true, feuer: .3, likes: ["feuer", "copy", "fax"], theme: "eilig", col: ["#ffffff", "#370617", "#ffb703"], ho: .25, hoNo: "„Gestern wäre Präsenz gewesen.“" },
]
const LSPR = LEITUNGEN.map(l => bsp(l.col[0], l.col[1], l.col[2]))
const FAREWELL = ["wechselt in den einstweiligen Ruhestand", "übernimmt die Stabsstelle für Sonderaufgaben (Keller)", "wurde erfolgreich wegbefördert"]
const PHRASEN = [{ t: "Die Umsetzung verläuft im Wesentlichen planmäßig.", fav: [0, 5] }, { t: "Wir iterieren agil auf Basis wertvoller Learnings.", fav: [1] }, { t: "Eine Mitzeichnung aller Beteiligten ist erfolgt.", fav: [2] }, { t: "Die Maßnahmen wurden kostenneutral umgesetzt.", fav: [3] }, { t: "Ein Bericht folgt vorab per Fax.", fav: [4] }, { t: "Das Team ist motiviert und achtsam.", fav: [6] }, { t: "Erledigt. Eigentlich schon gestern.", fav: [7] }, { t: "Es bestehen Herausforderungen, die adressiert werden.", fav: [] }]
let L = LEITUNGEN[5], lIdx = -1, hausDoc = null, savedLseen = null, wechselPending = false
const PERIOD = 5 * 60 * 1000

/* ---------- Beschaffung ---------- */
const SHOP = [
  { id: "stempel2", i: "🔴", n: "Doppelstempel", p: 300, d: "Jeder Stempelklick zählt doppelt." }, { id: "lupe", i: "🔍", n: "Lupe", p: 250, d: "Inventur: Radiergummis blass." },
  { id: "kurzwahl", i: "📠", n: "Faxgerät mit Kurzwahl", p: 380, d: "Faxnummern per Kurzwahl." }, { id: "becher", i: "☕", n: "Messbecher (geeicht)", p: 280, d: "Kaffee: Wasser exakt." },
  { id: "kalender", i: "📅", n: "Wandkalender", p: 230, d: "Terminfindung: drei Termine gestrichen." }, { id: "rechner", i: "🧮", n: "Solar-Taschenrechner", p: 230, d: "Reisekosten: Summe wird mitgerechnet." },
  { id: "schild", i: "🚪", n: "Türschild „Bitte nicht stören“", p: 200, d: "Halb so viele Flurereignisse." }, { id: "stuhl", i: "🪑", n: "Bürostuhl", p: 500, d: "Neue Leitungen: Start mit 60 Ansehen." },
  { id: "pflanze", i: "🪴", n: "Eigene Topfpflanze", p: 400, d: "+1 Ansehen je Vorgang." }, { id: "ringlicht", i: "💡", n: "Ringlicht", p: 350, d: "Videokonferenz: mehr Reaktionszeit." },
  { id: "monitor2", i: "🖥️", n: "Zweiter Monitor", p: 400, d: "VPN stabiler." }, { id: "kopfhoerer", i: "🎧", n: "Kopfhörer", p: 450, d: "Kaffeeecke +20 % Flucht." },
  { id: "vorzimmer", i: "☎️", n: "Vorzimmer", p: 1200, d: "Informationsstand sinkt halb so schnell.", lead: 1 }, { id: "automat", i: "🫖", n: "Kaffeevollautomat", p: 800, d: "Team erholt sich doppelt so schnell.", lead: 1 },
  { id: "dienstrad", i: "🚲", n: "Dienstfahrräder", p: 900, d: "Team 15 % schneller.", lead: 1 }, { id: "fueller", i: "🖋️", n: "Goldener Füller", p: 1500, d: "Berichte +50 % VP.", lead: 1 },
  { id: "eckbuero", i: "🏢", n: "Eckbüro mit Ficus", p: 2500, d: "+5 % VP auf alles.", lead: 1 },
  { id: "redenschreiber", i: "📜", n: "Redenschreiber/in", p: 3000, d: "Grußwort und Presse: eine falsche Antwort wird ausgeblendet.", st: 1 },
  { id: "dienstwagen", i: "🚘", n: "Dienstwagen mit Fahrer", p: 4000, d: "Medienecho sinkt halb so schnell.", st: 1 },
  { id: "pressesprecher", i: "📣", n: "Pressesprecher/in", p: 5000, d: "Presse sinkt langsamer, Floskeln schaden nie.", st: 1 }, { id: "fraktionsdraht", i: "🧵", n: "Draht in die Fraktion", p: 6000, d: "Abstimmungen im Bundestag: +10 Punkte.", st: 1 },
  { id: "spindoctor", i: "🌀", n: "Spin-Doctor", p: 7000, d: "Affären: jede Runde −8 Hitze.", st: 1 },
]
let inv = {}
const has = id => inv[id]?.s === "d"

/* ---------- Zustand ---------- */
let seq = 4700, me = null, vp = 0, done = 0, behoerde = null, ansehen = 50, stats = {}, pgShown = false
let inbox = [], activeId = null, cleanup = null, ziele = [], zielLeit = null, online = []
let role = "sb", komm = false, staff = [], info = 60, mappe = [], anfrage = null, anfrageCd = 0, lieAt = 0, roleCd = 0, sterne = 0, planDue = [], kaffeeCd = 0, lastArrival = Date.now(), offerOpen = false
let ho = null, hoAct = 100, hoCd = 0, hoPending = 0, hoPenaltyAt = 0, azubi = null, probe = 0, presse = 60, presseEv = false
const hoActive = () => !!ho && Date.now() < ho.until
const isLead = () => role === "rl" || role === "al"
const isSt = () => role === "st" || role === "min"
const isMin = () => role === "min"
const roleName = () => ({ rl: "Referatsleitung", al: "Abteilungsleitung", st: "Staatssekretär/in", min: "Bundesminister/in" })[role] || "Sachbearbeitung"
const mult = () => (.8 + ansehen / 250) * (1 + .1 * sterne) * (has("eckbuero") ? 1.05 : 1)
const effVP = t => Math.max(1, Math.round(t.vp * (L.mod[t.mech] || 1) * (L.mod.all || 1) * mult()))
const showTitle = t => L.buzz && !t.azubi ? `Sprint-Item: ${t.title}` : t.title
const showPrio = p => L.buzz ? (BUZZPRIO[p] || p) : p
const az = () => `${rnd(["I", "II", "III", "Z"])} ${ri(1, 9)} – ${ri(1000, 9999)}/2026`
const rangLabel = () => azubi ? `Anwärter/in (${LAUFBAHN[azubi.lb].kurz})` : `${RAENGE[rankFor(vp)][1]}${sterne ? " " + "★".repeat(Math.min(sterne, 5)) : ""}${({ rl: " · RL", al: " · AL", st: " · StS", min: " · Min" })[role] || ""}${isLead() && komm ? " (komm.)" : ""}${probe ? " (Probe)" : ""}${has("eckbuero") ? " 🏢" : ""}${hoActive() ? " 🏠" : ""}`

function makeTask(mech, extra = {}) {
  mech ||= isSt() ? SP.pick() : rnd(hoActive() ? MECHS_HO : MECHS)
  const obj = rnd(OBJ), ref = rnd(REF), T = (...a) => rnd(a)
  const t = { id: ++seq, az: az(), mech, grund: rnd(GRUND), ref, prio: L.eilt ? "EILT SEHR" : rnd(PRIOS) }
  const S = { stamp: () => { t.n = ri(3, 9); t.title = `${obj} ${t.n}-fach abstempeln`; t.vp = 6 + t.n * 3 }, wait: () => { t.sec = ri(8, 16); t.title = `Rückmeldung von ${ref} zu ${obj} abwarten`; t.vp = 10 + t.sec }, sort: () => { t.n = ri(5, 8); t.title = `Akten zu ${obj} ablegen`; t.vp = 8 + t.n * 4 }, count: () => { t.n = ri(7, 19); t.title = "Inventur: Büroklammern zählen"; t.vp = 15 + t.n }, sign: () => { t.phrase = rnd(PHRASES); t.title = `Kenntnisnahme von ${obj} bestätigen` }, fax: () => { t.num = "0" + ri(200, 999) + ri(10000, 99999); t.title = `${obj} per Fax an ${ref} übermitteln`; t.vp = 28 }, copy: () => { t.n = ri(5, 10); t.title = `${obj} ${t.n}× kopieren`; t.vp = 10 + t.n * 3 }, form: () => { t.title = T("Formblatt Z-17 („Erklärung zur Erklärung“) ausfüllen", "Antrag auf Befreiung von der Antragspflicht ausfüllen"); t.vp = 32 }, umlauf: () => { t.n = ri(4, 6); t.title = `Umlaufmappe zu ${obj} in Umlauf geben`; t.vp = 10 + t.n * 5 }, termin: () => { t.title = "Termin für die Besprechung zur Terminfindung finden"; t.vp = 26 }, kaffee: () => { t.k = ri(3, 8); t.title = `Kaffee für die Dienstbesprechung kochen (${t.k} Tassen)`; t.vp = 30 }, post: () => { t.n = ri(5, 7); t.title = "Hauspost im 1. OG verteilen (gemächlich)"; t.vp = 40 }, faxsort: () => { t.n = ri(6, 8); t.title = "Faxe in die richtigen Schubladen sortieren"; t.vp = 8 + t.n * 5 }, praezision: () => { t.title = "Amtssiegel auf Ernennungsurkunden setzen"; t.vp = 34 }, schredder: () => { t.n = 10; t.title = "Altakten vernichten (Reißwolf 2000)"; t.vp = 36 }, telefon: () => { t.title = "Telefonzentrale besetzen"; t.vp = 38 }, reise: () => { t.title = "Reisekostenabrechnung prüfen"; t.vp = 36 }, memory: () => { t.title = "Durchschläge den Originalen zuordnen"; t.vp = 34 }, video: () => { t.title = "Videokonferenz „Kurzer Austausch“ (90 Minuten)"; t.vp = 38 }, vpn: () => { t.title = "VPN-Verbindung zum Behördennetz herstellen"; t.vp = 32 }, runde: () => { t.title = "„Kurzes Gespräch“ mit der Kaffeeecken-Runde"; t.ref = "Kaffeeecke 3. OG"; t.vp = 36 }, feuer: () => { t.title = "FEUERALARM – Gebäude verlassen"; t.prio = "ALARM"; t.vp = 35 }, curry: () => { t.title = "Am Currywurst-Freitag anstehen"; t.ref = "Kantine (EG)"; t.vp = 30 },
    briefing: () => { t.title = "Die Ministerin im Fahrstuhl briefen (4 Stockwerke)"; t.ref = "Ministerbüro"; t.prio = "Leitungssache"; t.vp = 110 }, presse: () => { t.title = T("Pressekonferenz zur Lage des Hauses", "Hintergrundgespräch mit der Hauptstadtpresse", "Interview im Frühstücksfernsehen"); t.ref = "Pressestelle"; t.prio = "EILT SEHR"; t.vp = 130 }, auftritt: () => { t.title = "Grußwort halten und Band durchschneiden"; t.ref = "Protokoll"; t.prio = "Termin"; t.vp = 120 }, anfrage: () => { t.title = "Kleine Anfrage aus dem Parlament beantworten"; t.ref = "Parlamentsreferat"; t.prio = "Frist"; t.vp = 100 } }
  S[mech]?.()
  if (isLead() && !extra.azubi && !MINI.includes(mech)) { t.frist = Date.now() + ri(150, 300) * 1000; if (!extra.prio && Math.random() < .2) { t.prio = "Leitungsauftrag"; t.title = `Leitungsvorlage: Stellungnahme zu ${obj}`; t.vp *= 2 } }
  if (hoActive() && HO_BLOCK.includes(mech) && !extra.prio) t.prio = "Bürotag"
  Object.assign(t, extra)
  if (SP_MECHS.includes(mech) && mech !== "auftritt") SP.decorate(t)
  if (mech === "sign") t.vp = 12 + Math.round(t.phrase.length / 3)
  return t
}

const scores = cartridge.collection("scores"), buch = cartridge.collection("dienstbuch"), haus = cartridge.collection("haus"), referat = cartridge.ai("referat")
function refill() { if (azubi) return; while (inbox.length < (isSt() ? 4 : 5)) inbox.push(makeTask()) }
let toastT
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 4500) }
function setDoing(txt) { try { Promise.resolve(cartridge.setPresence({ doing: clip((hoActive() ? "🏠 " : "") + txt, 60), rang: rangLabel() })).catch(() => {}) } catch {} }
const logBuch = (text, v) => buch.add({ text, vp: v }).catch(() => {})

/* ---------- Modal ---------- */
const modal = $("#modal"), modalQ = []
const SP = createSpitze({
  H, rnd, ri, shuffle, clamp, mmss, FAKTEN, toast, infoModal, queueModal, nextModal, get modal() { return modal }, blip, bad, fanfare, logBuch, has,
  save: () => save(), adjust: d => adjustAnsehen(d), addVP: n => { const b = rankFor(vp); vp = Math.max(0, vp + n); renderStatus(); if (rankFor(vp) > b) promote(rankFor(vp)) },
  role: () => role, stats: () => stats, activeId: () => activeId, curTask: () => curTask, modalOpen: () => modalOpen, ws: () => $("#ws"),
  makeTask: (m, x) => makeTask(m, x), addTask: t => { inbox.unshift(t) }, inboxHas: f => inbox.some(f), inboxCount: f => inbox.filter(f).length, inboxEach: f => inbox.forEach(f),
  inboxRemove: f => { inbox = inbox.filter(x => !f(x)) }, renderInbox: () => renderInbox(), renderStatus: () => renderStatus(), complete: t => complete(t), choiceGame: (...a) => choiceGame(...a),
  becomeRole: k => becomeRole(k), ruhestand: (e, w) => ruhestand(e, w), checkOrden: () => checkOrden(),
})
if (location.hostname === "localhost") window.__abm = { SP, st: () => ({ role, vp, inbox }) }
let modalOpen = false, pendingBlock = null
function queueModal(fn) { modalQ.push(fn); if (!modalOpen) nextModal() }
function nextModal() { const fn = modalQ.shift(); if (!fn) { modalOpen = false; modal.classList.remove("open"); modal.innerHTML = ""; if (pendingBlock) { const b = pendingBlock; pendingBlock = null; showBlock(b) } return } modalOpen = true; modal.classList.add("open"); modal.onclick = e => { if (e.target.closest("[data-close]")) nextModal() }; fn() }
function infoModal(kicker, title, body, btn = "Zur Kenntnis genommen") { queueModal(() => { modal.innerHTML = H`<div class="card urkunde"><p class="px tiny">${kicker}</p><h3 class="px">${title}</h3><p>${body}</p><button class="btn red" data-close="1">${btn}</button></div>` }) }
function showBlock(sec) { const bl = $("#block"), seg = $("#bseg"); seg.innerHTML = segs20(); $("#btxt").textContent = "Updates werden installiert …"; bl.hidden = false; const sg = seg.querySelectorAll("i"); let s = 0; const iv = setInterval(() => { s++; sg.forEach((g, i) => g.classList.toggle("on", i < Math.round(s / (sec * 4) * 20))); if (s >= sec * 4) { clearInterval(iv); bl.hidden = true } }, 250) }

/* ---------- Anzeige ---------- */
function renderStatus() {
  const i = rankFor(vp), r = RAENGE[i], nx = RAENGE[i + 1]
  $("#rk").textContent = azubi ? `Anwärter/in · ${LAUFBAHN[azubi.lb].n}` : isMin() ? `Bundesminister/in${sterne ? " " + "★".repeat(Math.min(sterne, 5)) : ""}` : `${r[1]} · ${r[2]}${sterne ? " " + "★".repeat(Math.min(sterne, 5)) : ""}`
  $("#nm").textContent = me?.name || "Anonym"
  $("#role").textContent = azubi ? "Im Vorbereitungsdienst" : isSt() ? SP.statusLine() : isLead() ? `Funktion: ${roleName()}${komm ? " (kommissarisch)" : ""}` : probe ? `Beamte/r auf Probe (noch ${Math.max(0, probe - done)} Vorgänge)` : ""
  $("#beh").textContent = behoerde || ""; $("#vp").textContent = vp
  $("#nextinfo").textContent = azubi ? "Eingruppierung nach Prüfung" : nx ? `nächste Stufe ${nx[1]} bei ${nx[0]}` : isSt() ? "Spitze des Hauses" : "Endstufe erreicht"
  const on = azubi ? 0 : Math.floor((nx ? (vp - r[0]) / (nx[0] - r[0]) : 1) * 12)
  $("#bar").innerHTML = H`${Array.from({ length: 12 }, (_, k) => H`<i class="${k < on ? "on" : ""}"></i>`)}`
  $("#ruhe").hidden = azubi || i < RAENGE.length - 1
  $("#inttl").textContent = azubi ? "Ausbildungsaufgaben" : isSt() ? "Terminkalender" : isLead() ? "Auftragseingang" : "Posteingang"
  $("#wsttl").textContent = azubi ? "Ausbildung" : isMin() ? "Ministerbüro" : isSt() ? "Büro der Staatssekretärin/des Staatssekretärs" : isLead() ? (role === "al" ? "Meine Abteilung" : "Mein Referat") : "Vorgangsbearbeitung"
  document.body.classList.toggle("st", isSt())
  updHoStat()
}
function updHoStat() { const el = $("#hostat"), b = $("#hobtn"); if (!hoActive()) { el.textContent = ""; b.textContent = "Homeoffice"; return } const c = hoAct >= 30 ? "g" : hoAct >= 5 ? "y" : "r"; el.className = "hostat " + c; el.textContent = `🏠 Status: ● ${c === "g" ? "Verfügbar" : c === "y" ? "Abwesend" : "Offline?!"}`; b.textContent = `Ins Büro (${mmss(ho.until - Date.now())})` }
function renderInbox() {
  const ic = $("#incount"), now = Date.now()
  ic.textContent = `${inbox.length} offen`; ic.classList.toggle("berg", inbox.length >= 8)
  $("#inbox").innerHTML = inbox.length ? H`${inbox.map(t => { const over = isLead() && t.frist && now > t.frist; return H`<button class="task ${t.id === activeId ? "active" : ""} ${over ? "over" : ""}" data-id="${t.id}"><div class="row"><span class="az">Az. ${t.az}</span><span class="prio ${/eilt|alarm|p0|leitung|epic|prüfung|frist/i.test(t.prio) ? "eilt" : t.ai || t.fwd || t.azubi ? "ki" : ""}">${showPrio(t.prio)}</span></div><div class="t">${showTitle(t)}</div><div class="meta">${MECH[t.mech].label}${t.azubi ? "" : ` · +${effVP(t)} VP`}${t.fwd ? ` · von ${t.fwd}` : ""}${isLead() && t.frist ? H` · <span class="fr">${over ? "ÜBERFÄLLIG" : "Frist " + mmss(t.frist - now)}</span>` : ""}</div></button>` })}` : H`<p class="empty">Leer.</p>`
}
function renderIdle() {
  if (azubi) return renderAzubi()
  if (isLead()) return renderMgmt()
  if (isSt()) { SP.desk($("#ws")); return }
  $("#ws").innerHTML = H`<div class="idle"><img class="spr" src="${SPR.beamter}" width="96" alt=""><p class="px">Bitte Vorgang aus dem Posteingang wählen.</p><p>Erledigte Vorgänge: <b>${done}</b> · VP: <b>${vp}</b></p><p class="small muted">${rankFor(vp) >= 5 ? "Ab A11 kann Ihnen eine Referatsleitung übertragen werden. Ab B11 wartet die Spitze des Hauses." : "Ab A11 winkt Führungsverantwortung."}</p></div>`
}
function renderLeitung() {
  if (lIdx < 0) return
  const p = hausDoc ? clamp((cartridge.now() - hausDoc.since) / PERIOD * 100, 0, 100) : 0
  $("#leit").innerHTML = H`<div class="leit"><img class="spr" src="${LSPR[lIdx]}" width="54" alt=""><div><b>${L.name}</b><span class="small muted">„${L.motto}“</span></div></div><div class="small eff">${L.effekt}</div><div class="small">Ihr Ansehen: <span class="abar"><i style="width:${Math.round(ansehen)}%"></i></span> ×${mult().toFixed(2)}</div>${isLead() ? H`<div class="small">Informiert: <span class="abar"><i id="infobar2" style="width:${Math.round(info)}%"></i></span></div>` : ""}<div class="small muted">Wechsel naht: <span class="abar rum"><i style="width:${Math.round(p)}%"></i></span></div>
    ${ziele.length && !azubi && !isSt() ? H`<div class="ziele"><p class="px tiny">Zielvereinbarung (je +${zielPraemie()} VP)</p>${ziele.map(z => H`<div class="small ${z.done ? "zdone" : ""}">${z.done ? "✓" : "○"} ${z.n}× ${MECH[z.m].label} (${clamp((stats[z.m] || 0) - z.b, 0, z.n)}/${z.n})</div>`)}</div>` : ""}`
}
function renderDienst() { const list = online.filter(p => p && (p.name || p.id)); $("#dc").textContent = `${list.length} anwesend`; $("#dienst").innerHTML = list.length ? H`${list.map(p => H`<li><span class="who"><b>${p.name || "Anonym"}${me && p.id === me.id ? " (Sie)" : ""}</b><small>${p.data?.rang || ""} · ${p.data?.doing || "im Dienst"}</small></span>${me && p.id && p.id !== me.id ? H`<button class="btn ghost tinybtn" data-stups="${p.id}">Stupsen</button>` : ""}</li>`)}` : H`<li class="empty">Niemand im Dienst.</li>` }
function renderAll() { renderStatus(); renderInbox(); renderLeitung(); renderOrden() }
function applyTheme() { document.documentElement.dataset.theme = L.theme || "" }

/* ---------- Ausbildung ---------- */
function startAusbildung() {
  queueModal(() => {
    modal.innerHTML = H`<div class="card panel"><h2>Einstellung in den Vorbereitungsdienst</h2><p>Vor der Eingruppierung steht die Ausbildung. Die Abschlussnote entscheidet über Ihre Eingruppierung.</p><div class="pick">${LAUFBAHN.map((l, i) => H`<button class="btn ghost" data-lb="${i}">${l.n}: ${l.d} (${l.st} Stationen, ${l.exam} Prüfungsaufgaben)</button>`)}</div></div>`
    modal.onclick = e => { const b = e.target.closest("[data-lb]"); if (!b) return; const lb = +b.dataset.lb; azubi = { lb, stations: shuffle([...Array(STATIONEN.length).keys()]).slice(0, LAUFBAHN[lb].st), si: 0, sdone: 0, q: [], phase: "station", quizQ: 0, exam: null, versuch: 1 }; vp = 0; inbox = []; ensureAzubiInbox(); nextModal(); renderAll(); renderIdle(); save(); logBuch(`beginnt die Ausbildung im ${LAUFBAHN[lb].n}`, 0) }
  })
}
function ensureAzubiInbox() {
  if (!azubi) return
  inbox = inbox.filter(t => !t.azubi)
  if (azubi.phase === "station") { const st = STATIONEN[azubi.stations[azubi.si]]; st.m.slice(azubi.sdone).forEach(m => inbox.push(makeTask(m, { azubi: 1, prio: "Ausbildung", ref: `Station ${st.n}`, grund: "laut Ausbildungsplan", title: `Station ${st.n}: ${makeTask(m).title}` }))) }
  if (azubi.phase === "exam" && azubi.exam) { const m = azubi.exam.queue[azubi.exam.i]; inbox.push(makeTask(m, { azubi: 1, prio: "Prüfung", ref: "Prüfungsausschuss", grund: "gem. Prüfungsordnung", title: `Prüfungsaufgabe ${azubi.exam.i + 1}/${azubi.exam.queue.length}: ${makeTask(m).title}` })) }
}
function renderAzubi() {
  const a = azubi, lb = LAUFBAHN[a.lb], ex = a.exam
  $("#ws").innerHTML = H`<div class="azubi"><p class="px tiny">Vorbereitungsdienst · ${lb.n}${a.versuch > 1 ? ` · ${a.versuch}. Versuch` : ""}</p><ol>${a.stations.map((s, i) => H`<li class="${a.phase !== "station" || i < a.si ? "ok" : i === a.si ? "cur" : ""}">${a.phase !== "station" || i < a.si ? "✓" : i === a.si ? "▶" : "○"} Station ${STATIONEN[s].n}</li>`)}<li class="${a.phase === "quiz" ? "cur" : a.phase === "exam" ? "ok" : ""}">Berufsschule (${lb.quiz} Fragen)</li><li class="${a.phase === "exam" ? "cur" : ""}">Abschlussprüfung (${lb.exam} Aufgaben)</li></ol>
    <p class="small">Praxis bisher: ${a.q.length ? Math.round(avg(a.q) * 100) + " %" : "–"}</p>${a.phase === "quiz" ? H`<button class="btn red" id="quizgo">Zur Berufsschule</button>` : ""}${a.phase === "exam" && ex ? H`<p>Prüfungszeit: <b id="exz">${mmss(ex.start + ex.limit - Date.now())}</b></p>` : ""}<p class="small muted">Auszubildende sind immer zuständig.</p></div>`
  $("#quizgo")?.addEventListener("click", startQuiz)
}
function startQuiz() {
  const n = LAUFBAHN[azubi.lb].quiz, qs = shuffle([...QUIZ]).slice(0, n)
  let i = 0, right = 0
  const show = () => {
    const q = qs[i], opts = shuffle(q.a.map((t, k) => ({ t, ok: k === 0 })))
    $("#ws").innerHTML = H`<div class="azubi"><p class="px tiny">Berufsschule · Frage ${i + 1}/${n}</p><p class="phrase">${q.q}</p><div class="pick" id="qz">${opts.map((o, k) => H`<button class="btn ghost" data-q="${k}">${o.t}</button>`)}</div><p class="msg" id="qm"></p></div>`
    $("#qz").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; $("#qz").querySelectorAll("button").forEach(x => x.disabled = true); if (opts[+b.dataset.q].ok) { right++; $("#qm").textContent = "Richtig." } else { blip(80, .25, "sawtooth"); $("#qm").textContent = `Falsch. Richtig: „${q.a[0]}“.` } setTimeout(() => { if (++i < n) show(); else endQuiz(right / n) }, 1200) })
  }
  show()
}
function endQuiz(q) { azubi.quizQ = q; azubi.phase = "exam"; const lb = LAUFBAHN[azubi.lb]; azubi.exam = { queue: shuffle([...EXAM_POOL]).slice(0, lb.exam), i: 0, q: [], start: Date.now(), limit: lb.exam * 100000 }; ensureAzubiInbox(); renderAll(); renderIdle(); save(); infoModal("Berufsschule", "Theorie geschafft", `Ergebnis: ${Math.round(q * 100)} %. Weiter zur Abschlussprüfung.`, "Zur Prüfung") }
function azubiDone(t) {
  const q = clamp(1 - (t.err || 0) * .15, 0, 1)
  if (azubi.phase === "station") { azubi.q.push(q); const st = STATIONEN[azubi.stations[azubi.si]]; if (++azubi.sdone >= st.m.length) { azubi.si++; azubi.sdone = 0; toast(`Station ${st.n} abgeschlossen.`); if (azubi.si >= azubi.stations.length) azubi.phase = "quiz" } }
  else if (azubi.phase === "exam") { azubi.exam.q.push(q); if (++azubi.exam.i >= azubi.exam.queue.length) return finishAzubi() }
  ensureAzubiInbox(); renderAll(); renderIdle(); save()
}
function finishAzubi() {
  const a = azubi, lb = LAUFBAHN[a.lb], praxis = avg(a.q), exam = avg(a.exam.q), over = Date.now() - a.exam.start > a.exam.limit
  const total = .4 * praxis + .3 * a.quizQ + .3 * exam - (over ? .1 : 0), note = total >= .9 ? 1 : total >= .78 ? 2 : total >= .62 ? 3 : total >= .48 ? 4 : 5
  const zeile = (k, v) => H`<tr><td>${k}</td><td><b>${v}</b></td></tr>`, tab = H`<table>${zeile("Praxis", Math.round(praxis * 100) + " %")}${zeile("Berufsschule", Math.round(a.quizQ * 100) + " %")}${zeile("Prüfung", Math.round(exam * 100) + " %")}${over ? zeile("Prüfungszeit", "überschritten") : ""}</table>`
  if (note === 5) { stats.durchgefallen = (stats.durchgefallen || 0) + 1; a.versuch++; a.exam = { queue: shuffle([...EXAM_POOL]).slice(0, lb.exam), i: 0, q: [], start: Date.now() + 5000, limit: lb.exam * 100000 }; ensureAzubiInbox(); renderAll(); renderIdle(); save(); checkOrden(); queueModal(() => { modal.innerHTML = H`<div class="card zeugnis"><h3 class="px">Nicht bestanden</h3>${tab}<p>Bitte Formblatt WH-1 ausfüllen. Die Nachprüfung beginnt sofort.</p><button class="btn red" data-close="1">Formblatt WH-1</button></div>` }); return }
  const idx = clamp(lb.start + (note === 1 ? 1 : note === 4 ? -1 : 0), 0, 8)
  vp = RAENGE[idx][0]; azubi = null; probe = done + 12; stats.ausbildung = note
  inbox = []; refill(); makeZiele(); renderAll(); renderIdle(); checkOrden(); save(); fanfare()
  logBuch(`hat die Ausbildung (${lb.n}) mit „${NOTEN[note]}“ abgeschlossen: ${RAENGE[idx][1]}`, 0)
  queueModal(() => { modal.innerHTML = H`<div class="card zeugnis"><h3 class="px">Prüfungszeugnis</h3><p>Laufbahnprüfung für den <b>${lb.n}</b> bestanden.</p>${tab}<p>Gesamtnote: <b>${note} (${NOTEN[note]})</b></p><p><b>Eingruppierung: ${RAENGE[idx][1]} · ${RAENGE[idx][2]}</b></p><p>Ernennung zum Beamten bzw. zur Beamtin auf Probe (12 Vorgänge).</p><button class="btn red" data-close="1">Urkunde entgegennehmen</button></div>` })
}

/* ---------- Ehrennadeln ---------- */
const ORDEN = [
  ["📎", "Silberne Büroklammer", "3 Inventuren", s => (s.count || 0) >= 3], ["🔴", "Goldener Stempel", "10 Stempelvorgänge", s => (s.stamp || 0) >= 10], ["📠", "Faxfreund/in", "5 Faxe", s => (s.fax || 0) + (s.faxsort || 0) >= 5], ["☕", "Kaffeebeauftragte/r", "3× Kaffee", s => (s.kaffee || 0) >= 3],
  ["🗣️", "Flurfunk-Korrespondent/in", "5× geplauscht", s => (s.plausch || 0) >= 5], ["👔", "Überlebende/r dreier Leitungsären", "3 Leitungswechsel", s => (s.leitungen || 0) >= 3], ["🌭", "Currywurst-Veteran/in", "3× Currywurst", s => (s.curry || 0) >= 3], ["🙅", "Meister/in der Unzuständigkeit", "10× unzuständig", s => (s.reject || 0) >= 10],
  ["🧯", "Brandschutz-Profi", "3 Alarme", s => (s.feuer || 0) >= 3], ["🗑️", "Reißwolf-Diplom", "3× geschreddert", s => (s.schredder || 0) >= 3], ["🎲", "Hat schon alles gesehen", "10 Ereignisse", s => (s.events || 0) >= 10], ["💯", "Hundert Vorgänge", "100 Vorgänge", () => done >= 100],
  ["📨", "Delegations-Champion", "5× weitergeleitet", s => (s.forward || 0) >= 5], ["☎️", "Telefonist/in des Monats", "3× Telefonzentrale", s => (s.telefon || 0) >= 3], ["🧾", "Reisekosten-Revisor/in", "3 Abrechnungen", s => (s.reise || 0) >= 3], ["🧠", "Gedächtnis wie ein Aktenschrank", "3× Durchschläge", s => (s.memory || 0) >= 3],
  ["📦", "Beschaffungsprofi", "3 Lieferungen", s => (s.beschafft || 0) >= 3], ["🎯", "Zielstrebig", "5 Ziele", s => (s.ziele || 0) >= 5], ["🎖️", "Führungskraft (kommissarisch)", "Referatsleitung", s => !!s.rl], ["🏛️", "Abteilungsleiter/in", "Abteilungsleitung", s => !!s.al],
  ["🧑‍💼", "Delegationskunst", "25× erledigen lassen", s => (s.delegiert || 0) >= 25], ["📋", "Berichtswesen", "10 Sachstandsberichte", s => (s.berichte || 0) >= 10], ["🪪", "Planstellen-Imperium", "3 Planstellen", s => (s.planstellen || 0) >= 3], ["🌅", "Ruheständler/in", "Ruhestand und zurück", s => (s.ruhestand || 0) >= 1],
  ["🏠", "Homeoffice-Pionier/in", "3 Homeoffice-Tage", s => (s.ho || 0) >= 3], ["🔇", "„Sie sind noch stumm!“", "5 Videokonferenzen", s => (s.video || 0) >= 5], ["🔐", "VPN-Bezwinger/in", "5× VPN", s => (s.vpn || 0) >= 5], ["👂", "Zuhörer/in des Jahres", "3 Kaffeeecken-Runden", s => (s.runde || 0) >= 3],
  ["🏃", "Gesprächsflucht-Profi", "Kaffeeecke in ≤ 3 Beiträgen verlassen", s => (s.schnellflucht || 0) >= 1], ["📝", "Abgelehnt, aber stolz", "Homeoffice abgelehnt", s => (s.hoNein || 0) >= 1], ["🎓", "Ausgelernt", "Ausbildung bestanden", s => !!s.ausbildung], ["🥇", "Jahrgangsbeste/r", "Ausbildung mit Note 1", s => s.ausbildung === 1],
  ["🔁", "Ehrenrunde", "Einmal durchgefallen", s => (s.durchgefallen || 0) >= 1], ["⚖️", "Lebenszeitbeamte/r", "Probezeit bestanden", s => !!s.lebenszeit],
  ["🏆", "Spitze des Hauses", "Staatssekretär/in geworden", s => !!s.st], ["🛗", "Fahrstuhl-Profi", "5 Ministerinnen-Briefings", s => (s.briefing || 0) >= 5], ["🎤", "Pressesprecher/in der Herzen", "5 Pressetermine", s => (s.presse || 0) >= 5], ["✂️", "Grußwort-Virtuose", "3 Grußworte", s => (s.auftritt || 0) >= 3],
  ["📑", "Technisch korrekt", "5 Kleine Anfragen", s => (s.anfrage || 0) >= 5], ["🛋️", "Einstweilig ruhend", "In den einstweiligen Ruhestand versetzt", s => !!s.einstweilig],
  ["📜", "Gesetzgeber/in", "Ein Gesetz verkündet", s => (s.gesetze || 0) >= 1], ["📚", "Stammgast im Bundesgesetzblatt", "3 Gesetze verkündet", s => (s.gesetze || 0) >= 3], ["🎩", "Minister/in", "Ein eigenes Ministerium", s => !!s.min], ["🚒", "Krisenfest", "3 Krisen gelöst", s => (s.krisen || 0) >= 3],
  ["🧽", "Teflon", "Eine Affäre überstanden", s => (s.teflon || 0) >= 1], ["🚪", "Rücktritt mit Würde", "Zurückgetreten", s => (s.ruecktritt || 0) >= 1], ["🌙", "Nachtschicht", "3 Koalitionsausschüsse", s => (s.koalition || 0) >= 3], ["🗳️", "Volksnah", "3 Wahlkreistermine", s => (s.wahlkampf || 0) >= 3],
  ["🧑‍⚖️", "Personalpolitik", "4 Leitungsposten besetzt", s => (s.personal || 0) >= 4], ["💶", "Haushaltsfuchs", "3 Haushaltsverhandlungen", s => (s.haushalt || 0) >= 3], ["🏛️", "Regierungsbefragung überlebt", "3 Befragungen", s => (s.befragung || 0) >= 3],
].map(([i, n, d, ok]) => ({ i, n, d, ok }))
let ordenHave = new Set()
const ordenNow = () => new Set(ORDEN.filter(o => o.ok(stats)).map(o => o.n))
function renderOrden() { const have = ordenNow(); $("#ordc").textContent = `${have.size}/${ORDEN.length}`; $("#orden").innerHTML = H`${ORDEN.map((o, i) => H`<button class="orden ${have.has(o.n) ? "" : "locked"}" data-o="${i}" title="${o.n}: ${o.d}">${o.i}</button>`)}` }
function checkOrden() { const now = ordenNow(); for (const n of now) if (!ordenHave.has(n)) { const o = ORDEN.find(x => x.n === n); infoModal("Verleihung", `${o.i} ${o.n}`, `${o.d}. Die Ehrennadel wird Ihnen in einer Feierstunde nicht überreicht.`, "Anstecken") } ordenHave = now; renderOrden() }
$("#orden").addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b) return; const o = ORDEN[+b.dataset.o]; toast(`${o.i} ${o.n}: ${o.d}`) })

/* ---------- Ziele, Ansehen, Ereignisse ---------- */
const zielPraemie = () => 40 + rankFor(vp) * 15
function makeZiele() { const pool = [...new Set([...shuffle([...L.likes]), ...shuffle([...MECHS])])]; ziele = pool.slice(0, 3).map(m => ({ m, n: ri(2, 3) + (isLead() ? 2 : 0), b: stats[m] || 0, done: false })); zielLeit = lIdx }
function checkZiele() { if (azubi || isSt()) return; for (const z of ziele) if (!z.done && (stats[z.m] || 0) - z.b >= z.n) { const p = zielPraemie(); z.done = true; vp += p; adjustAnsehen(8); stats.ziele = (stats.ziele || 0) + 1; infoModal("Zielvereinbarung", "Ziel erreicht!", `Leistungsprämie: +${p} VP.`, "Quittieren") } }
function adjustAnsehen(d) { ansehen = clamp(ansehen + d, 0, 100); if (ansehen < 20 && !pgShown && !azubi) { pgShown = true; setTimeout(() => showEvent(PG), 600) } }
const PG = { t: "Personalgespräch", txt: () => `${L.name} findet Ihr Ansehen „ausbaufähig“.`, ch: [{ l: "Besserung geloben", r: "Notiert. Zum vierten Mal.", an: 15 }, { l: "Das Leitbild aufsagen", r: () => `„${L.motto}“ Die Leitung ist gerührt.`, an: 22 }] }
const EVENTS = [
  { off: 1, t: "Bürger am Schalter", txt: "Ein Bürger möchte einen Anwohnerparkausweis.", ch: [{ l: "Für zuständig erklären", r: "Vier Formulare später ist er gerührt.", vp: 15, an: 5 }, { l: "An Zimmer 0.815 verweisen", r: "Zimmer 0.815 existiert nicht.", an: -2 }] },
  { t: "IT-Update", txt: "„Behörden-OS 3.11 wird aktualisiert.“", ch: [{ l: "Warten", r: "Das Update nimmt sich Zeit.", vp: 5, block: 6 }, { l: "Trotzdem ausschalten", r: "Abgesicherter Modus. Für immer.", vp: -10, an: -3 }] },
  { t: "Geburtstagsumlauf", txt: "Eine Karte für Hr. Durchschlag kreist.", ch: [{ l: "Unterschreiben + 2 €", r: "„Alles Gute!“ Wie die 43 anderen.", an: 4 }, { l: "Per Umlauf weiter", r: "Ankunft zum nächsten Geburtstag.", task: "umlauf" }] },
  { t: "Revision", txt: "Die Innenrevision prüft Ihre Büroklammern.", ch: [{ l: "Sofort Inventur", r: "Die Revision ist fast enttäuscht.", task: "count", an: 3 }, { l: "Fristverlängerung", r: "Bewilligt bis 2029.", vp: 5 }] },
  { t: "Lob von oben", txt: () => `${L.name} findet Sie „bemerkenswert unauffällig“.`, ch: [{ l: "Bescheiden annehmen", r: "Ein Lob ohne Folgen.", an: 5 }, { l: "Höhergruppierung beantragen", r: "Dauer: 14 Monate.", vp: 20, an: -2 }] },
  { off: 1, t: "Kaffeeecke", txt: "„Ach, Sie kommen ja wie gerufen!“", ch: [{ l: "Kurz stehen bleiben", r: "„Kurz“ ist relativ.", task: "runde" }, { l: "Telefonat vortäuschen", r: "Sehr überzeugend.", an: -1, vp: 4 }] },
  { lead: 1, t: "Überlastungsanzeige", txt: "Der Personalrat übergibt eine Überlastungsanzeige.", ch: [{ l: "Umverteilen", r: "Gerechter unzufrieden.", moral: 10, an: -2 }, { l: "Kaffee und Kekse", r: "Die Stimmung hebt sich.", vp: -40, moral: 20 }] },
  { lead: 1, t: "Leitungsrunde", txt: () => `${L.name} lädt zur Leitungsrunde.`, ch: [{ l: "Sachstand vortragen", r: "Die Leitung fühlt sich mitgenommen.", info: 30, block: 4 }, { l: "Vertretung schicken", r: "Falscher Sachstand.", info: 10, an: -2 }] },
  { ho: 1, t: "Katze auf der Tastatur", txt: "Ihre Katze schreibt der Leitung: „ööööää;;;“", ch: [{ l: "Als Verschlüsselungstest deklarieren", r: "Die IT ist beeindruckt.", an: 2 }, { l: "In den Verteiler aufnehmen", r: "Sie liest gründlicher als Sie.", vp: 6 }] },
  { ho: 1, t: "Kartoffel-Filter", txt: "Im Call mit der Leitung sind Sie eine Kartoffel.", ch: [{ l: "Souverän weitermachen", r: "Die Kartoffel überzeugt.", an: 4 }, { l: "„Neues Corporate Design“", r: "Kartoffeln für alle.", vp: 5 }] },
  { st: 1, t: "Talkshow-Einladung", txt: "Eine Abendtalkshow lädt Sie ein. Thema: „Beamte – faul oder fleißig?“", ch: [{ l: "Zusagen und souverän auftreten", r: "Sie sprechen 4 Minuten über Wiedervorlagen. Die Quote sinkt, Ihr Medienecho steigt.", presse: 15, an: 3 }, { l: "Absagen (Termin)", r: "Ein leerer Stuhl mit Ihrem Namensschild steht im Studio.", presse: -10 }, { l: "Die Kaffeeecken-Runde schicken", r: "Die Sendung wird überzogen. Um zwei Stunden. Die Zuschauer sind gebannt.", presse: 8, vp: 20 }] },
  { st: 1, t: "Bürgerdialog", txt: "Beim Tag der offenen Tür fragt ein Kind: „Was machen Sie eigentlich?“", ch: [{ l: "„Ich sorge dafür, dass alles seinen Gang geht.“", r: "Das Kind ist zufrieden. Die Presse auch.", presse: 8 }, { l: "„Ich gehe von Termin zu Termin.“", r: "Ehrlich. Das Kind empfiehlt Ihnen Urlaub.", presse: -3, an: 2 }, { l: "Ein Formular überreichen", r: "Das Kind füllt es fehlerfrei aus. Einstellung im Jahr 2042 vorgemerkt.", vp: 15 }] },
  { st: 1, t: "Hintergrundkreis", txt: "Ein Journalist lädt zum Hintergrundkreis „unter drei“. Es gibt Wein und Gerüchte.", ch: [{ l: "Hingehen und plaudern", r: "Am nächsten Tag steht alles „unter eins“ in der Zeitung.", sp: { presse: 6, chef: -4 } }, { l: "Absagen", r: "Man redet trotzdem über Sie. Nur ohne Sie.", sp: { presse: -3 } }, { l: "Die Pressestelle schicken", r: "Die Pressestelle trinkt nur Wasser. Vorbildlich.", sp: { presse: 2, haus: -1 } }] },
  { st: 1, t: "Eine Idee von oben", txt: "Die Leitung möchte, dass das Haus „mehr wie ein Start-up“ wird.", ch: [{ l: "Kickertisch bestellen", r: "Der Kickertisch steht im Flur. Er ist ausgebucht. Für Besprechungen.", sp: { haus: 5, geld: -4 } }, { l: "Behutsam ausreden", r: "Die Idee wird in eine Arbeitsgruppe überführt. Dort lebt sie glücklich.", sp: { chef: -4, haus: 3 } }, { l: "Begeistert zustimmen", r: "Ab Montag heißen alle Referate „Squads“. Das Haus ist verwirrt.", sp: { chef: 6, haus: -6 } }] },
  { st: 1, t: "Personalrat", txt: "Der Personalrat beschwert sich über die Termindichte der Leitung.", ch: [{ l: "Gespräch anbieten", r: "Ein konstruktives Gespräch. Mit Keksen.", sp: { haus: 6, chef: -1 } }, { l: "Auf später vertagen", r: "Der Personalrat notiert: „später“. Mit Datum.", sp: { haus: -5 } }, { l: "Kuchen schicken", r: "Der Kuchen wird gegessen. Die Beschwerde bleibt.", sp: { haus: 3, geld: -1 } }] },
  { st: 1, t: "Haushaltssperre", txt: "Das Finanzministerium verhängt eine Haushaltssperre. Auch für Büroklammern.", ch: [{ l: "Restmittel finden", r: "Im Keller liegt ein vergessener Titel. Das Haushaltsreferat jubelt.", sp: { geld: 6, presse: -2 } }, { l: "Protestbrief schreiben", r: "Der Brief wird mit Büroklammer verschickt. Aus Prinzip.", sp: { chef: 2, koal: -3 } }, { l: "Hinnehmen", r: "Das Haus heftet jetzt mit Tesafilm.", sp: { geld: -6, haus: -2 } }] },
  { st: 1, min: 1, t: "Fraktionsklausur", txt: "Ihre Fraktion lädt zur Klausur ins Tagungshotel. Thema: „Profil schärfen“.", ch: [{ l: "Eine flammende Rede halten", r: "Die Fraktion ist entflammt. Das Hotel lüftet.", sp: { parl: 5, umf: 2, chef: -2 } }, { l: "Zuhören und Notizen machen", r: "Man findet Sie bodenständig. Und etwas leise.", sp: { parl: 3 } }, { l: "Früher abreisen (Kabinett)", r: "Ihr Namensschild bleibt stehen. Es wird fotografiert.", sp: { parl: -4, chef: 3 } }] },
  { st: 1, min: 1, t: "Politbarometer", txt: "Neue Umfrage: Ihre Bekanntheit liegt bei 23 %. 11 % halten Sie für einen Kaffeemaschinenhersteller.", ch: [{ l: "Talkshow-Tour starten", r: "Vier Sendungen in einer Woche. Bekanntheit: 31 %. Davon 9 % genervt.", sp: { umf: 4, presse: 3, haus: -3 } }, { l: "„Umfragen interessieren mich nicht.“", r: "Ein klassischer Satz. Er interessiert die Umfragen.", sp: { umf: -1, chef: 1 } }, { l: "Mit Kaffeemaschinen posieren", r: "Ein Hersteller fragt nach einer Kooperation.", sp: { umf: 3, presse: -2 } }] },
  { st: 1, t: "Rücktrittsforderungen", txt: "Eine Zeitung fordert Ihren Rücktritt. Grund: unklar, aber laut.", ch: [{ l: "Aussitzen", r: "Nach drei Tagen interessiert es niemanden mehr.", presse: 10, an: -5 }, { l: "Pressekonferenz einberufen", r: "Die Pressekonferenz steht im Terminkalender.", task: "presse" }, { l: "Rücktritt anbieten", r: "Die Ministerin lehnt ab. Ihr Ansehen steigt, das Medienecho auch.", presse: 15, an: 5 }] },
]
function showEvent(ev) {
  stats.events = (stats.events || 0) + 1
  queueModal(() => {
    modal.innerHTML = H`<div class="card panel"><h2>${ev.t}</h2><p>${typeof ev.txt === "function" ? ev.txt() : ev.txt}</p><div class="pick">${ev.ch.map((c, i) => H`<button class="btn ghost" data-c="${i}">${c.l}</button>`)}</div></div>`
    modal.onclick = e => {
      if (e.target.closest("[data-close]")) return nextModal()
      const b = e.target.closest("[data-c]"); if (!b) return
      const c = ev.ch[+b.dataset.c], before = rankFor(vp)
      vp = Math.max(0, vp + (c.vp || 0)); adjustAnsehen(c.an || 0)
      if (c.moral) staff.forEach(s => { s.moral = clamp(s.moral + c.moral, 0, 100) })
      if (c.info) info = clamp(info + c.info, 0, 100)
      if (c.presse) SP.add("presse", c.presse)
      if (c.sp) SP.applyFx(c.sp)
      if (c.task) inbox.unshift(makeTask(c.task, { prio: "Aus Ereignis" }))
      if (c.block) pendingBlock = c.block
      const parts = [c.vp && `${c.vp > 0 ? "+" : ""}${c.vp} VP`, c.an && `Ansehen ${c.an > 0 ? "+" : ""}${c.an}`, c.presse && `Medienecho ${c.presse > 0 ? "+" : ""}${c.presse}`, c.sp && SP.fxText(c.sp), c.task && "neuer Termin/Vorgang"].filter(Boolean)
      modal.innerHTML = H`<div class="card panel"><h2>${ev.t}</h2><p>${typeof c.r === "function" ? c.r() : c.r}</p><p class="small muted">${parts.join(" · ") || "Keine erkennbaren Folgen."}</p><button class="btn red" data-close="1">Weiter</button></div>`
      renderAll(); if (!activeId) renderIdle(); if (rankFor(vp) > before) promote(rankFor(vp)); checkOrden(); save()
    }
  })
}
function randomEvent() {
  if (azubi) return
  const pick = f => showEvent(rnd(EVENTS.filter(f)))
  if (isSt()) return pick(e => e.st && e.t !== "Rücktrittsforderungen" && (!e.min || isMin()))
  if (hoActive() && Math.random() < .7) return pick(e => e.ho)
  if (isLead() && Math.random() < .45) return pick(e => e.lead)
  pick(e => !e.lead && !e.ho && !e.st && !(hoActive() && e.off))
}

/* ---------- Homeoffice ---------- */
const HO_GRUND = [{ l: "Konzentriertes Arbeiten", m: 1 }, { l: "Handwerkertermin (7 bis 19 Uhr)", m: 1.15 }, { l: "Paketannahme für die Nachbarschaft", m: .8 }, { l: "Die Katze braucht Gesellschaft", m: .7 }]
function startHO(via) { ho = { until: Date.now() + 8 * 60000 }; hoAct = 100; stats.ho = (stats.ho || 0) + 1; document.body.classList.add("ho"); inbox.forEach(t => { if (HO_BLOCK.includes(t.mech)) t.prio = "Bürotag" }); inbox.unshift(makeTask("vpn", { prio: "EILT SEHR" })); renderAll(); if (!activeId) renderIdle(); checkOrden(); save(); infoModal("Personalstelle", "Homeoffice genehmigt", `${via} 8 Minuten mobile Dienstzeit. Status grün halten. Fax, Kopierer, Schredder, Hauspost und Kantine stehen im Büro.`, "Jogginghose an") }
function endHO(early) { ho = null; hoCd = Date.now() + 4 * 60000; document.body.classList.remove("ho"); inbox.forEach(t => { if (t.prio === "Bürotag") t.prio = "normal" }); renderAll(); if (!activeId) renderIdle(); save(); infoModal("Rückkehr ins Büro", early ? "Vorzeitig zurück" : "Homeoffice-Tag vorbei", `Es warten ${ri(12, 48)} ungelesene Hausmitteilungen und ein Zettel: „Wo waren Sie?“`, "An den Schreibtisch") }
$("#hobtn").addEventListener("click", () => {
  if (!me) return
  if (azubi || isSt()) return toast(isSt() ? "Die Spitze des Hauses arbeitet präsent. Der Fahrstuhl wartet." : "Während der Ausbildung ist Präsenz Pflicht.")
  if (hoActive()) return endHO(true)
  if (Date.now() < hoCd) return toast(`Nächster Antrag in ${mmss(hoCd - Date.now())}.`)
  if (hoPending) return toast("Ihr Antrag liegt noch zur Prüfung vor.")
  queueModal(() => {
    modal.innerHTML = H`<div class="card panel"><h2>Antrag auf mobiles Arbeiten (MA-1)</h2><p>An: <b>${L.name}</b></p><div class="pick">${HO_GRUND.map((g, i) => H`<button class="btn ghost" data-g="${i}">${g.l}</button>`)}</div><div class="btns"><button class="btn ghost" data-close="1">Zurückziehen</button></div></div>`
    modal.onclick = e => {
      if (e.target.closest("[data-close]")) return nextModal()
      const b = e.target.closest("[data-g]"); if (!b) return
      const g = HO_GRUND[+b.dataset.g]
      if (L.ho === "pending") { hoPending = done + 3; modal.innerHTML = H`<div class="card panel"><h2>Antrag eingegangen</h2><p>Entscheidung zu gegebener Zeit.</p><button class="btn red" data-close="1">Abwarten</button></div>`; return }
      if (Math.random() < L.ho * g.m) { nextModal(); startHO(`„${g.l}“ anerkannt.`) }
      else { stats.hoNein = (stats.hoNein || 0) + 1; hoCd = Date.now() + 90000; modal.innerHTML = H`<div class="card panel"><h2>Abgelehnt</h2><p>${L.name}: ${L.hoNo || "Abgelehnt."}</p><button class="btn red" data-close="1">Seufzen</button></div>`; checkOrden(); save() }
    }
  })
})
document.addEventListener("pointerdown", () => { if (hoActive()) hoAct = Math.min(100, hoAct + 20) })

/* ---------- Führung ---------- */
const FRAGEN = ["Blauer oder schwarzer Stempel?", "Ist Referat Z zu beteiligen?", "Muss das heute noch raus?", "Gilt das alte oder das neue Leitbild?", "Per Fax oder per Fax?"]
const ANTW = [{ l: "Machen Sie, wie Sie es für richtig halten.", r: "Erstaunlich gut.", moral: 8 }, { l: "Streng nach Vorschrift.", r: "Langsamer, aber revisionssicher.", moral: -3, prog: -.1 }, { l: "Klären Sie das mit Referat Z.", r: "Nicht zuständig. Der Vorgang ist wieder bei Ihnen.", moral: 2, back: 1 }]
let staffSeq = 0
function mkStaff(isRL) { const used = new Set(staff.map(s => s.base)), base = rnd(NAMEN.filter(n => !used.has(n))) || rnd(NAMEN), pool = shuffle([...UMECHS]); return { id: `s${++staffSeq}x${ri(100, 999)}`, base, name: isRL ? `RL ${rnd(["Z I 1", "Z II 4", "IV 3"])} (${base})` : base, tempo: Math.round((.7 + Math.random() * .7) * 100) / 100, likes: pool.slice(0, 2), hates: pool[2], moral: ri(55, 85), cap: isRL ? 2 : 1, rl: !!isRL, tasks: [], krank: 0, frage: null, lobCd: 0, spr: ri(0, 4) } }
const trait = s => `${s.tempo >= 1.15 ? "flott" : s.tempo <= .85 ? "gründlich" : "solide"} · mag ${s.likes.map(m => MECH[m].label).join(" ")} · hasst ${MECH[s.hates].label}`
const staffState = s => Date.now() < s.krank ? "krank" : s.frage ? "Rückfrage" : s.moral < 15 ? "überlastet" : s.tasks.length >= s.cap ? "ausgelastet" : "frei"
const overdueCount = () => { const now = Date.now(); return inbox.filter(t => t.frist && now > t.frist).length + staff.flatMap(s => s.tasks).filter(w => w.t.frist && now > w.t.frist).length }
function returnStaffTasks() { for (const s of staff) for (const w of s.tasks) inbox.push(w.t); staff.forEach(s => { s.tasks = []; s.frage = null }) }
function renderMgmt() {
  if (!isLead() || activeId) return
  const now = Date.now()
  $("#ws").innerHTML = H`<div class="mgmt" id="mgmt"><div class="mtop"><div class="small">Informationsstand<br><span class="abar"><i id="infobar" style="width:${Math.round(info)}%"></i></span></div><div class="small">Berichtsmappe: <b>${mappe.length}</b> · Überfällig: <b>${overdueCount()}</b></div><button class="btn red" data-mg="rep">Sachstandsbericht</button></div>
    ${anfrage ? H`<div class="anfrage">Sachstand angefordert! Noch <span id="anf">${mmss(anfrage.until - now)}</span></div>` : ""}
    <div class="staff">${staff.map(s => H`<div class="scard ${now < s.krank ? "krank" : ""} ${s.frage ? "frage" : ""}"><div class="sh"><img class="spr" src="${PEOPLE[s.spr % 5]}" width="30" alt=""><div><b>${s.name}</b><small>${trait(s)}</small></div></div><small>Stimmung <span class="mbar"><i id="m-${s.id}" style="width:${Math.round(s.moral)}%"></i></span> · ${staffState(s)}</small>
      ${s.tasks.map((w, i) => H`<div class="ptask">${clip(w.t.title, 60)}<div class="pbar ${w.t.frist && now > w.t.frist ? "over" : ""}"><i id="p-${s.id}-${i}" style="width:${Math.round(w.prog / w.need * 100)}%"></i></div></div>`)}
      <div class="btns">${s.frage ? H`<button class="btn tinybtn" data-frage="${s.id}">Rückfrage</button>` : ""}<button class="btn ghost tinybtn" data-lob="${s.id}">Loben</button></div></div>`)}</div>
    <div class="btns"><button class="btn ghost" data-mg="kaffee">Teamkaffee (−30 VP)</button><button class="btn ghost" data-mg="back">Zurück in die Sachbearbeitung</button></div></div>`
}
function tickMgmt() { if (!isLead() || activeId || !$("#mgmt")) return; for (const id of ["#infobar", "#infobar2"]) { const ib = $(id); if (ib) ib.style.width = Math.round(info) + "%" } const anf = $("#anf"); if (anf && anfrage) anf.textContent = mmss(anfrage.until - Date.now()); for (const s of staff) { const m = document.getElementById(`m-${s.id}`); if (m) m.style.width = Math.round(s.moral) + "%"; s.tasks.forEach((w, i) => { const p = document.getElementById(`p-${s.id}-${i}`); if (p) p.style.width = Math.round(w.prog / w.need * 100) + "%" }) } }
$("#ws").addEventListener("click", e => {
  if (!isLead() || azubi) return
  const mg = e.target.closest("[data-mg]")
  if (mg) { const a = mg.dataset.mg; if (a === "rep") openReport(); if (a === "kaffee") { if (Date.now() < kaffeeCd || vp < 30) return toast("Gerade nicht möglich."); vp -= 30; kaffeeCd = Date.now() + 60000; staff.forEach(s => { s.moral = clamp(s.moral + 15, 0, 100) }); renderStatus(); renderMgmt(); save() } if (a === "back") { returnStaffTasks(); role = "sb"; komm = false; staff = []; anfrage = null; mappe = []; roleCd = done + 8; renderAll(); renderIdle(); save() } return }
  const lb = e.target.closest("[data-lob]")
  if (lb) { const s = staff.find(x => x.id === lb.dataset.lob); if (!s || Date.now() < s.lobCd) return; s.lobCd = Date.now() + 30000; s.moral = clamp(s.moral + (Math.random() < .12 ? -5 : 8), 0, 100); renderMgmt(); return }
  const fr = e.target.closest("[data-frage]")
  if (fr) { const s = staff.find(x => x.id === fr.dataset.frage); if (!s || !s.frage) return; queueModal(() => { modal.innerHTML = H`<div class="card panel"><h2>Rückfrage von ${s.base}</h2><p class="phrase">${s.frage.q}</p><div class="pick">${ANTW.map((a, i) => H`<button class="btn ghost" data-a="${i}">${a.l}</button>`)}</div></div>`; modal.onclick = ev => { if (ev.target.closest("[data-close]")) return nextModal(); const b = ev.target.closest("[data-a]"); if (!b || !s.frage) return; const a = ANTW[+b.dataset.a], w = s.frage.w; s.frage = null; s.moral = clamp(s.moral + a.moral, 0, 100); if (a.back) { s.tasks = s.tasks.filter(x => x !== w); inbox.unshift(w.t); renderInbox() } if (a.prog) w.prog = Math.max(0, w.prog + a.prog * w.need); modal.innerHTML = H`<div class="card panel"><p>${a.r}</p><button class="btn red" data-close="1">Weiter</button></div>`; renderMgmt() } }) }
})
function assign(s, t) { if (staffState(s) !== "frei") { toast(`${s.base}: ${staffState(s)}.`); return } s.tasks.push({ t, prog: 0, need: ((MINI.includes(t.mech) ? 28 : 22) + ri(0, 14)) * (s.rl ? 1.3 : 1) }); s.moral = clamp(s.moral - (s.hates === t.mech ? 10 : s.likes.includes(t.mech) ? -2 : 4), 0, 100); inbox = inbox.filter(x => x.id !== t.id); refill(); cleanup?.(); cleanup = null; activeId = null; toast(`${s.base} wurde beauftragt.`); renderInbox(); renderMgmt() }
function staffTick(s, now) {
  if (s.krank && now < s.krank) return false
  let changed = false
  if (s.krank) { s.krank = 0; changed = true }
  if (!s.tasks.length) { s.moral = Math.min(100, s.moral + .3 * (has("automat") ? 2 : 1)); return changed }
  if (s.frage) return changed
  for (const w of [...s.tasks]) {
    w.prog += s.tempo * (s.likes.includes(w.t.mech) ? 1.6 : s.hates === w.t.mech ? .5 : 1) * (s.moral < 30 ? .5 : 1) * (has("dienstrad") ? 1.15 : 1)
    if (w.prog >= w.need) { finishStaff(s, w); changed = true; continue }
    const r = Math.random()
    if (r < .004) { s.frage = { w, q: rnd(FRAGEN) }; toast(`Rückfrage von ${s.base}!`); changed = true; break }
    else if (r < .0055) { s.krank = now + ri(30, 60) * 1000; toast(`${s.base} meldet sich krank.`); changed = true; break }
  }
  s.moral = Math.max(0, s.moral - .05 * s.tasks.length); return changed
}
function finishStaff(s, w) { s.tasks = s.tasks.filter(x => x !== w); const t = w.t, onTime = !t.frist || Date.now() <= t.frist, before = rankFor(vp), gain = Math.round(effVP(t) * (role === "al" ? 1.3 : 1.15) * (onTime ? 1 : .5)); vp += gain; done++; stats[t.mech] = (stats[t.mech] || 0) + 1; stats.delegiert = (stats.delegiert || 0) + 1; mappe.push({ title: t.title, onTime }); toast(`${s.base} meldet Vollzug (+${gain} VP)`); checkZiele(); checkLieferung(); checkProbe(); renderStatus(); renderLeitung(); checkOrden(); if (rankFor(vp) > before) promote(rankFor(vp)); maybeOffer(); save() }
function openReport() {
  const n = mappe.length, inTime = mappe.filter(x => x.onTime).length, od = overdueCount(), honest = od === 0 && inTime === n ? 0 : od <= 1 && n - inTime <= 1 ? 1 : 2
  const opts = shuffle([...PHRASEN.filter(p => p.fav.includes(lIdx)).slice(0, 1), ...shuffle(PHRASEN.filter(p => !p.fav.includes(lIdx))).slice(0, 3)])
  let amp = -1, phr = -1
  queueModal(() => {
    const draw = () => { modal.innerHTML = H`<div class="card panel"><h2>Sachstandsbericht an ${L.name}</h2><p>Berichtsmappe: <b>${n}</b> · Überfällig: <b>${od}</b></p><p><b>Ampel</b></p><div class="btns"><button class="btn amp-g ${amp === 0 ? "sel" : ""}" data-amp="0">Grün</button><button class="btn amp-y ${amp === 1 ? "sel" : ""}" data-amp="1">Gelb</button><button class="btn amp-r ${amp === 2 ? "sel" : ""}" data-amp="2">Rot</button></div><p><b>Kernaussage</b></p><div class="pick">${opts.map((p, i) => H`<button class="btn ghost ${phr === i ? "sel" : ""}" data-ph="${i}">${p.t}</button>`)}</div><div class="btns"><button class="btn red" data-send="1">Absenden</button><button class="btn ghost" data-close="1">Später</button></div></div>` }
    draw()
    modal.onclick = e => {
      if (e.target.closest("[data-close]")) return nextModal()
      const a = e.target.closest("[data-amp]"); if (a) { amp = +a.dataset.amp; return draw() }
      const p = e.target.closest("[data-ph]"); if (p) { phr = +p.dataset.ph; return draw() }
      if (!e.target.closest("[data-send]") || amp < 0 || phr < 0) return
      let an = (amp === honest ? 3 : amp < honest ? 6 : -2) + (opts[phr].fav.includes(lIdx) ? 3 : 0)
      if (anfrage) { an += 4; anfrage = null; anfrageCd = Date.now() + 60000 }
      const gain = Math.round((5 + 8 * n + (amp === honest ? 10 : 0)) * (has("fueller") ? 1.5 : 1))
      info = clamp(info + 25 + 4 * n, 0, 100); vp += gain; adjustAnsehen(an); stats.berichte = (stats.berichte || 0) + 1
      if (amp < honest && Math.random() < .5) lieAt = Date.now() + ri(60, 180) * 1000
      mappe = []; modal.innerHTML = H`<div class="card panel"><h2>Bericht übermittelt</h2><p>+${gain} VP, Ansehen ${an >= 0 ? "+" : ""}${an}.</p><button class="btn red" data-close="1">Weiter</button></div>`
      renderAll(); renderMgmt(); checkOrden(); save()
    }
  })
}
function maybeOffer() {
  if (offerOpen || azubi) return
  const rk = rankFor(vp); let kind = null
  if (!isSt() && rk >= 12 && done >= roleCd && Math.random() < .4) kind = "st"
  else if (role === "sb" && rk >= 5 && done >= roleCd && Math.random() < .3) kind = "rl"
  else if (role === "rl" && rk >= 8 && done >= roleCd && Math.random() < .25) kind = "al"
  if (!kind) return
  offerOpen = true
  const TXT = { rl: ["Kommissarische Referatsleitung", "Die Referatsleitung wurde in eine Arbeitsgruppe abgeordnet. Sie übernehmen kommissarisch."], al: ["Kommissarische Abteilungsleitung", "Die Abteilungsleitung ist auf Dienstreise unbestimmter Dauer. Sie übernehmen kommissarisch."], st: ["Ernennung zur Staatssekretärin bzw. zum Staatssekretär", "Die Ministerin möchte Sie an der Spitze des Hauses. Sie werden politische/r Beamte/r: keine Vorgänge mehr, dafür Fahrstuhl-Briefings, Pressekonferenzen, Grußworte und Anfragen aus dem Parlament. Achtung: Politische Beamte können jederzeit in den einstweiligen Ruhestand versetzt werden."] }[kind]
  queueModal(() => {
    modal.innerHTML = H`<div class="card urkunde"><p class="px tiny">Personalverfügung</p><h3 class="px">${TXT[0]}</h3><p>${TXT[1]}</p><div class="pick"><button class="btn red" data-acc="1">Annehmen</button><button class="btn ghost" data-acc="0">Ablehnen</button></div></div>`
    modal.onclick = e => { const b = e.target.closest("[data-acc]"); if (!b) return; offerOpen = false; if (b.dataset.acc === "1") becomeRole(kind); else roleCd = done + 10; nextModal() }
  })
}
function becomeRole(kind) {
  returnStaffTasks(); if (activeId) { cleanup?.(); cleanup = null; activeId = null }
  role = kind; staff = []; info = 60; mappe = []; anfrage = null; roleCd = done + 10; stats[kind] = 1
  if (kind === "st" || kind === "min") { komm = false; presseEv = false; if (hoActive()) endHO(true); SP.onBecome(kind); inbox = []; refill(); fanfare(); if (kind === "st") logBuch("wird zur/zum Staatssekretär/in ernannt", 0) }
  else { komm = true; for (let i = 0; i < (kind === "rl" ? 3 : 4); i++) staff.push(mkStaff(kind === "al")); inbox.forEach(t => { if (!t.frist && !MINI.includes(t.mech)) t.frist = Date.now() + ri(150, 300) * 1000 }); logBuch(`übernimmt kommissarisch die ${roleName()}`, 0) }
  renderAll(); renderIdle(); checkOrden(); save()
}
function demote() { returnStaffTasks(); if (role === "al") { role = "rl"; staff = []; for (let i = 0; i < 3; i++) staff.push(mkStaff(false)) } else { role = "sb"; staff = [] } komm = false; anfrage = null; mappe = []; roleCd = done + 10 }
function checkProbe() { if (probe && done >= probe) { probe = 0; stats.lebenszeit = 1; infoModal("Personalstelle", "Verbeamtung auf Lebenszeit", "Unkündbar, unauffällig, unverzichtbar.", "Feierstunde (Kaffee und Kekse)"); checkOrden() } }
function ruhestand(einst, why) {
  SP.reset(); returnStaffTasks(); role = "sb"; komm = false; staff = []; anfrage = null; mappe = []; planDue = []; sterne++; vp = 0; ansehen = 50; stats.ruhestand = (stats.ruhestand || 0) + 1; if (einst) stats.einstweilig = 1; roleCd = done + 5
  cleanup?.(); cleanup = null; activeId = null; inbox = []; refill(); renderAll(); renderIdle(); checkOrden(); save(); fanfare()
  if (!why) logBuch(einst ? `wird in den einstweiligen Ruhestand versetzt und sofort reaktiviert (★${sterne})` : `geht in den Ruhestand und wird reaktiviert (★${sterne})`, 0)
  infoModal("Versorgungsamt", einst ? "Einstweiliger Ruhestand" : "Willkommen zurück!", `${why ? why + " " : einst ? "Die neue Hausleitung setzt auf eigenes Personal. Sie werden in den einstweiligen Ruhestand versetzt. " : ""}Nach einer Abschiedsfeier mit Sekt (alkoholfrei) wurden Sie umgehend reaktiviert. Sterne: ${"★".repeat(sterne)} (+${sterne * 10} % VP).`, "Wieder an den Stempel")
}

/* ---------- Beschaffung ---------- */
const planPreis = () => 600 * (1 + (stats.planstellen || 0) + planDue.length)
function renderShop() {
  const item = s => { const st = inv[s.id], locked = (s.lead && !isLead()) || (s.st && !isSt()); return H`<div class="shopitem ${locked ? "locked" : ""}"><div><b>${s.i} ${st?.v || s.n}</b><div class="small muted">${s.d}</div></div><div>${st?.s === "d" ? H`<span class="tag">vorhanden</span>` : st?.s === "b" ? H`<span class="tag">bestellt</span>` : locked ? H`<span class="tag">${s.st ? "nur StS" : "nur Führung"}</span>` : H`<button class="btn" data-buy="${s.id}">${s.p} VP</button>`}</div></div>` }
  modal.innerHTML = H`<div class="card panel"><h2>Beschaffungswesen</h2><p class="small">Haushaltsmittel: <b>${vp} VP</b></p><div class="shop">${SHOP.map(item)}${isLead() ? H`<div class="shopitem"><div><b>🪪 Neue Planstelle</b></div><button class="btn" data-plan="1">${planPreis()} VP</button></div>` : ""}</div><p id="shopmsg" class="msg"></p><button class="btn red" data-close="1">Schließen</button></div>`
}
$("#shopbtn").addEventListener("click", () => {
  if (!me) return
  queueModal(() => {
    renderShop()
    modal.onclick = e => {
      if (e.target.closest("[data-close]")) return nextModal()
      const sm = t => { const m = modal.querySelector("#shopmsg"); if (m) m.textContent = t }
      if (e.target.closest("[data-plan]")) { const p = planPreis(); if (vp < p || staff.length + planDue.length >= 7) return sm("Nicht möglich."); vp -= p; planDue.push(done + 6); renderStatus(); renderShop(); save(); return }
      const b = e.target.closest("[data-buy]"); if (!b) return
      const s = SHOP.find(x => x.id === b.dataset.buy); if (!s || inv[s.id]) return
      if (vp < s.p) return sm("Haushaltsmittel nicht ausreichend.")
      vp -= s.p; inv[s.id] = { s: "b", due: done + ri(3, 6) }; renderStatus(); renderShop(); save(); sm(`„${s.n}“ bestellt. Ausschreibung läuft.`)
    }
  })
})
function checkLieferung() {
  for (const s of SHOP) { const st = inv[s.id]; if (st?.s === "b" && done >= st.due) { st.s = "d"; if (Math.random() < .35) st.v = `${s.n} (${rnd(["Modell 1987", "in Beige", "vom günstigsten Anbieter"])})`; stats.beschafft = (stats.beschafft || 0) + 1; infoModal("Wareneingang", "Lieferung eingetroffen", `${s.i} ${st.v || s.n}. ${s.d}`, "Quittieren") } }
  if (isLead()) { const ready = planDue.filter(d => done >= d); if (ready.length) { planDue = planDue.filter(d => done < d); for (const _ of ready) { const ns = mkStaff(role === "al"); staff.push(ns); stats.planstellen = (stats.planstellen || 0) + 1; toast(`${ns.name} tritt den Dienst an.`) } renderMgmt() } }
}

/* ---------- Kollegium ---------- */
const STUPS = ["Kommst du mit in die Kantine?", "Hast du mal einen Locher?", "Achtung, die Hausleitung kommt!", "Kaffee ist fertig.", "Du bist noch stumm!", "Viel Erfolg bei der Pressekonferenz!"]
const stupsCool = new Map()
function fromForward(x) {
  if (!x || typeof x !== "object" || !MECH[x.mech] || (x.mech === "feuer" || SP_MECHS.includes(x.mech))) return null
  const s = (v, n) => typeof v === "string" ? clip(v, n) : "", extra = { prio: "Weitergeleitet" }
  for (const [k, n] of [["title", 160], ["az", 40], ["grund", 170], ["ref", 60]]) if (s(x[k], n)) extra[k] = s(x[k], n)
  if (Number.isInteger(x.n) && NMAX[x.mech] && x.n >= 2 && x.n <= NMAX[x.mech]) extra.n = x.n
  if (x.mech === "kaffee" && Number.isInteger(x.k) && x.k >= 2 && x.k <= 9) extra.k = x.k
  if (x.mech === "wait" && typeof x.sec === "number" && x.sec >= 3 && x.sec <= 30) extra.sec = x.sec
  if (x.mech === "sign" && s(x.phrase, 90).length >= 4) extra.phrase = s(x.phrase, 90)
  if (x.mech === "fax" && typeof x.num === "string" && /^\d{6,12}$/.test(x.num)) extra.num = x.num
  return makeTask(x.mech, extra)
}
function startKollegium() {
  try {
    cartridge.presence(people => { online = Array.isArray(people) ? people : []; renderDienst() })
    cartridge.on("stups", (d, from) => { if (!d || d.to !== me.id || !STUPS[d.i]) return; toast(`${from?.name || "Jemand"} stupst Sie an: „${STUPS[d.i]}“`) })
    cartridge.on("fwd", (d, from) => { if (!d || d.to !== me.id || azubi || isSt()) return; const t = fromForward(d.t); if (!t) return; t.fwd = clip(from?.name || "jemand", 40); inbox.unshift(t); renderInbox(); toast(`${t.fwd} hat Ihnen einen Vorgang weitergeleitet. Typisch.`); save() })
  } catch (e) { console.warn(e) }
}
$("#dienst").addEventListener("click", e => { const b = e.target.closest("[data-stups]"); if (!b || !me) return; const id = b.dataset.stups; if ((stupsCool.get(id) || 0) > Date.now()) return; stupsCool.set(id, Date.now() + 10000); try { Promise.resolve(cartridge.send("stups", { to: id, i: ri(0, STUPS.length - 1) })).catch(() => {}) } catch {} toast("Angestupst.") })
function forward(t) {
  if (t.azubi || MINI.slice(-4).includes(t.mech)) return toast("Das müssen Sie selbst machen.")
  const others = online.filter(p => p && p.id && p.id !== me.id)
  if (t.mech === "feuer" || !others.length) return toast("Niemand da, der das übernehmen könnte.")
  const p = rnd(others), payload = { mech: t.mech, title: t.title, az: t.az, grund: t.grund, ref: t.ref }
  for (const k of ["n", "k", "sec", "phrase", "num"]) if (t[k] != null) payload[k] = t[k]
  try { Promise.resolve(cartridge.send("fwd", { to: p.id, t: payload })).catch(() => {}) } catch { return }
  cleanup?.(); cleanup = null; inbox = inbox.filter(x => x.id !== t.id); refill(); activeId = null
  stats.forward = (stats.forward || 0) + 1; vp += 2; adjustAnsehen(-1); toast(`An ${p.name || "jemanden"} weitergeleitet (+2 VP).`)
  renderAll(); renderIdle(); checkOrden(); save()
}

/* ---------- Hausleitung ---------- */
function onWechsel(oldL) {
  const oldAn = ansehen; let kommMsg = "", einst = false
  if (isMin()) kommMsg = "Die neue Amtsleitung macht Ihnen ihre Aufwartung."
  else if (isSt()) { if (oldAn < 45) einst = true; else kommMsg = "Die neue Hausleitung hält an Ihnen fest. Vorerst." }
  else if (isLead() && komm) { if (oldAn >= 60) { komm = false; kommMsg = `Ihre ${roleName()} wird endgültig.` } else if (oldAn < 35) { demote(); kommMsg = "Die neue Leitung bringt eigenes Personal mit. Ihre kommissarische Funktion endet." } else kommMsg = "Ihre kommissarische Beauftragung wird verlängert." }
  ansehen = has("stuhl") ? 60 : 50; pgShown = false; stats.leitungen = (stats.leitungen || 0) + 1
  if (!azubi && !isSt() && !einst) inbox.unshift(makeTask("sign", { phrase: L.motto, title: "Neues Leitbild der Hausleitung zur Kenntnis nehmen", prio: "Leitungssache" }))
  if (isLead()) info = 40
  makeZiele()
  const idx = lIdx, recall = hoActive() && typeof L.ho === "number" && L.ho < .5
  queueModal(() => { modal.innerHTML = H`<div class="card urkunde"><p class="px tiny">Hausmitteilung</p><h3 class="px">Die Hausleitung wechselt!</h3>${oldL ? H`<p>${oldL.name} ${rnd(FAREWELL)}.</p>` : ""}<img class="spr" src="${LSPR[idx]}" width="72" alt=""><p>Neu: <b>${LEITUNGEN[idx].name}</b></p><p class="phrase">${LEITUNGEN[idx].motto}</p><p>${LEITUNGEN[idx].effekt}</p>${kommMsg ? H`<p><b>${kommMsg}</b></p>` : ""}<button class="btn red" data-close="1">Zur Kenntnis genommen</button></div>` })
  if (einst) ruhestand(true)
  if (recall) endHO(true)
  renderAll(); if (!activeId) renderIdle(); checkOrden(); save()
}
function startHaus() {
  haus.watch(list => {
    const d = list.find(x => x.id === "leitung")
    if (!d) { haus.doc("leitung").create({ idx: ri(0, LEITUNGEN.length - 1), since: cartridge.now(), n: 0 }).catch(() => {}); return }
    hausDoc = d
    const ni = LEITUNGEN[d.idx] ? d.idx : 5
    if (ni !== lIdx) { const first = lIdx < 0, old = first ? (savedLseen != null && savedLseen !== ni && LEITUNGEN[savedLseen] ? LEITUNGEN[savedLseen] : null) : L; lIdx = ni; L = LEITUNGEN[ni]; applyTheme(); if (old) onWechsel(old); else if (first && zielLeit !== lIdx) { makeZiele(); save() } }
    renderAll(); if (!activeId) renderIdle()
  }, e => console.warn("haus:", e.hint))
}
function maybeWechsel() { if (!hausDoc || wechselPending || cartridge.now() - hausDoc.since < PERIOD) return; wechselPending = true; setTimeout(async () => { try { const cur = await haus.doc("leitung").get(); if (cur && cartridge.now() - cur.since >= PERIOD) { let ni; do { ni = ri(0, LEITUNGEN.length - 1) } while (ni === cur.idx); await haus.doc("leitung").set({ idx: ni, since: cartridge.now(), prev: cur.idx, n: (cur.n || 0) + 1 }) } } catch (e) {} finally { wechselPending = false } }, ri(0, 8000)) }
$("#mv").addEventListener("click", async () => { if (!me || !hausDoc || vp < 50) return toast("Dafür fehlen 50 VP."); vp -= 50; let ni; do { ni = ri(0, LEITUNGEN.length - 1) } while (ni === hausDoc.idx); try { await haus.doc("leitung").set({ idx: ni, since: cartridge.now(), prev: hausDoc.idx, n: (hausDoc.n || 0) + 1 }); logBuch("hat ein Misstrauensvotum eingereicht (angenommen, 1:0)", -50) } catch (e) { vp += 50 } renderStatus(); save() })
$("#ruhe").addEventListener("click", () => { if (!me || rankFor(vp) < 12) return; queueModal(() => { modal.innerHTML = H`<div class="card urkunde"><h3 class="px">Ruhestand &amp; Reaktivierung</h3><p>VP auf 0, Funktion endet, Ehrennadeln und Ausstattung bleiben. Ein Stern: +10 % VP dauerhaft.</p><div class="pick"><button class="btn red" data-yes="1">Ruhestand (★ +1)</button><button class="btn ghost" data-close="1">Noch bleiben</button></div></div>`; modal.onclick = e => { if (e.target.closest("[data-close]")) return nextModal(); if (e.target.closest("[data-yes]")) { nextModal(); ruhestand(false) } } }) })

/* ---------- Vorgänge ---------- */
$("#inbox").addEventListener("click", e => { const b = e.target.closest(".task"); if (b) openTask(+b.dataset.id) })
$("#sgrid").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b || !me) return; if (azubi) return toast("Erst nach der Ausbildung."); const t = makeTask(b.dataset.s, { prio: "Sonderdienst", self: true }); delete t.frist; inbox.unshift(t); renderInbox(); openTask(t.id) })
const taskHead = t => H`<div class="vhead"><div><div class="az">Az. ${t.az} · ${t.ref}${t.fwd ? ` · von ${t.fwd}` : ""}</div><h3>${showTitle(t)}</h3><div class="grund">${t.grund}</div></div><div class="vp">${t.azubi ? (t.prio === "Prüfung" ? "PRÜFUNG" : "AUSBILDUNG") : "+" + effVP(t)}</div></div>`
function openTask(id) {
  const t = inbox.find(x => x.id === id); if (!t) return
  cleanup?.(); cleanup = null; activeId = id; curTask = t; renderInbox()
  const ws = $("#ws"), back = () => { cleanup?.(); cleanup = null; activeId = null; curTask = null; renderInbox(); renderIdle() }
  if (isLead() && !t.self && !t.azubi && t.mech !== "feuer") {
    ws.innerHTML = H`${taskHead(t)}<p class="hint">Wen beauftragen Sie?</p><div class="pick" id="dl">${staff.map(s => H`<button class="btn ghost" data-st="${s.id}">${s.name} · ${staffState(s)}${s.likes.includes(t.mech) ? " · ★ mag das" : s.hates === t.mech ? " · ✗ hasst das" : ""}</button>`)}</div><div class="wsfoot"><button class="btn ghost" id="zur">Übersicht</button><button class="btn ghost" id="self">Selbst erledigen</button><button class="btn ghost" id="unz">Unzuständig</button></div>`
    $("#dl").addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (!b) return; const s = staff.find(x => x.id === b.dataset.st); if (s) assign(s, t) })
    $("#zur").addEventListener("click", back); $("#self").addEventListener("click", () => { t.self = true; openTask(t.id) }); $("#unz").addEventListener("click", () => reject(t)); return
  }
  if (hoActive() && HO_BLOCK.includes(t.mech)) { ws.innerHTML = H`${taskHead(t)}<div class="hoblock"><p><b>Das geht nicht von zu Hause.</b> Das Gerät steht im Büro.</p><div class="pick" id="hb"><button class="btn ghost" data-hb="later">Auf den Bürotag verschieben</button><button class="btn ghost" data-hb="fwd">An Kolleg/in im Büro weiterleiten</button></div></div>`; $("#hb").addEventListener("click", e => { const b = e.target.closest("[data-hb]"); if (!b) return; if (b.dataset.hb === "later") { t.prio = "Bürotag"; back() } else forward(t) }); return }
  const stTask = SP_MECHS.includes(t.mech)
  ws.innerHTML = H`${taskHead(t)}<div id="mech" class="${stTask ? "stbox" : ""}"></div><div class="wsfoot">${isLead() || t.azubi ? H`<button class="btn ghost" id="zur">Übersicht</button>` : ""}${t.azubi || stTask ? "" : H`<button class="btn ghost" id="fwdb">Weiterleiten</button><button class="btn ghost" id="unz">${L.buzz ? "Ins Backlog" : "Unzuständig"}</button>`}${stTask ? H`<button class="btn ghost" id="zur">Später</button>` : ""}</div>`
  $("#unz")?.addEventListener("click", () => reject(t)); $("#fwdb")?.addEventListener("click", () => forward(t)); $("#zur")?.addEventListener("click", back)
  cleanup = (stTask && t.mech !== "auftritt" ? SP.play(t, $("#mech")) : MECHFN[t.mech](t, $("#mech"))) || null
  setDoing(MECH[t.mech].doing); if (innerWidth < 1050) ws.scrollIntoView({ behavior: "smooth", block: "start" })
}

/* Generisches Auswahlspiel für die Spitze des Hauses */
function choiceGame(t, el, gen, { T = 0, maxErr = 1, pre = null, onOk, onBad } = {}) {
  let rounds, i, err, errT = 0, tm = null, phase
  const start = () => { rounds = gen(); i = 0; err = 0; if (pre) { el.innerHTML = H`${pre.html()}<div class="btns"><button class="btn red" id="cgr">${pre.btn}</button></div>`; el.querySelector("#cgr").onclick = ask; tm = setTimeout(ask, pre.sec * 1000) } else ask() }
  const ask = () => {
    clearTimeout(tm); phase = "ask"
    const r = rounds[i]
    let opts = r.o.map((o, k) => ({ ...o, ok: k === 0 }))
    if (has("redenschreiber") && (t.mech === "presse" || t.mech === "auftritt")) opts = opts.slice(0, 2)
    opts = shuffle(opts)
    el.innerHTML = H`<p class="hint">${r.h || ""}</p><p class="phrase">${r.p}</p>${T ? H`<div class="ftimer"><i style="animation-duration:${T}ms"></i></div>` : ""}<div class="pick" id="cg">${opts.map((o, k) => H`<button class="btn ghost" data-k="${k}">${o.t}</button>`)}</div><p class="small">${i + 1}/${rounds.length} · Patzer ${err}/${maxErr + 1}</p><p class="msg" id="cgm"></p>`
    el.querySelector("#cg").onclick = e => { const b = e.target.closest("[data-k]"); if (b && phase === "ask") answer(opts[+b.dataset.k]) }
    if (T) tm = setTimeout(() => answer({ ok: false, why: "Zu langsam. Die Gelegenheit ist vorbei." }), T)
  }
  const answer = o => {
    clearTimeout(tm); phase = "wait"
    const m = el.querySelector("#cgm")
    if (o.ok) { blip(800, .06); onOk?.(); m.style.color = "#2a9d8f"; m.textContent = rounds[i].r || "Gut gemacht." }
    else { err++; errT++; bad(); onBad?.(); m.textContent = o.why || rnd(["Das steht morgen auf Seite 1.", "Der Ausschnitt geht viral.", "Die Pressestelle seufzt hörbar."]) }
    el.querySelectorAll("#cg button").forEach(b => b.disabled = true)
    tm = setTimeout(() => { if (err > maxErr) { toast("Zu viele Patzer. Neuer Anlauf."); start() } else if (++i >= rounds.length) { t.vp = Math.max(20, Math.round(t.vp * (1 - errT * .1))); complete(t) } else ask() }, 1600)
  }
  start(); return () => clearTimeout(tm)
}

const MECHFN = {
  briefing(t, el) {
    let F = []
    return choiceGame(t, el, () => { F = shuffle([...FAKTEN]).slice(0, 4).map(f => f()); return F.map(f => ({ h: "Der Fahrstuhl fährt. Die Ministerin fragt:", p: f.q, r: "„Gut, dass Sie das wissen.“", o: [{ t: f.v }, ...f.alt.map(a => ({ t: a, why: "Falsch. Die Ministerin nennt die Zahl heute Abend im Fernsehen." }))] })) },
      { T: 7000, maxErr: 1, pre: { btn: "Fahrstuhl fährt los", sec: 14, html: () => H`<p class="hint">Sie haben 14 Sekunden für den Sprechzettel. Dann steigt die Ministerin ein, und der Zettel bleibt draußen.</p><div class="slip"><b>Sprechzettel</b><ul>${F.map(f => H`<li>${f.k}: <b>${f.v}</b></li>`)}</ul></div>` }, onOk: () => SP.add("presse", 2) })
  },
  presse(t, el) { return choiceGame(t, el, () => shuffle([...PRESSE]).slice(0, 4).map(q => ({ ...q, h: "Pressekonferenz. Blitzlicht. Eine Journalistin fragt:", r: "Souverän. Niemand kann daraus eine Schlagzeile machen." })), { T: 9000, maxErr: 1, onOk: () => SP.add("presse", 5), onBad: () => SP.add("presse", -8) }) },
  auftritt(t, el) { return choiceGame(t, el, () => GRUSS(rnd(ANLASS)), { maxErr: 1, onOk: () => SP.add("presse", 2), onBad: () => SP.add("presse", -4) }) },
  anfrage(t, el) { return choiceGame(t, el, () => shuffle([...ANFRAGEN]).slice(0, 3).map(q => ({ ...q, h: "Kleine Anfrage. Gesucht: technisch korrekt, aber nichtssagend.", r: "Formal einwandfrei. Inhaltlich leer. Perfekt." })), { maxErr: 1 }) },
  stamp(t, el) {
    const step = has("stempel2") ? 2 : 1
    el.innerHTML = H`<p class="hint">Klicken Sie ${t.n}× auf das Schriftstück.</p><div class="sheet" id="sheet"><div class="doc"><b>${t.title}</b><br>Az. ${t.az}<br><br>Hiermit wird der Eingang des Eingangs bestätigt.<br><br>i. A. ____________</div></div><p class="px tiny">Stempel: <span id="sc">0</span> / ${t.n}</p>`
    let c = 0; const sh = el.querySelector("#sheet")
    sh.addEventListener("pointerdown", ev => { if (c >= t.n) return; const r = sh.getBoundingClientRect(), s = document.createElement("div"); s.className = "imprint"; s.textContent = rnd(STEMPEL); s.style.left = (ev.clientX - r.left) + "px"; s.style.top = (ev.clientY - r.top) + "px"; s.style.setProperty("--r", ri(-25, 25) + "deg"); sh.appendChild(s); c = Math.min(t.n, c + step); el.querySelector("#sc").textContent = c; blip(90, .1); if (c >= t.n) setTimeout(() => complete(t), 450) })
  },
  wait(t, el) {
    const total = t.sec * 1000 * (L.wait || 1)
    el.innerHTML = H`<p class="hint">Der Vorgang liegt bei ${t.ref}. Nachfragen verzögert.</p><div class="waitbox"><img class="spr" src="${SPR.hour}" width="40" alt=""><div class="seg" id="seg">${segs20()}</div></div><p id="wmsg" class="msg"></p><div class="btns"><button class="btn" id="ask">Nachfragen</button></div>`
    let p = 0, last = performance.now(), fin = false
    const sg = el.querySelectorAll("#seg i"), msg = el.querySelector("#wmsg")
    const iv = setInterval(() => { const now = performance.now(); p += now - last; last = now; sg.forEach((s, i) => s.classList.toggle("on", i < Math.min(20, Math.floor(p / total * 20)))); if (p >= total && !fin) { fin = true; clearInterval(iv); setTimeout(() => complete(t), 600) } }, 200)
    el.querySelector("#ask").addEventListener("click", () => { if (fin) return; p = 0; bad(); msg.textContent = "Nachfrage erfasst. Frist neu angelaufen." })
    return () => clearInterval(iv)
  },
  sort(t, el) {
    const nums = new Set(); while (nums.size < t.n) nums.add(ri(100, 999))
    const sorted = [...nums].sort((a, b) => a - b), arr = shuffle([...nums])
    el.innerHTML = H`<p class="hint">Aufsteigend ablegen.</p><div class="ablage" id="abl"></div><div class="akten">${arr.map(n => H`<button class="akte" data-n="${n}"><img class="spr" src="${SPR.folder}" width="42" alt=""><span>Az. ${n}</span></button>`)}</div><p id="smsg" class="msg"></p>`
    let idx = 0
    const abl = el.querySelector("#abl"), drawAbl = () => { abl.innerHTML = H`${sorted.slice(0, idx).map(n => H`<span class="tag">${n}</span>`)}` }
    el.querySelector(".akten").addEventListener("click", ev => { const b = ev.target.closest(".akte"); if (!b || b.classList.contains("filed")) return; if (+b.dataset.n === sorted[idx]) { b.classList.add("filed"); idx++; drawAbl(); if (idx === sorted.length) setTimeout(() => complete(t), 400) } else { idx = 0; drawAbl(); el.querySelectorAll(".akte").forEach(a => a.classList.remove("filed")); el.querySelector("#smsg").textContent = "Ablage fehlerhaft. Von vorn."; bad() } })
  },
  count(t, el) {
    el.innerHTML = H`<p class="hint">Büroklammern zählen. Radiergummis zählen nicht.</p><div class="count" id="cnt"></div><div class="row2"><input class="field" id="cin" type="number" inputmode="numeric"><button class="btn green" id="cok">Melden</button></div><p id="cmsg" class="msg"></p>`
    const area = el.querySelector("#cnt"), cells = shuffle(Array.from({ length: 24 }, (_, i) => i))
    cells.slice(0, t.n + ri(1, 4)).forEach((c, i) => { const img = new Image(), isClip = i < t.n; img.alt = ""; img.src = isClip ? rnd(SPR.clips) : SPR.eraser; img.className = "spr item" + (!isClip && has("lupe") ? " faded" : ""); img.style.left = ((c % 6 + .1 + Math.random() * .4) / 6 * 100) + "%"; img.style.top = ((Math.floor(c / 6) + .05 + Math.random() * .35) / 4 * 100) + "%"; img.style.transform = `rotate(${ri(-50, 50)}deg)`; area.appendChild(img) })
    const inp = el.querySelector("#cin"), check = () => { if (inp.value === "") return; if (+inp.value === t.n) complete(t); else { t.vp = Math.max(5, t.vp - 3); el.querySelector("#cmsg").textContent = "Zweitzählung angeordnet."; bad() } }
    el.querySelector("#cok").addEventListener("click", check); inp.addEventListener("keydown", e => { if (e.key === "Enter") check() })
  },
  sign(t, el) {
    el.innerHTML = H`<p class="hint">Vermerk wortgetreu übertragen:</p><blockquote class="phrase">${t.phrase}</blockquote><input class="field" id="sin" autocomplete="off" spellcheck="false"><div class="btns"><button class="btn green" id="sok">Unterzeichnen</button></div><p id="smsg" class="msg"></p>`
    const inp = el.querySelector("#sin"), norm = s => s.trim().replace(/\s+/g, " ").replace(/[„“”"]/g, "'")
    inp.addEventListener("paste", e => { e.preventDefault(); el.querySelector("#smsg").textContent = "Einfügen ist gem. Dienstanweisung 12/2003 untersagt." })
    const check = () => { if (norm(inp.value) === norm(t.phrase)) complete(t); else { el.querySelector("#smsg").textContent = "Abweichung vom Wortlaut."; bad() } }
    el.querySelector("#sok").addEventListener("click", check); inp.addEventListener("keydown", e => { if (e.key === "Enter") check() }); inp.focus()
  },
  fax(t, el) {
    const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"]
    el.innerHTML = H`<p class="hint">Faxnummer: <b>${t.num.slice(0, 4)} / ${t.num.slice(4)}</b></p><div class="fax"><div class="faxdisp" id="fd">NUMMER WÄHLEN</div><div class="keypad">${KEYS.map(k => H`<button class="key" data-k="${k}">${k}</button>`)}</div><div class="btns">${has("kurzwahl") ? H`<button class="btn ghost" id="fkw">Kurzwahl</button>` : ""}<button class="btn ghost" id="fclr">Löschen</button><button class="btn green" id="fsend">Senden</button></div></div><p id="fmsg" class="msg"></p>`
    let dial = "", tries = 0, tm = null
    const fd = el.querySelector("#fd"), msg = el.querySelector("#fmsg"), reset = () => { dial = ""; fd.textContent = "NUMMER WÄHLEN" }
    el.querySelector(".keypad").addEventListener("click", e => { const k = e.target.closest(".key"); if (!k) return; dial += k.dataset.k; fd.textContent = dial; blip(600 + KEYS.indexOf(k.dataset.k) * 45, .07, "sine") })
    el.querySelector("#fkw")?.addEventListener("click", () => { dial = t.num; fd.textContent = dial })
    el.querySelector("#fclr").addEventListener("click", reset)
    el.querySelector("#fsend").addEventListener("click", () => { if (dial.replace(/\D/g, "") !== t.num) { msg.textContent = "Kein Anschluss unter dieser Nummer."; reset(); return bad() } if (++tries < 3 && Math.random() < .5) { msg.textContent = "Gegenstelle besetzt."; return reset() } fd.textContent = "KRRZZZ … PIIIEP … OK"; blip(1650, .3, "sawtooth"); tm = setTimeout(() => complete(t), 1200) })
    return () => clearTimeout(tm)
  },
  copy(t, el) {
    el.innerHTML = H`<p class="hint">${t.n} Kopien. Kopierer „Flur_2“ staut gern.</p><div class="copier"><div class="cdisp" id="cd">BEREIT · 0/${t.n}</div><div class="btns"><button class="btn green" id="cgo">KOPIEREN</button></div><div id="jam"></div><div class="stack" id="stk"></div></div><p id="cmsg" class="msg"></p>`
    let c = 0, jam = null, pos = 0, tm = null
    const go = el.querySelector("#cgo"), cd = el.querySelector("#cd"), jamEl = el.querySelector("#jam")
    const drawJam = () => { jamEl.innerHTML = jam ? H`<p class="jamtxt">PAPIERSTAU! Klappe ${jam.join(", dann ")}.</p><div class="flaps">${["A", "B", "C", "D", "E"].map(f => H`<button class="flap" data-f="${f}">${f}</button>`)}</div>` : "" }
    go.addEventListener("click", () => { if (jam || go.disabled) return; go.disabled = true; tm = setTimeout(() => { if (Math.random() < (L.jam ?? .22)) { jam = shuffle(["A", "B", "C", "D", "E"]).slice(0, 3); pos = 0; drawJam(); return } c++; el.querySelector("#stk").appendChild(document.createElement("i")); cd.textContent = `BEREIT · ${c}/${t.n}`; if (c >= t.n) tm = setTimeout(() => complete(t), 400); else go.disabled = false }, 450) })
    jamEl.addEventListener("click", e => { const b = e.target.closest(".flap"); if (!b || !jam || b.classList.contains("open")) return; if (b.dataset.f === jam[pos]) { b.classList.add("open"); if (++pos === jam.length) { jam = null; drawJam(); go.disabled = false } } else { pos = 0; jamEl.querySelectorAll(".flap").forEach(f => f.classList.remove("open")); el.querySelector("#cmsg").textContent = "Falsche Klappe."; bad() } })
    return () => clearTimeout(tm)
  },
  form(t, el) {
    const labels = shuffle([...FORMFELDER]).slice(0, 5)
    let target; do { target = labels.map(() => Math.random() < .5) } while (!target.some(Boolean) || target.every(Boolean))
    const k = target.filter(Boolean).length, rules = [{ txt: `Genau ${k} Felder ankreuzen.`, ok: v => v.filter(Boolean).length === k }]
    const types = [{ valid: (a, b) => !target[a] || target[b], make: (a, b) => ({ txt: `Wer ${a + 1} ankreuzt, muss auch ${b + 1} ankreuzen.`, ok: v => !v[a] || v[b] }) }, { valid: (a, b) => !(target[a] && target[b]), make: (a, b) => ({ txt: `${a + 1} und ${b + 1} schließen einander aus.`, ok: v => !(v[a] && v[b]) }) }, { valid: (a, b) => target[a] !== target[b], make: (a, b) => ({ txt: `Entweder ${a + 1} oder ${b + 1}.`, ok: v => v[a] !== v[b] }) }]
    const seen = new Set(); let guard = 0
    while (rules.length < 4 && guard++ < 300) { const ty = rnd(types), a = ri(0, 4), b = ri(0, 4); if (a === b) continue; const key = Math.min(a, b) + "-" + Math.max(a, b); if (seen.has(key) || !ty.valid(a, b)) continue; seen.add(key); rules.push(ty.make(a, b)) }
    const v = labels.map(() => false)
    el.innerHTML = H`<div class="formblatt"><ol class="rules">${rules.map(r => H`<li>${r.txt}</li>`)}</ol><div class="fields">${labels.map((l, i) => H`<button class="chk" data-i="${i}"><b>${i + 1}.</b> ${l}</button>`)}</div></div><div class="btns"><button class="btn green" id="fok">Einreichen</button></div><p id="fmsg" class="msg"></p>`
    el.querySelector(".fields").addEventListener("click", e => { const b = e.target.closest(".chk"); if (!b) return; const i = +b.dataset.i; v[i] = !v[i]; b.classList.toggle("on", v[i]) })
    el.querySelector("#fok").addEventListener("click", () => { const bi = rules.findIndex(r => !r.ok(v)); if (bi < 0) complete(t); else { el.querySelector("#fmsg").textContent = `Verstoß gegen Hinweis ${bi + 1}.`; bad() } })
  },
  umlauf(t, el) {
    const pool = shuffle([...REF, ...UMLAUF_EXTRA]), route = [...pool.slice(0, t.n), "Absender (Sie)"], others = pool.slice(t.n)
    let step = 0, opts = [], phase = "vert"
    const showVert = note => { phase = "vert"; el.innerHTML = H`<p class="hint">Verteiler einprägen.</p><ol class="vert">${route.map(r => H`<li>${r}</li>`)}</ol><div class="btns"><button class="btn green" id="ugo">In Umlauf geben</button></div><p class="msg">${note}</p>` }
    const showStep = () => { phase = "step"; const correct = route[step]; opts = shuffle([correct, ...shuffle([...new Set([...others, ...route])].filter(x => x !== correct)).slice(0, 3)]); el.innerHTML = H`<p class="hint">Station ${step + 1}/${route.length}. Weiter an:</p><div class="pick">${opts.map((o, i) => H`<button class="btn ghost" data-o="${i}">${o}</button>`)}</div>` }
    el.addEventListener("click", e => { if (phase === "vert" && e.target.closest("#ugo")) { step = 0; return showStep() } const b = e.target.closest("[data-o]"); if (!b || phase !== "step") return; if (opts[+b.dataset.o] === route[step]) { if (++step === route.length) { phase = "done"; complete(t) } else showStep() } else { bad(); showVert("Mappe verschollen. Neu in Umlauf geben.") } })
    showVert("")
  },
  termin(t, el) {
    const people = shuffle([...KOLLEGEN]).slice(0, 4), slots = []
    for (const d of ["Mo", "Di", "Mi", "Do", "Fr"]) for (const h of ["09:00", "14:00"]) slots.push(`${d} ${h}`)
    const free = ri(0, 9), busy = people.map(() => slots.map((_, i) => i !== free && Math.random() < .35))
    slots.forEach((_, i) => { if (i !== free && !busy.some(b => b[i])) busy[ri(0, 3)][i] = true })
    const hol = new Set(has("kalender") ? shuffle(slots.map((_, i) => i).filter(i => i !== free)).slice(0, 3) : [])
    el.innerHTML = H`<p class="hint">Den Termin finden, an dem alle können.</p><div class="tbl"><table class="termin"><thead><tr><th>Termin</th>${people.map(p => H`<th>${p}</th>`)}</tr></thead><tbody>${slots.map((s, i) => H`<tr class="${hol.has(i) ? "feiertag" : ""}"><td><button class="slot" data-i="${i}">${s}</button></td>${busy.map(b => H`<td class="${b[i] ? "no" : "ok"}">${b[i] ? "✗" : "✓"}</td>`)}</tr>`)}</tbody></table></div><p id="tmsg" class="msg"></p>`
    el.querySelector("tbody").addEventListener("click", e => { const b = e.target.closest(".slot"); if (!b || hol.has(+b.dataset.i)) return; if (+b.dataset.i === free) complete(t); else { el.querySelector("#tmsg").textContent = "Da ist jemand in einer Besprechung zur Vorbereitung dieser Besprechung."; bad() } })
  },
  kaffee(t, el) {
    const k = t.k, coins = L.kaffeePreis || 1
    let filter = false, pulver = 0, wasser = 0, kasse = 0, brewing = false
    const timers = []
    el.innerHTML = H`<p class="hint">DA-K 3: Pro Tasse ein Löffel, plus einer für die Kanne. Kasse: ${coins * 50} ct.</p><div class="kaffee"><div class="machine"><div class="tank"><div class="water" id="kw"></div><span class="mark" style="bottom:${k * 10}%">${k}</span></div><div class="mright"><div class="filterbox" id="kf"></div><div class="pot"><div class="coffee" id="kc"></div></div><div class="lamp" id="kl"></div></div></div>
      <div class="kpanel"><p>Bestellung: <b>${k} Tassen</b></p><p class="small" id="kst"></p><div class="btns" id="kb"><button class="btn ghost" data-a="filter">Filter</button><button class="btn ghost" data-a="pulver">+1 Löffel</button><button class="btn ghost" data-a="wasser">+1 Wasser</button>${has("becher") ? H`<button class="btn ghost" data-a="becher">Messbecher</button>` : ""}<button class="btn ghost" data-a="kasse">50 ct</button><button class="btn ghost" data-a="reset">Ausleeren</button><button class="btn green" data-a="start">An</button></div></div></div><p id="kmsg" class="msg"></p>`
    const q = s => el.querySelector(s), msg = q("#kmsg")
    const upd = () => { q("#kst").textContent = `Filter: ${filter ? "ja" : "nein"} · Pulver: ${pulver} · Wasser: ${wasser} · Kasse: ${kasse * 50}/${coins * 50} ct`; q("#kw").style.height = Math.min(100, wasser * 10) + "%"; q("#kf").textContent = filter ? `Filter + ${pulver}` : "kein Filter"; q("#kf").classList.toggle("on", filter) }
    q("#kb").addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b || brewing) return
      const a = b.dataset.a; msg.textContent = ""
      if (a === "filter") filter = true
      if (a === "pulver") { if (!filter) { msg.textContent = "Erst Filter einlegen."; bad() } else pulver++ }
      if (a === "wasser" && ++wasser > 10) { wasser = 0; bad() }
      if (a === "becher") wasser = k
      if (a === "kasse" && kasse < coins) kasse++
      if (a === "reset") { filter = false; pulver = 0; wasser = 0 }
      if (a === "start") { const fail = !filter ? "Kaffeesatz in der Kanne." : pulver !== k + 1 ? `${k} Tassen = ${k + 1} Löffel.` : wasser !== k ? "Falsche Wassermenge." : kasse < coins ? "Kaffeekasse nicht bedient." : null; if (fail) { msg.textContent = fail; bad() } else { brewing = true; q("#kl").classList.add("on"); let s = 0; const step = () => { s++; q("#kc").style.height = (k * 10 * s / 8) + "%"; blip(ri(80, 140), .18, "sine"); if (s < 8) timers.push(setTimeout(step, 400)); else timers.push(setTimeout(() => complete(t), 600)) }; step() } }
      upd()
    })
    upd(); return () => timers.forEach(clearTimeout)
  },
  post(t, el) {
    const rooms = ["1.101", "1.102", "1.103", "1.104", "1.105", "1.106", "1.107"], MIN = 40, MAX = 80
    let letters = Array.from({ length: t.n }, () => rnd(rooms)), pos = 0, busy = false, bonus = 0
    const chatted = new Set(), timers = [], t0 = performance.now()
    el.innerHTML = H`<p class="hint">Hauspost verteilen: nicht unter ${MIN} s, nicht über ${MAX} s. Plauschen füllt die Zeit.</p><div class="flur">${rooms.map(r => H`<div class="door"><span>${r}</span></div>`)}<img class="spr cart" id="cart" src="${SPR.beamter}" alt=""></div><div class="small">Zeit: <b id="pt">0</b> s · Briefe: <span id="pl"></span></div><div class="btns" id="pb"><button class="btn ghost" data-a="l">◀</button><button class="btn ghost" data-a="r">▶</button><button class="btn green" data-a="z">Zustellen</button><button class="btn" data-a="p">Plauschen</button><button class="btn red" data-a="done">Fertig</button></div><p id="pmsg" class="msg"></p>`
    const q = s => el.querySelector(s), msg = q("#pmsg"), doors = el.querySelectorAll(".door"), secs = () => (performance.now() - t0) / 1000
    const place = () => { q("#cart").style.left = `calc(${(pos + .5) / 7 * 100}% - 18px)`; doors.forEach((d, i) => d.classList.toggle("here", i === pos)) }
    const drawL = () => { q("#pl").textContent = letters.join(", ") || "leer" }
    const iv = setInterval(() => { q("#pt").textContent = Math.floor(secs()) }, 500)
    q("#pb").addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b || busy) return
      const a = b.dataset.a
      if (a === "l" || a === "r") { pos = clamp(pos + (a === "l" ? -1 : 1), 0, 6); place(); busy = true; timers.push(setTimeout(() => { busy = false }, 900)) }
      if (a === "z") { const here = rooms[pos]; if (letters.includes(here)) { letters = letters.filter(r => r !== here); doors[pos].classList.add("done") } drawL() }
      if (a === "p" && !chatted.has(pos)) { chatted.add(pos); bonus += 3; stats.plausch = (stats.plausch || 0) + 1; msg.textContent = `Flurfunk: ${rnd(FLURFUNK)}`; busy = true; timers.push(setTimeout(() => { busy = false }, 3500)) }
      if (a === "done") { const s = secs(); if (letters.length) { msg.textContent = "Noch Briefe im Wagen."; bad() } else if (s < MIN) { msg.textContent = `Übereifer! Noch ${Math.ceil(MIN - s)} s Gelassenheit.`; bad() } else { if (s > MAX) t.vp = Math.round(t.vp / 2); t.vp += bonus; complete(t) } }
    })
    place(); drawL(); return () => { clearInterval(iv); timers.forEach(clearTimeout) }
  },
  faxsort(t, el) {
    const DR = { v: "Vertraulich", p: "Papierkorb", z: "Ablage Z", w: "Wiedervorlage", e: "Eingang" }, ORDER = ["v", "p", "z", "w", "e"]
    const today = new Date(), fmtD = d => d.toLocaleDateString("de-DE"), shift = n => { const d = new Date(today); d.setDate(d.getDate() + n); return d }
    const gen = () => { const kind = rnd(ORDER), f = { kind, abs: rnd(["Hausmeisterei", "Registratur Ost", "Personalrat"]), frist: shift(ri(3, 60)) }; if (kind === "v") f.vert = 1; if (kind === "p") { f.werb = 1; f.abs = "Toner-Tom GmbH" } if (kind === "z") f.abs = "Referat Z II 4"; if (kind === "w") f.frist = shift(-ri(1, 60)); return f }
    let faxes = [], idx = 0, errors = 0, tm = null
    el.innerHTML = H`<p class="hint">Heute: <b>${fmtD(today)}</b>. Erste zutreffende Regel gilt.</p><ol class="rules"><li>VERTRAULICH → Vertraulich</li><li>Werbefax → Papierkorb</li><li>Referat Z → Ablage Z</li><li>Frist abgelaufen → Wiedervorlage</li><li>Sonst → Eingang</li></ol><div id="fx"></div><div class="drawers" id="dr">${ORDER.map(k => H`<button class="drawer" data-d="${k}">${DR[k]}</button>`)}</div><p id="xmsg" class="msg"></p>`
    const fx = el.querySelector("#fx")
    const show = () => { clearTimeout(tm); if (idx >= faxes.length) return errors > 2 ? begin() : complete(t); const f = faxes[idx]; fx.innerHTML = H`<div class="faxcard"><div class="fxtop">FAX ${idx + 1}/${faxes.length}</div><div>Absender: <b>${f.abs}</b></div>${f.werb ? H`<div>*** Werbefax ***</div>` : ""}<div>Frist: ${fmtD(f.frist)}</div>${f.vert ? H`<span class="vstamp">VERTRAULICH</span>` : ""}<div class="ftimer"><i></i></div></div>`; tm = setTimeout(() => { errors++; bad(); idx++; show() }, 9000) }
    const begin = () => { faxes = Array.from({ length: t.n }, gen); idx = 0; errors = 0; show() }
    el.querySelector("#dr").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (!b || idx >= faxes.length) return; if (b.dataset.d !== faxes[idx].kind) { errors++; el.querySelector("#xmsg").textContent = `Falsch: ${DR[faxes[idx].kind]}.`; bad() } idx++; show() })
    begin(); return () => clearTimeout(tm)
  },
  praezision(t, el) {
    let hits = 0, pos = 0, dir = 1, speed = .55, zone = { a: 40, w: 18 }, raf = 0, last = performance.now(), fin = false, tm = null
    el.innerHTML = H`<p class="hint">Siegel 5× in die grüne Zone (Leertaste).</p><div class="prec"><div class="zone" id="pz"></div><div class="needle" id="pn"></div></div><div class="btns"><button class="btn red" id="pgo">SIEGELN</button></div><div class="siegel" id="psg"></div>`
    const z = el.querySelector("#pz"), n = el.querySelector("#pn")
    const newZone = () => { const w = Math.max(7, 18 - hits * 2.5); zone = { a: ri(3, Math.floor(97 - w)), w }; z.style.left = zone.a + "%"; z.style.width = w + "%" }
    const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; pos += dir * speed * dt * 100; if (pos > 100) { pos = 100; dir = -1 } if (pos < 0) { pos = 0; dir = 1 } n.style.left = pos + "%"; raf = requestAnimationFrame(loop) }
    const hit = () => { if (fin) return; if (pos >= zone.a && pos <= zone.a + zone.w) { hits++; speed *= 1.22; if (hits >= 5) { fin = true; cancelAnimationFrame(raf); tm = setTimeout(() => complete(t), 600) } else newZone() } else { hits = Math.max(0, hits - 1); bad() } el.querySelector("#psg").innerHTML = H`${Array.from({ length: hits }, () => H`<i></i>`)}` }
    const kd = e => { if (e.code === "Space" && document.activeElement?.tagName !== "INPUT") { e.preventDefault(); hit() } }
    el.querySelector("#pgo").addEventListener("click", hit); document.addEventListener("keydown", kd); newZone(); raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); clearTimeout(tm); document.removeEventListener("keydown", kd) }
  },
  schredder(t, el) {
    const WEG = ["Duplikat", "Entwurf v7 (veraltet)", "Frist abgelaufen 1997", "Werbefax Toner"], BLEIBT = ["ORIGINAL (unterschrieben)", "Personalakte", "Urkunde mit Siegel"]
    let spawned = 0, resolved = 0, errors = 0, running = false, timers = []
    el.innerHTML = H`<p class="hint">Nur Duplikate, Entwürfe, Abgelaufenes und Werbung schreddern (anklicken).</p><div class="belt" id="belt"><div class="archiv">ARCHIV</div></div><p class="small">Bearbeitet: <span id="sr">0</span>/${t.n} · Fehler: <span id="se">0</span></p>`
    const belt = el.querySelector("#belt"), upd = () => { el.querySelector("#sr").textContent = resolved; el.querySelector("#se").textContent = errors }
    const stop = () => { running = false; timers.forEach(clearTimeout); timers = []; belt.querySelectorAll(".doc2").forEach(d => d.remove()) }
    const check = () => { upd(); if (errors > 2) { stop(); timers.push(setTimeout(begin, 2500)) } else if (resolved >= t.n) { stop(); complete(t) } }
    const spawn = () => { if (!running || spawned >= t.n) return; spawned++; const weg = Math.random() < .55, d = document.createElement("button"); d.className = "doc2"; d.textContent = weg ? rnd(WEG) : rnd(BLEIBT); d.dataset.w = weg ? "1" : "0"; d.style.top = rnd([10, 66, 122]) + "px"; belt.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.left = "calc(100% - 245px)" })); timers.push(setTimeout(() => { if (!running || d.dataset.done) return; d.dataset.done = "1"; d.remove(); resolved++; if (weg) { errors++; bad() } check() }, 5600)); timers.push(setTimeout(spawn, ri(900, 1500))) }
    belt.addEventListener("click", e => { const d = e.target.closest(".doc2"); if (!d || d.dataset.done || !running) return; d.dataset.done = "1"; d.style.left = getComputedStyle(d).left; d.classList.add("gone"); setTimeout(() => d.remove(), 260); resolved++; if (d.dataset.w !== "1") { errors++; bad() } check() })
    const begin = () => { stop(); spawned = 0; resolved = 0; errors = 0; upd(); running = true; spawn() }
    begin(); return () => stop()
  },
  telefon(t, el) {
    let ok = 0, node = TEL, caller = null, patience = 20, opts = [], busy = false, tm = null
    el.innerHTML = H`<p class="hint">Drei Anrufer richtig durchstellen.</p><div class="phone"><div class="caller" id="tc"></div><div class="seg pat" id="tp">${segs20()}</div><div class="ivr" id="ti"></div></div><p class="small">Verbunden: <span id="tok">0</span>/3</p><p id="tmsg" class="msg"></p>`
    const ti = el.querySelector("#ti"), sg = el.querySelectorAll("#tp i")
    const draw = () => { el.querySelector("#tc").textContent = caller.t; opts = [...node.o]; if (node !== TEL) opts.push({ k: "9", l: "zurück", back: 1 }); ti.innerHTML = H`<div class="pick">${opts.map((o, i) => H`<button class="btn ghost" data-t="${i}">[${o.k}] ${o.l}</button>`)}</div>`; sg.forEach((g, i) => g.classList.toggle("on", i < patience)) }
    const newCaller = () => { caller = rnd(CALLERS); patience = 20; node = TEL; busy = false; draw() }
    const iv = setInterval(() => { if (busy) return; patience--; sg.forEach((g, i) => g.classList.toggle("on", i < patience)); if (patience <= 0) { bad(); newCaller() } }, 1000)
    ti.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b || busy) return; const o = opts[+b.dataset.t]; if (o.back) { node = TEL; return draw() } if (o.c) { node = { o: o.c }; return draw() } if (o.z === caller.z) { el.querySelector("#tok").textContent = ++ok; busy = true; if (ok >= 3) { clearInterval(iv); tm = setTimeout(() => complete(t), 700) } else tm = setTimeout(newCaller, 700) } else { patience = Math.max(1, patience - 5); bad(); el.querySelector("#tmsg").textContent = `Falsch verbunden (${o.z}).`; node = TEL; draw() } })
    newCaller(); return () => { clearInterval(iv); clearTimeout(tm) }
  },
  reise(t, el) {
    const OKB = [["Bahnfahrt 2. Klasse", 29, 89], ["Hotel „Zur Akte“", 55, 80], ["Tagegeld (Pauschale)", 14, 14], ["Parkticket", 3, 12]], NOB = [["Bahnfahrt 1. Klasse", 90, 160], ["Suite „Ministerial“", 140, 290], ["Minibar", 6, 9], ["Schneekugel", 5, 15]]
    const mk = (arr, ok) => arr.map(([n, a, b]) => ({ t: n, a: ri(a, b), ok }))
    const items = shuffle([...shuffle(mk(OKB, true)).slice(0, 3), ...shuffle(mk(NOB, false)).slice(0, 3)]), sel = items.map(() => false), correct = items.filter(b => b.ok).reduce((s, b) => s + b.a, 0)
    el.innerHTML = H`<p class="hint">Erstattungsfähig: 2. Klasse, Hotel bis 80 €, Tagegeld, Parken. Nicht: 1. Klasse, Minibar, Souvenirs. Belege wählen, Summe eintragen.</p><div class="belege" id="bl">${items.map((b, i) => H`<button class="beleg" data-i="${i}">${b.t}<b>${b.a} €</b></button>`)}</div><div class="row2"><input class="field" id="rsum" type="number" inputmode="numeric"><button class="btn green" id="rok">Abrechnen</button></div><p id="rm" class="msg"></p>`
    const inp = el.querySelector("#rsum")
    el.querySelector("#bl").addEventListener("click", e => { const b = e.target.closest(".beleg"); if (!b) return; const i = +b.dataset.i; sel[i] = !sel[i]; b.classList.toggle("on", sel[i]); if (has("rechner")) inp.value = items.reduce((a, x, k) => a + (sel[k] ? x.a : 0), 0) })
    el.querySelector("#rok").addEventListener("click", () => { if (items.some((b, i) => sel[i] !== b.ok)) { bad(); el.querySelector("#rm").textContent = "Belegauswahl nicht korrekt." } else if (+inp.value !== correct) { bad(); el.querySelector("#rm").textContent = "Rechenfehler." } else complete(t) })
  },
  memory(t, el) {
    const codes = shuffle(["A38", "Z-17", "MV-1", "K-9", "F-08", "U-7b", "R-12", "S-4711", "B-21"]).slice(0, 8), cards = shuffle(codes.flatMap(c => [{ c, d: false }, { c, d: true }]))
    let open = [], matched = 0, tries = 0, lock = false, tm = null
    el.innerHTML = H`<p class="hint">Formular und Durchschlag (bläulich) paaren.</p><div class="mem" id="mg">${cards.map((k, i) => H`<button class="card2 ${k.d ? "dd" : ""}" data-i="${i}"><span class="back"></span><span class="front"><i>${k.d ? "Durchschlag" : "Formular"}</i><b>${k.c}</b></span></button>`)}</div>`
    el.querySelector("#mg").addEventListener("click", e => { const b = e.target.closest(".card2"); if (!b || lock || b.classList.contains("up") || b.classList.contains("done")) return; b.classList.add("up"); open.push(b); if (open.length < 2) return; tries++; const [a, c] = open, ka = cards[+a.dataset.i], kc = cards[+c.dataset.i]; if (ka.c === kc.c && ka.d !== kc.d) { a.classList.add("done"); c.classList.add("done"); open = []; if (++matched === 8) tm = setTimeout(() => complete(t), 500) } else { lock = true; if (tries > 12) bad(); tm = setTimeout(() => { a.classList.remove("up"); c.classList.remove("up"); open = []; lock = false }, 800) } })
    return () => clearTimeout(tm)
  },
  video(t, el) {
    const T = 4000 + (has("ringlicht") ? 1500 : 0), ACT = [["mic", "Mikro"], ["cam", "Kamera"], ["share", "Teilen"], ["hand", "Hand heben"], ["wave", "Winken"], ["nix", "Nichts tun"]]
    const PR = [{ p: "„… Ihre Einschätzung?“ Sie sind stumm.", a: "mic" }, { p: "Ihre Katze läuft durchs Bild.", a: "cam" }, { p: "„Können Sie das mal zeigen?“", a: "share" }, { p: "Wer übernimmt das federführend?", a: "nix" }, { p: "Alle winken zum Abschied.", a: "wave" }, { p: "„Wortmeldungen?“ Sie haben eine.", a: "hand" }]
    let ok = 0, pe = 0, cur = null, phase = "wait", tm = null
    el.innerHTML = H`<p class="hint">5× richtig reagieren, höchstens 3 Peinlichkeiten.</p><div class="vc"><div class="tiles">${[0, 1, 2].map(i => H`<div class="tile"><img class="spr" src="${PEOPLE[i]}" width="36" alt="">${KOLLEGEN[i]}</div>`)}<div class="tile me"><img class="spr" src="${SPR.beamter}" width="36" alt="">Sie</div></div><div class="vprompt" id="vpr"></div><div class="vbar" id="vb">${ACT.map(([k, l]) => H`<button class="btn ghost" data-v="${k}">${l}</button>`)}</div></div><p class="small">Richtig: <span id="vok">0</span>/5 · Peinlich: <span id="vpe">0</span>/3</p>`
    const vpr = el.querySelector("#vpr")
    const next = () => { phase = "prompt"; cur = rnd(PR); vpr.innerHTML = H`<b>${cur.p}</b><div class="ftimer"><i style="animation-duration:${T}ms"></i></div>`; tm = setTimeout(() => res(false), T) }
    const res = good => { clearTimeout(tm); phase = "wait"; if (good) ok++; else { pe++; bad() } if (pe >= 3) { ok = 0; pe = 0 } el.querySelector("#vok").textContent = ok; el.querySelector("#vpe").textContent = pe; if (ok >= 5) { vpr.textContent = "„Gut, dann machen wir das so.“"; tm = setTimeout(() => complete(t), 900) } else tm = setTimeout(next, 900) }
    el.querySelector("#vb").addEventListener("click", e => { const v = e.target.closest("[data-v]"); if (v && phase === "prompt") res(v.dataset.v === cur.a) })
    tm = setTimeout(next, 500); return () => clearTimeout(tm)
  },
  vpn(t, el) {
    const life = has("monitor2") ? 14000 : 8000, dropP = has("monitor2") ? .03 : .06
    let token = "", tokenAt = 0, phase = "token", prog = 0, iv = null, tm = null
    el.innerHTML = H`<p class="hint">Aktuellen Token-Code eingeben.</p><div class="vpn"><div class="token"><div class="tcode" id="tk"></div></div><div class="row2"><input class="field" id="vin" inputmode="numeric" autocomplete="off"><button class="btn green" id="vgo">Verbinden</button></div><div class="seg" id="vseg" style="margin-top:12px">${segs20()}</div><p class="small" id="vst"></p></div>`
    const tk = el.querySelector("#tk"), inp = el.querySelector("#vin"), sg = el.querySelectorAll("#vseg i"), drawProg = () => sg.forEach((g, i) => g.classList.toggle("on", i < Math.floor(prog / 5)))
    const newToken = () => { token = String(ri(100000, 999999)); tokenAt = Date.now(); tk.textContent = token }
    const tiv = setInterval(() => { if (phase === "token" && Date.now() - tokenAt >= life) newToken() }, 250)
    const connect = () => { if (phase !== "token") return; if (inp.value.trim() !== token) return bad(); phase = "conn"; iv = setInterval(() => { prog += ri(4, 9); drawProg(); if (Math.random() < dropP) { clearInterval(iv); phase = "token"; prog = 0; drawProg(); inp.value = ""; el.querySelector("#vst").textContent = "VPN getrennt."; bad(); newToken(); return } if (prog >= 100) { clearInterval(iv); phase = "done"; tm = setTimeout(() => complete(t), 600) } }, 500) }
    el.querySelector("#vgo").addEventListener("click", connect); inp.addEventListener("keydown", e => { if (e.key === "Enter") connect() })
    newToken(); return () => { clearInterval(tiv); clearInterval(iv); clearTimeout(tm) }
  },
  runde(t, el) {
    let hoefl = 50, zug = 0, fin = false, tm = null
    el.innerHTML = H`<p class="hint">Höflich entkommen, bevor die Mittagspause vorbei ist.</p><div class="runde"><div class="vets">${VET.map((v, i) => H`<div class="vet"><img class="spr" src="${VSPR[i]}" width="44" alt=""><b>${v.n}</b><small>${v.s}</small></div>`)}</div><div class="bubble" id="rb"></div></div><div class="small">Höflichkeit <span class="abar"><i id="rh"></i></span> · <span id="rz">0</span>/10</div><div class="pick" id="ro"><button class="btn ghost" data-r="nick">Nicken</button><button class="btn ghost" data-r="thema">„Und die Currywurst früher?“</button><button class="btn ghost" data-r="wider">„Das ist heute anders geregelt.“</button><button class="btn red" data-r="flucht">„Spannend! Ich muss leider …“</button></div><p id="rm" class="msg"></p>`
    const vets = el.querySelectorAll(".vet")
    const say = txt => { const i = ri(0, 2); vets.forEach((v, j) => v.classList.toggle("sp", j === i)); el.querySelector("#rb").textContent = `${VET[i].n}: „${txt}“` }
    const upd = () => { el.querySelector("#rh").style.width = hoefl + "%"; el.querySelector("#rz").textContent = zug }
    const end = (f, txt) => { fin = true; t.vp = Math.max(5, Math.round(t.vp * f)); el.querySelector("#rm").textContent = txt; tm = setTimeout(() => complete(t), 1400) }
    el.querySelector("#ro").addEventListener("click", e => {
      const b = e.target.closest("[data-r]"); if (!b || fin) return
      const a = b.dataset.r
      if (a === "nick") { hoefl += 8; zug++; say(rnd(ALT)) }
      if (a === "thema") { hoefl += 5; zug++; say(rnd(CURRYL)) }
      if (a === "wider") { hoefl -= 15; zug += 2; say(rnd(LECTURE)); bad() }
      if (a === "flucht") { if (Math.random() < clamp((hoefl - 30) / 60 + (has("kopfhoerer") ? .2 : 0), .1, .9)) { if (zug <= 3) stats.schnellflucht = (stats.schnellflucht || 0) + 1; return end(1, "Entkommen. Niemand hat es bemerkt.") } hoefl -= 5; zug++; say(rnd(HOLD)) }
      hoefl = clamp(hoefl, 0, 100); upd()
      if (hoefl <= 0) { bad(); return end(.3, "Die Runde ist pikiert.") }
      if (zug >= 10) { bad(); return end(.5, "Mittagspause vorbei. Sie wissen jetzt alles über 1987.") }
    })
    say(rnd(ALT)); upd(); return () => clearTimeout(tm)
  },
  feuer(t, el) {
    let Q = [], qi = 0, left = 30, fin = false, tm = null, opts = []
    el.innerHTML = H`<div class="alarm"><p class="px">FEUERALARM</p><p>Restzeit: <b id="fz">30</b> s</p></div><div id="fq"></div><p id="fm" class="msg"></p>`
    const fq = el.querySelector("#fq")
    const showQ = () => { const q = Q[qi]; opts = shuffle([...q.a]); fq.innerHTML = H`<p class="hint">${q.q}</p><div class="pick">${opts.map((o, i) => H`<button class="btn ghost" data-o="${i}">${o.t}</button>`)}</div>` }
    const begin = () => { Q = shuffle([...FEUERQ]).slice(0, 4); qi = 0; left = 30; showQ() }
    const iv = setInterval(() => { if (fin) return; el.querySelector("#fz").textContent = Math.max(0, --left); if (left <= 0) { bad(); begin() } }, 1000)
    fq.addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b || fin) return; const o = opts[+b.dataset.o]; if (o.ok) { if (++qi === Q.length) { fin = true; clearInterval(iv); fq.innerHTML = H`<p>Entwarnung: Probealarm.</p>`; tm = setTimeout(() => complete(t), 1500) } else showQ() } else { left -= 5; el.querySelector("#fm").textContent = o.why; bad() } })
    begin(); return () => { clearInterval(iv); clearTimeout(tm) }
  },
  curry(t, el) {
    const want = rnd(["mit Darm", "ohne Darm"])
    let ahead = 7, pending = null, phase = "queue", tm = null
    el.innerHTML = H`<p class="hint">Currywurst-Freitag. Vordrängler per Einspruch zurückverweisen.</p><div class="slip">Bestellzettel: <b>Currywurst ${want}</b></div><div class="queue" id="q"></div><div id="cz"></div>`
    const q = el.querySelector("#q"), cz = el.querySelector("#cz")
    const drawQ = () => { q.innerHTML = H`<div class="theke">THEKE</div>${Array.from({ length: Math.min(ahead, 12) }, (_, i) => H`<img class="spr qp ${pending && i === Math.min(ahead, 12) - 1 ? "cut" : ""}" src="${PEOPLE[i % 5]}" alt="">`)}<img class="spr qp you" src="${SPR.beamter}" alt="">`; if (phase === "queue") { cz.innerHTML = H`<p>Vor Ihnen: <b>${ahead}</b></p><button class="btn red" id="ein">Einspruch!</button>`; cz.querySelector("#ein").disabled = !pending } }
    const iv = setInterval(() => { if (phase !== "queue" || pending) return; if (ahead > 1 && Math.random() < .28) { ahead++; pending = { tm: setTimeout(() => { pending = null; drawQ() }, 2600) }; drawQ(); return } if (--ahead <= 0) { phase = "theke"; drawQ(); cz.innerHTML = H`<p>„Mit oder ohne Darm?“</p><div class="pick">${shuffle(["mit Darm", "ohne Darm"]).map(o => H`<button class="btn ghost" data-a="${o}">${o}</button>`)}</div>` } else drawQ() }, 1400)
    cz.addEventListener("click", e => { if (e.target.closest("#ein") && pending) { clearTimeout(pending.tm); ahead--; pending = null; return drawQ() } const b = e.target.closest("[data-a]"); if (!b || phase !== "theke") return; if (b.dataset.a === want) { phase = "done"; cz.innerHTML = H`<p>Currywurst erhalten.</p>`; tm = setTimeout(() => complete(t), 900) } else { phase = "queue"; ahead = 4; bad(); drawQ() } })
    drawQ(); return () => { clearInterval(iv); clearTimeout(tm); if (pending) clearTimeout(pending.tm) }
  },
}

async function complete(t) {
  if (!inbox.some(x => x.id === t.id)) return
  cleanup?.(); cleanup = null; curTask = null
  if (t.azubi) { inbox = inbox.filter(x => x.id !== t.id); activeId = null; stats[t.mech] = (stats[t.mech] || 0) + 1; return azubiDone(t) }
  const before = rankFor(vp), gain = effVP(t)
  vp += gain; done++; stats[t.mech] = (stats[t.mech] || 0) + 1
  adjustAnsehen((L.likes.includes(t.mech) ? 4 : 1) + (has("pflanze") ? 1 : 0) + (isSt() ? 2 : 0)); if (hoActive()) hoAct = 100
  if (isLead() && !MINI.includes(t.mech)) { mappe.push({ title: t.title, onTime: !t.frist || Date.now() <= t.frist }); adjustAnsehen(-2) }
  inbox = inbox.filter(x => x.id !== t.id)
  if (isSt()) SP.done(t)
  if (!t.follow && !MINI.includes(t.mech) && Math.random() < (L.follow ?? .4)) { const m = rnd(MECHS); inbox.unshift(makeTask(m, { follow: true, prio: "Nachgang", title: `Nachgang zu Az. ${t.az}: Erledigung ${MECH[m].follow}` })); toast(`+${gain} VP. Ein Nachgang wurde angelegt.`) }
  else toast(`+${gain} VP. ${isMin() ? rnd(["Das Kanzleramt nimmt es zur Kenntnis.", "Ein weiterer Termin, souverän absolviert.", "Ihr Büro hakt den Termin ab. Der nächste wartet."]) : isSt() ? rnd(["Die Ministerin ist zufrieden.", "Das Ministerbüro notiert es wohlwollend.", "Der Termin ist abgehakt. Der nächste wartet."]) : rnd(["Erledigt und abgeheftet.", "Wird nun 30 Jahre aufbewahrt."])}`)
  refill(); activeId = null; checkZiele(); checkLieferung(); checkProbe()
  renderAll(); renderIdle(); blip(660, .08)
  if (rankFor(vp) > before) promote(rankFor(vp))
  if (hoPending && done >= hoPending && !hoActive()) { hoPending = 0; if (Math.random() < .5) startHO("Antrag nach Prüfung genehmigt."); else stats.hoNein = (stats.hoNein || 0) + 1 }
  if (!hoActive() && !isSt() && t.mech !== "feuer" && Math.random() < (L.feuer ?? .08)) { const f = makeTask("feuer"); inbox.unshift(f); renderInbox(); setTimeout(() => openTask(f.id), 1200) }
  else if (Math.random() < .2 * (L.events || 1) * (has("schild") ? .5 : 1)) setTimeout(randomEvent, 900)
  maybeOffer(); checkOrden(); await save(); logBuch(`hat „${t.title}“ erledigt`, gain)
}
function reject(t) {
  if (t.azubi) return toast("Auszubildende sind immer zuständig.")
  cleanup?.(); cleanup = null; curTask = null; stats.reject = (stats.reject || 0) + 1; adjustAnsehen(-3)
  inbox = inbox.filter(x => x.id !== t.id)
  if (Math.random() < .5) { inbox.push({ ...t, id: ++seq, prio: "Wiedervorlage" }); toast("Sie sind doch zuständig. Wiedervorlage.") } else toast("An Referat Z weitergeleitet.")
  refill(); activeId = null; renderAll(); renderIdle(); checkOrden(); save()
}
async function save() {
  if (!me) return
  try { await scores.mine().set({ vp, done, behoerde, rang: rangLabel(), ansehen: Math.round(ansehen), stats, inv, ziele, zielLeit, lseen: lIdx >= 0 ? lIdx : savedLseen, role, komm, sterne, roleCd, planDue, ho: hoActive() ? { until: ho.until } : null, hoCd, probe, spitze: isSt() ? SP.dump() : null, azubi: azubi ? { ...azubi } : null,
    staff: staff.map(s => ({ id: s.id, base: s.base, name: s.name, tempo: s.tempo, likes: s.likes, hates: s.hates, moral: Math.round(s.moral), cap: s.cap, rl: s.rl, spr: s.spr })) }) }
  catch (e) { console.warn(e.hint) }
}
function promote(i) { const r = RAENGE[i]; infoModal(behoerde || "Ernennung", "Ernennungsurkunde", `${me?.name || "Sie"} wird in die Besoldungsgruppe ${r[1]} eingewiesen: ${r[2]}. Gezeichnet: ${L.name}.`, "Stempel drauf"); fanfare(); if (i >= 12) setTimeout(maybeOffer, 500) }
function pickBehoerde(first) { return new Promise(res => queueModal(() => { modal.innerHTML = H`<div class="card panel"><h2>${first ? "Dienstantritt" : "Versetzung"}</h2><p>${first ? H`Willkommen, ${me?.name || "Kollegin/Kollege"}. Ihre Dienststelle:` : "Neue Dienststelle:"}</p><div class="pick">${BEHOERDEN.map(b => H`<button class="btn ghost" data-b="${b}">${b}</button>`)}</div></div>`; modal.onclick = e => { const b = e.target.closest("[data-b]"); if (!b) return; res(b.dataset.b); nextModal() } })) }
$("#vers").addEventListener("click", async () => { if (!me) return; behoerde = await pickBehoerde(false); renderStatus(); await save() })

/* ---------- KI ---------- */
async function updateLeft() { try { const l = await referat.left(); $("#aileft").textContent = l.left == null ? "KI-Kontingent: unbegrenzt" : `KI-Kontingent: ${l.left} von ${l.perDay}` } catch (e) { $("#aileft").textContent = `KI nicht verfügbar (${e.code || "?"}). Das Zufallsreferat springt ein.` } }
$("#aibtn").addEventListener("click", async () => {
  if (azubi || isSt()) return toast("Das KI-Referat ist hierfür nicht zuständig.")
  const btn = $("#aibtn"); btn.disabled = true
  let t
  try { const o = await referat.chat(`Erfinde einen Vorgang für „${behoerde}“. Hausleitung: ${L.name}.`); const m = MECH[o.mechanik] ? o.mechanik : "stamp"; const extra = { title: clip(o.titel, 140) || "Unbenannter Vorgang", grund: clip(o.begruendung, 170) || rnd(GRUND), ref: clip(o.zustaendig, 60) || rnd(REF), prio: "KI-Vorgang", ai: true }; const v = clip(o.vermerk, 90); if (m === "sign" && v.length >= 8) extra.phrase = v; t = makeTask(m, extra) }
  catch (e) { t = makeTask(null, { prio: "Zufallsreferat" }) }
  finally { btn.disabled = false }
  inbox.unshift(t); renderInbox(); openTask(t.id)
})

/* ---------- Takt ---------- */
function clock() { const d = new Date(), h = d.getHours(), m = d.getMinutes(); $("#clock").textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} · ${d.getDay() % 6 === 0 ? "Wochenende" : h >= 16 ? "Dienstschluss!" : h < 7 ? "Vor Dienstbeginn" : `Dienstschluss in ${Math.floor((960 - h * 60 - m) / 60)} h ${(960 - h * 60 - m) % 60} min`}` }
clock(); setInterval(clock, 30000)
let tickN = 0
function tick() {
  if (!me) return
  const now = Date.now(); tickN++
  if (azubi) { const ez = $("#exz"); if (ez && azubi.exam) ez.textContent = mmss(azubi.exam.start + azubi.exam.limit - now); return }
  if (now - lastArrival > (isLead() ? 45000 : 60000 + (isSt() ? 0 : 15000))) { lastArrival = now; if (inbox.length < (isSt() ? 6 : isLead() ? 10 : 9)) { inbox.push(makeTask()); renderInbox(); if (!modalOpen) toast(isSt() ? "Neuer Termin im Kalender." : "Neuer Eingang.") } }
  if (isSt()) {
    SP.tick()
    if (tickN % 10 === 0) renderStatus()
    if (SP.k.presse < 20 && !presseEv) { presseEv = true; showEvent(EVENTS.find(e => e.t === "Rücktrittsforderungen")) }
    if (SP.k.presse > 40) presseEv = false
  }
  if (ho && !hoActive() && ho.until <= now) endHO(false)
  if (hoActive()) { hoAct = Math.max(0, hoAct - 1.2); updHoStat(); if (hoAct < 5 && now > hoPenaltyAt) { hoPenaltyAt = now + 20000; adjustAnsehen(-2); toast("Status rot. „Sind Sie noch da?“") } }
  if (isLead()) {
    let struct = false
    for (const t of inbox) if (t.frist && !t.over && now > t.frist) { t.over = true; adjustAnsehen(-1); struct = true }
    info = Math.max(0, info - (role === "al" ? 1 / 3.5 : 1 / 5) * (has("vorzimmer") ? .5 : 1))
    if (!anfrage && info < 25 && now > anfrageCd) { anfrage = { until: now + 90000 }; toast("Die Hausleitung bittet um Sachstand!"); struct = true }
    if (anfrage && now > anfrage.until) { anfrage = null; anfrageCd = now + 60000; adjustAnsehen(-8); struct = true; infoModal("Hausleitung", "Sachstand versäumt", "Ansehen −8.") }
    if (lieAt && now > lieAt) { lieAt = 0; adjustAnsehen(-12); struct = true; infoModal("Flurfunk", "Die Wahrheit kommt ans Licht", "Ihr letzter Bericht war zu grün. Ansehen −12.") }
    for (const s of staff) if (staffTick(s, now)) struct = true
    if (struct) { renderMgmt(); renderLeitung() } else tickMgmt()
    if (tickN % 5 === 0) renderInbox()
  }
}
const fmtTime = iso => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` }
function startWatches() {
  scores.watch({ orderBy: { vp: "desc" }, limit: 10 }, list => { $("#board").innerHTML = list.length ? H`${list.map((d, i) => H`<li class="${d._by === me.id ? "me" : ""}"><span class="pos">${i + 1}.</span><span class="who"><b>${d._byName || "Anonym"}</b><small>${d.rang || ""} · ${d.behoerde || ""}</small></span><span class="pts">${d.vp || 0}</span></li>`)}` : H`<li class="empty">Noch niemand.</li>` })
  buch.watch({ orderBy: { _created: "desc" }, limit: 25 }, list => { $("#log").innerHTML = list.length ? H`${list.map(d => H`<li><span class="time">${fmtTime(d._created)}</span> <b>${d._byName || "Jemand"}</b> ${d.text} <span class="plus">${(d.vp || 0) >= 0 ? "+" : ""}${d.vp || 0}</span></li>`)}` : H`<li class="empty">Noch nichts erledigt.</li>` })
}
async function start() {
  try { me = await cartridge.join() } catch (e) { $("#ws").innerHTML = H`<div class="idle"><button class="btn red" id="again">Dienst antreten</button></div>`; $("#again").addEventListener("click", start); return }
  let fresh = true
  try {
    const d = await scores.mine().get()
    if (d) {
      vp = d.vp || 0; done = d.done || 0; behoerde = d.behoerde || null; ansehen = typeof d.ansehen === "number" ? d.ansehen : 50
      stats = d.stats && typeof d.stats === "object" ? d.stats : {}; savedLseen = typeof d.lseen === "number" ? d.lseen : null
      fresh = !vp && !done && !stats.ausbildung
      if (d.inv && typeof d.inv === "object") for (const s of SHOP) { const x = d.inv[s.id]; if (x && (x.s === "b" || x.s === "d")) inv[s.id] = { s: x.s, due: Number(x.due) || 0, ...(typeof x.v === "string" ? { v: clip(x.v, 120) } : {}) } }
      if (Array.isArray(d.ziele)) ziele = d.ziele.filter(z => z && MECH[z.m]).slice(0, 3).map(z => ({ m: z.m, n: Number(z.n) || 2, b: Number(z.b) || 0, done: !!z.done }))
      zielLeit = typeof d.zielLeit === "number" ? d.zielLeit : null
      role = ["sb", "rl", "al", "st", "min"].includes(d.role) ? d.role : "sb"; komm = !!d.komm; sterne = Number.isInteger(d.sterne) ? clamp(d.sterne, 0, 99) : 0
      roleCd = Number(d.roleCd) || 0; planDue = Array.isArray(d.planDue) ? d.planDue.filter(x => typeof x === "number").slice(0, 8) : []; hoCd = Number(d.hoCd) || 0; probe = Number(d.probe) || 0; SP.load(d.spitze); if (!d.spitze && typeof d.presse === "number") SP.add("presse", clamp(d.presse, 0, 100) - SP.k.presse); if (isSt()) SP.ensure()
      if (d.ho && typeof d.ho.until === "number" && d.ho.until > Date.now()) { ho = { until: Math.min(d.ho.until, Date.now() + 8 * 60000) }; document.body.classList.add("ho") }
      if (Array.isArray(d.staff)) staff = d.staff.filter(s => s && typeof s.name === "string").slice(0, 8).map(s => ({ id: clip(s.id, 30) || `s${++staffSeq}`, base: clip(s.base || s.name, 40), name: clip(s.name, 60), tempo: clamp(Number(s.tempo) || 1, .5, 1.6), likes: Array.isArray(s.likes) ? s.likes.filter(m => MECH[m]).slice(0, 2) : [], hates: MECH[s.hates] ? s.hates : "fax", moral: clamp(Number(s.moral) || 60, 0, 100), cap: s.cap === 2 ? 2 : 1, rl: !!s.rl, tasks: [], krank: 0, frage: null, lobCd: 0, spr: Number(s.spr) || 0 }))
      if (isLead() && !staff.length) for (let i = 0; i < (role === "rl" ? 3 : 4); i++) staff.push(mkStaff(role === "al"))
      const a = d.azubi
      if (a && LAUFBAHN[a.lb] && Array.isArray(a.stations)) {
        azubi = { lb: a.lb, stations: a.stations.filter(s => STATIONEN[s]).slice(0, 7), si: Number(a.si) || 0, sdone: Number(a.sdone) || 0, q: Array.isArray(a.q) ? a.q.filter(x => typeof x === "number") : [], phase: ["station", "quiz", "exam"].includes(a.phase) ? a.phase : "station", quizQ: Number(a.quizQ) || 0, versuch: Number(a.versuch) || 1, exam: null }
        if (a.exam && Array.isArray(a.exam.queue)) azubi.exam = { queue: a.exam.queue.filter(m => MECH[m]), i: Number(a.exam.i) || 0, q: Array.isArray(a.exam.q) ? a.exam.q.filter(x => typeof x === "number") : [], start: Number(a.exam.start) || Date.now(), limit: Number(a.exam.limit) || 300000 }
        if (azubi.phase === "exam" && !azubi.exam) azubi.phase = "quiz"
        role = "sb"
      }
    }
  } catch (e) { console.warn(e.hint) }
  ordenHave = ordenNow()
  if (!behoerde) { behoerde = await pickBehoerde(true); await save() }
  if (azubi) ensureAzubiInbox(); else if (fresh) startAusbildung(); else refill()
  renderAll(); renderIdle(); startWatches(); startHaus(); startKollegium(); updateLeft()
  setDoing(azubi ? "ist in der Ausbildung" : isMin() ? "regiert (mit)" : isSt() ? "residiert im 7. OG" : "tritt den Dienst an")
  setInterval(() => { renderLeitung(); maybeWechsel() }, 10000); setInterval(tick, 1000)
  if (!azubi && rankFor(vp) >= 12 && !isSt()) setTimeout(maybeOffer, 3000)
  try { if (!fresh && localStorage.getItem("abm-addon") !== "v10") { localStorage.setItem("abm-addon", "v10"); setTimeout(() => toast("Neu in v10: An der Spitze warten Gesetze in zehn Stufen, Krisen, Affären, Personal und ein eigenes Ministerium."), 1500) } } catch {}
}
start()
