// Inhalte für die Spitze des Hauses (Staatssekretär/in und Minister/in).
// Alles frei erfunden: keine realen Personen, Parteien oder Behörden.

/* ---------- Kennzahlen ---------- */
export const KENN = {
  chef: { st: "Ministerin", min: "Kanzleramt", tip: { st: "Vertrauen der Ministerin. Unter 12: Sie werden entlassen.", min: "Rückhalt der Regierungschefin. Unter 12: Kabinettsumbildung ohne Sie." } },
  presse: { st: "Presse", min: "Presse", tip: "Medienecho. Unter 20 werden Rücktrittsforderungen laut." },
  parl: { st: "Parlament", min: "Parlament", tip: "Stimmung im Bundestag. Entscheidet Abstimmungen mit." },
  geld: { st: "Haushalt", min: "Haushalt", tip: "Spielraum im Haushalt. Teure Zugeständnisse kosten hier." },
  haus: { st: "Haus", min: "Haus", tip: "Stimmung im eigenen Haus. Unter 25: Durchstechereien, und Gesetze dauern länger." },
  koal: { st: "Koalition", min: "Koalition", tip: "Koalitionsfrieden. Entscheidet Abstimmungen und Kabinettsvorlagen mit." },
  umf: { st: "Umfrage", min: "Umfrage", tip: "Zufriedenheit mit Ihrer Amtsführung. Unter 8 %: Die Regierungschefin handelt." },
}

/* ---------- Gesetzesvorhaben ---------- */
export const ZWECK = [["Beschleunigung", "Beschl"], ["Entbürokratisierung", "Entbür"], ["Modernisierung", "Mod"], ["Vereinfachung", "Vereinf"], ["Harmonisierung", "Harm"], ["Stärkung", "Stärk"], ["Neuordnung", "NeuO"], ["Digitalisierung", "Dig"], ["Verschlankung", "Verschl"], ["Verstetigung", "Verst"], ["Entschleunigung", "Entschl"], ["Flexibilisierung", "Flex"]]
export const GEGENSTAND = [["des Antragswesens", "Antr"], ["der Stempelpflicht", "Stemp"], ["der Faxkommunikation", "Fax"], ["des Umlaufverfahrens", "Uml"], ["der Formularvielfalt", "Form"], ["der Kaffeeversorgung in Bundesbehörden", "Kaff"], ["der Aktenaufbewahrung", "Akt"], ["der Wiedervorlage", "WV"], ["des Durchschlagwesens", "Durchschl"], ["der Büroklammerbewirtschaftung", "Bkl"], ["der Topfpflanzenpflege in Dienstgebäuden", "Pfl"], ["des Mitzeichnungsverfahrens", "Mitz"], ["der Hauspostlaufwege", "HPost"], ["des Reisekostenrechts für Dienstgänge unter 50 Metern", "RKG50"]]
export const ZUSATZ = ["und zur Änderung weiterer Vorschriften", "sowie zur Einführung eines Formulars zur Abschaffung von Formularen", "und zur Anpassung des Gesetzes zur Anpassung von Gesetzen", "(Bürokratieentlastungsgesetz XII)", "und zur Evaluierung der Evaluierung", "", ""]
export const STAGES = ["Referentenentwurf", "Ressortabstimmung", "Anhörung", "Normenkontrollrat", "Kabinett", "1. Lesung", "Ausschuss", "2./3. Lesung", "Bundesrat", "Verkündung"]
export const RESSORTS = ["das Finanzministerium", "das Ministerium für Vorgangsverwaltung", "das Innenressort", "das Ministerium für Heimat, Fax und Sport", "das Justizressort", "das Kanzleramt (informell)", "das Umweltressort", "das Ministerium für Zuständigkeitsfragen"]
export const VORBEHALTE = [
  { d: "verlangt Kostenneutralität „im Gesamtsystem“. Niemand weiß, was das Gesamtsystem ist.", zug: "Kostenneutralität im Gesamtsystem" },
  { d: "möchte in § 3 das Wort „unverzüglich“ durch „zeitnah“ ersetzen.", zug: "„zeitnah“ statt „unverzüglich“" },
  { d: "besteht auf einem eigenen Beirat mit 14 Mitgliedern.", zug: "Beirat (14 Mitglieder, 2 Sitzungen pro Jahrzehnt)" },
  { d: "will eine Evaluierungsklausel nach 25 Jahren.", zug: "Evaluierung nach 25 Jahren" },
  { d: "fordert die Zuständigkeit für den Vollzug. Und für den Nichtvollzug.", zug: "Geteilte Zuständigkeit (unklar)" },
  { d: "hat „grundsätzliche Bedenken“, sagt aber nicht welche.", zug: "Prüfauftrag zu grundsätzlichen Bedenken" },
  { d: "möchte das Fax als Übermittlungsweg „technologieoffen“ erhalten.", zug: "Faxvorbehalt (technologieoffen)" },
  { d: "verlangt eine Übergangsfrist bis 2041.", zug: "Übergangsfrist bis 2041" },
  { d: "will eine Verordnungsermächtigung für sich selbst.", zug: "Verordnungsermächtigung für ein fremdes Ressort" },
  { d: "möchte, dass das Gesetz „sprachlich gendersensibel und zugleich kürzer“ wird.", zug: "Redaktionelle Überarbeitung (länger)" },
  { d: "legt einen Mitzeichnungsvorbehalt ein, weil die Vorlage auf Recyclingpapier kam.", zug: "Neuausdruck auf Frischfaserpapier" },
]
export const VERBAENDE = [
  ["Der Bundesverband der Stempelkissenhersteller", "warnt vor einem „Stempelkissensterben historischen Ausmaßes“"],
  ["Die Vereinigung der Faxfreunde e. V.", "kündigt eine Unterschriftenaktion an. Per Fax"],
  ["Der Dachverband der Umlaufmappen", "fordert eine Bestandsgarantie bis 2060"],
  ["Die Interessengemeinschaft Büroklammer", "sieht „Arbeitsplätze in der Klammerbiegung“ in Gefahr"],
  ["Der Verband kommunaler Kaffeeküchen", "verlangt eine Folgenabschätzung für Filterkaffee"],
  ["Die Arbeitsgemeinschaft Durchschlagpapier", "hat 214 Seiten Stellungnahme eingereicht, in dreifacher Ausfertigung"],
]
export const ONE_OUT = [
  ["Die Pflicht, Büroklammern einzeln zu zählen", { haus: 4 }, "Das Haus jubelt leise."],
  ["Die Meldepflicht für Meldepflichten", { presse: 3 }, "Ein seltener Fall von Lob im Feuilleton."],
  ["Die Vorschrift zur Neigung von Ablagekörben (max. 12 Grad)", { haus: 2, presse: 1 }, "Ablagekörbe dürfen jetzt 13 Grad."],
  ["Nichts. Wir nennen es „One in, one later“.", { presse: -4, chef: 1 }, "Der Normenkontrollrat notiert das mit spitzem Bleistift."],
]
export const SACHVERSTAENDIGE = ["eine Professorin für Verwaltungsmelancholie", "ein Sachverständiger, der seit 1987 dieselbe Folie zeigt", "eine Praktikerin aus einem Bürgeramt (wurde nicht ausgeredet)", "ein Vertreter des Stempelverbands (zufällig auch Sachverständiger)", "eine Bloggerin, die das Gesetz „cringe“ findet"]
export const FRAKTIONEN = [
  { n: "Fraktion der Beharrlichen", typ: "opp" }, { n: "Fraktion „Fortschritt jetzt“", typ: "opp" }, { n: "Fraktion der Vernunft (nach eigener Angabe)", typ: "opp" },
  { n: "Gruppe der Fraktionslosen", typ: "opp" }, { n: "Fraktion des Koalitionspartners", typ: "koal" }, { n: "Ihre eigene Fraktion", typ: "eigen" },
]

/* ---------- Krisen ---------- */
// good: Reaktionen, die helfen. bad: Reaktionen, die alles schlimmer machen. Rest: Glückssache.
export const KRISEN = [
  { n: "Faxausfall bundesweit", lv: ["Erste Behörden kommunizieren per Brieftaube.", "Die Brieftauben streiken. Die Lage ist ernst.", "Ministerien schicken sich Nachrichten per Taxi.", "Totaler Kommunikationsstillstand. Einige finden es angenehm."], good: ["stab", "geld"], bad: ["abw", "aus"] },
  { n: "Formular A38 vergriffen", lv: ["Nachschub ist bestellt. Auf Formular A38.", "Die Bürgerämter verteilen Fotokopien von Fotokopien.", "Ein Schwarzmarkt für A38 entsteht.", "Formular A38 wird bei Auktionen gehandelt."], good: ["geld", "transp"], bad: ["aus", "zust"] },
  { n: "Kaffeemaschinen-Kartell", lv: ["Alle Behördenkaffeemaschinen kommen vom selben Anbieter. Preise verdreifacht.", "Die Filterpreise steigen stündlich.", "Erste Referate kochen Kaffee auf dem Heizkörper.", "Das Haus arbeitet ohne Kaffee. Produktivität: unverändert."], good: ["transp", "bock"], bad: ["abw", "aus"] },
  { n: "Umlaufmappe mit Kabinettsvorlage verschollen", lv: ["Sie wurde zuletzt im 3. OG gesehen.", "Ein Foto der Mappe taucht in sozialen Netzwerken auf.", "Die Mappe gibt angeblich Interviews.", "Die Mappe ist wieder da. Sie hat 40 neue Mitzeichnungen."], good: ["stab", "aus"], bad: ["transp", "geld"] },
  { n: "Serverraum im Keller unter Wasser", lv: ["Das Wasser steht 3 cm hoch. Der Server steht auf Ziegelsteinen.", "Die Ziegelsteine sind weg. Der Server schwimmt.", "Die Hausmeisterei rudert.", "Die E-Akte ist jetzt eine U-Akte."], good: ["stab", "geld"], bad: ["zust", "abw"] },
  { n: "Datenleck: Kantinenspeiseplan veröffentlicht", lv: ["Der Speiseplan der nächsten Woche kursiert im Netz.", "Es geht um die Currywurst am Freitag.", "Ausländische Kantinen kopieren das Rezept.", "Die Currywurst ist jetzt Kulturgut."], good: ["abw", "aus"], bad: ["stab", "geld"] },
  { n: "Rote Stempelfarbe ausverkauft", lv: ["Erste Vorgänge werden blau gestempelt. Unruhe.", "Ein Referat stempelt mit Kirschsaft.", "Die Länder melden Engpässe.", "Bescheide ohne Stempel. Gelten sie überhaupt?"], good: ["zust", "geld"], bad: ["aus", "transp"] },
  { n: "Massenausfall der Büroklammern (Materialermüdung)", lv: ["Akten fallen auseinander.", "Akten fallen ineinander.", "Niemand weiß mehr, welches Blatt zu welchem Vorgang gehört.", "Das Archiv nennt es „Neuordnung“."], good: ["transp", "stab"], bad: ["bock", "abw"] },
  { n: "Aufzug zur Leitungsetage steckt fest", lv: ["Drei Referatsleitungen und eine Topfpflanze sitzen fest.", "Die Topfpflanze wird nervös.", "Ein Fahrstuhl-Briefing dauert jetzt 4 Stunden.", "Die Feuerwehr bittet um ein Formular."], good: ["stab", "transp"], bad: ["zust", "aus"] },
]
export const REAKT = {
  stab: { t: "Krisenstab einberufen (mit Kaffee)", fx: { haus: -3, geld: -2 } },
  abw: { t: "Abwiegeln: „Kein Anlass zur Sorge“", fx: { presse: 1 } },
  transp: { t: "Volle Transparenz und Bürgerhotline", fx: { presse: 3, chef: -3 } },
  zust: { t: "Zuständigkeit an die Länder verweisen", fx: { parl: -2, koal: -2 } },
  geld: { t: "Sondervermögen ankündigen", fx: { geld: -12, presse: 2 } },
  bock: { t: "Eine Abteilungsleitung entlassen (Sündenbock)", fx: { haus: -8, presse: 4 } },
  aus: { t: "Aussitzen und abwarten", fx: {} },
}

/* ---------- Skandale ---------- */
export const SKANDALE = [
  { id: "wagen", n: "Dienstwagen-Affäre", r: ["Ihr Dienstwagen wurde auf dem Parkplatz eines Freizeitparks gesichtet.", "Es gibt ein Foto. Jemand im Fond trägt Mauseohren.", "Ihr Fahrer gibt ein Interview. Er wirkt erleichtert.", "Das Fahrtenbuch ist „im Umlauf“."] },
  { id: "meilen", n: "Bonusmeilen-Gate", r: ["Sie sollen dienstliche Bonusmeilen privat genutzt haben.", "Es geht um einen Toaster aus dem Prämienkatalog.", "Der Toaster ist vergoldet.", "Der Toaster steht im Ministerbüro. Er toastet nur Kantinenbrötchen."] },
  { id: "ficus", n: "Ficus-Affäre", r: ["Der Ficus im Ministerbüro wurde aus Restmitteln beschafft.", "Es sind 14 Ficusse.", "Einer trägt Ihren Namen.", "Der Rechnungshof gießt jetzt mit."] },
  { id: "plagiat", n: "Plagiatsvorwurf", r: ["Ihre Abschlussarbeit aus der Ausbildung soll abgeschrieben sein.", "Ein Blog findet drei Sätze aus einer Kaffeemaschinen-Anleitung.", "Es sind 40 Sätze. Und das Inhaltsverzeichnis.", "Die Kaffeemaschine äußert sich nicht."] },
  { id: "kasse", n: "Kaffeekassen-Affäre", r: ["In der Kaffeekasse des Ministerbüros fehlen 4,20 €.", "Die Opposition beantragt einen Untersuchungsausschuss.", "Der Ausschuss tagt mit Kaffee aus derselben Kasse.", "Es fehlen jetzt 8,40 €."] },
  { id: "aufwand", n: "Geschönter Erfüllungsaufwand", r: ["Ein Gesetz aus Ihrem Haus soll viel teurer sein als angegeben.", "Ein internes Excel taucht auf. Spalte F heißt „kreativ“.", "Der Normenkontrollrat fühlt sich „getäuscht, aber nicht überrascht“.", "Spalte G heißt „noch kreativer“."] },
  { id: "chat", n: "Chat-Affäre", r: ["Ein Gruppenchat der Leitungsebene wird öffentlich. Name: „Fahrstuhl 4 Stockwerke“.", "Sie haben 87 Daumen-hoch-Emojis verschickt. An wen, ist unklar.", "Ein Sticker zeigt die Topfpflanze mit Sonnenbrille.", "Die Presse rätselt über „das mit dem Locher“."] },
]
export const SK_REAKT = [
  { id: "salami", t: "Salamitaktik: nur zugeben, was ohnehin bekannt ist" },
  { id: "transp", t: "Volle Transparenz: alles auf den Tisch" },
  { id: "angriff", t: "Gegenangriff: „Das ist eine Kampagne!“" },
  { id: "schweig", t: "Schweigen und aussitzen" },
  { id: "rueck", t: "Volle Rückendeckung der Regierungschefin einholen" },
  { id: "sorry", t: "Sich aufrichtig entschuldigen" },
]

/* ---------- Personal ---------- */
export const ABT = [["Z", "Zentralabteilung"], ["G", "Grundsatz und Planung"], ["F", "Formularwesen"], ["D", "Fax und Digitales"]]
export const ALNAMEN = ["Dr. Paragraf", "Fr. Vorlage", "Hr. Ressort", "Fr. Zeichnung", "Hr. Kabinett", "Dr. Verweis", "Fr. Nachtrag", "Hr. Querschnitt", "Fr. Federführung", "Hr. Ablaufplan", "Dr. Vorbehalt", "Fr. Leitungsvorlage", "Hr. Mitzeichnung", "Fr. Sprechzettel"]
export const EIGEN = [
  { t: "war drei Jahre im Kanzleramt", fx: { chef: 5 } },
  { t: "ist beim Koalitionspartner bestens vernetzt", fx: { koal: 6, chef: -2 } },
  { t: "kennt alle Hausmeister persönlich", fx: { haus: 8 } },
  { t: "schreibt Vermerke in Reimform", fx: { presse: 3, haus: 2 } },
  { t: "hat noch nie ein Fax verschickt", fx: { haus: -4, presse: 3 } },
  { t: "bringt eigene Topfpflanzen mit", fx: { haus: 3 } },
  { t: "hat das Parteibuch der Regierungschefin", fx: { chef: 6, haus: -5 } },
  { t: "gilt als „durchsetzungsstark“ (alle haben Angst)", fx: { haus: -6, geld: 5 } },
  { t: "war Lobbyist/in des Stempelverbands", fx: { presse: -5, koal: 3 } },
  { t: "duzt die halbe Hauptstadtpresse", fx: { presse: 6, chef: -2 } },
  { t: "kann Haushaltstitel auswendig", fx: { geld: 7 } },
  { t: "hat im Bundestag Freunde in allen Fraktionen", fx: { parl: 7 } },
]

/* ---------- Haushalt, Koalition, Kabinett ---------- */
export const KOAL_FORD = [
  { d: "ein Faxmuseum im Wahlkreis des Fraktionsvorsitzenden", g: 10 },
  { d: "die Umbenennung Ihres Ministeriums in „Zukunftsministerium“ (ohne Mehrkosten, außer Schilder)", g: 4 },
  { d: "eine Kommission zur Vorbereitung einer Kommission", g: 3 },
  { d: "die Wiedereinführung der Stempelpflicht für Stempel", g: 2 },
  { d: "ein Modellprojekt „Kantine 4.0“ in drei Bundesländern", g: 8 },
  { d: "den Erhalt des Dienstsitzes in einer Kleinstadt, die niemand kennt", g: 6 },
  { d: "eine Ehrennadel für alle Abgeordneten mit mehr als 20 Dienstjahren", g: 2 },
  { d: "einen eigenen Feiertag für den öffentlichen Dienst (an einem Sonntag)", g: 1 },
]
export const KAB_TOPS = [
  ["Das Finanzministerium", "eine Verordnung zur Rundung von Cent-Beträgen nach oben, aber nur bei Einnahmen", true],
  ["Das Ministerium für Heimat, Fax und Sport", "die Ernennung des Faxgeräts zum „Kommunikationsmittel des Jahres“", true],
  ["Das Innenressort", "eine Strategie zur Erarbeitung einer Strategie", true],
  ["Das Justizressort", "einen Bericht über Berichte (Berichtszeitraum 2019 bis 2019)", true],
  ["Das Umweltressort", "die Pflicht zum beidseitigen Drucken von einseitigen Dokumenten", false],
  ["Das Ministerium für Zuständigkeitsfragen", "die Klärung der Zuständigkeit für Zuständigkeitsfragen", true],
  ["Das Kanzleramt", "eine Sprachregelung für die nächste Sprachregelung", false],
  ["Das Verkehrsressort", "ein Tempolimit auf Behördenfluren (Schrittgeschwindigkeit, Ausnahmen für Eilt-Sachen)", false],
]

/* ---------- Presse ---------- */
export const MEDIEN = [
  { n: "das Hauptstadtblatt", m: 1 }, { n: "das Frühstücksfernsehen", m: 1.2 }, { n: "die Fachzeitschrift „Stempel & Siegel“", m: .6 },
  { n: "ein Lokalradio", m: .8 }, { n: "ein Podcast mit zwölf Hörern", m: .5 }, { n: "das Boulevardblatt", m: 1.5 }, { n: "die Abendnachrichten", m: 1.3 },
]
export const FLOSKELN = ["Wir sind auf einem sehr guten Weg.", "Das prüfen wir ergebnisoffen.", "Die Gespräche laufen konstruktiv.", "Wir nehmen die Sorgen der Menschen ernst.", "Dazu äußere ich mich nicht im Detail.", "Am Ende des Tages zählt das Ergebnis.", "Wir haben das im Blick."]
export const WITZE = ["Unser Fax ist schneller als Ihr WLAN.", "Bei uns ist sogar die Kaffeemaschine verbeamtet.", "Ich beantworte das gern schriftlich. In zwölf bis vierzehn Monaten.", "Ich musste erst eine Umlaufmappe fragen.", "Das steht in der Anlage. Die Anlage ist in der Anlage."]
export const ANGRIFFE = ["Das ist eine typische Frage der Hauptstadtblase.", "Die Opposition hätte das in 16 Jahren auch nicht geschafft.", "Haben Sie meinen Vorgänger auch so gefragt?", "Lesen Sie erst einmal die Drucksache."]
export const PRESSE_ALLG = [
  "„Warum dauert ein Antrag bei Ihnen 14 Monate?“", "„Wann wird Ihr Haus endlich digital?“", "„Wie viele Menschen arbeiten bei Ihnen eigentlich?“", "„Wurde die Weihnachtsfeier aus Restmitteln bezahlt?“",
  "„Gibt es bei Ihnen Homeoffice?“", "„Haben Sie selbst je einen Vorgang bearbeitet?“", "„Wie viele Faxgeräte betreibt Ihr Haus noch?“", "„Was halten Sie von der neuen Hausleitung?“",
]

/* ---------- Kleine Anfrage (Bausteine) ---------- */
export const ANF_DING = ["Faxgeräte", "Umlaufmappen", "Topfpflanzen", "Kaffeemaschinen", "Stempelkissen", "Dienstreisen unter 50 Metern", "Wiedervorlagen", "Beiräte", "Arbeitskreise zu Arbeitskreisen"]
export const ANF_VERB = ["betreibt", "verwaltet", "hat verloren", "plant abzuschaffen", "hat neu angeschafft", "evaluiert"]
export const ANF_VOR = [
  { t: "Die Bundesregierung begrüßt das Interesse an diesem wichtigen Thema.", n: 2, k: 0 },
  { t: "Die Fragestellung beruht auf unzutreffenden Annahmen.", n: 1, k: 1 },
  { t: "Vorbemerkung: Es gibt keine.", n: 0, k: 2 },
]
export const ANF_KERN = [
  { t: "Eine statistische Erfassung im Sinne der Fragestellung erfolgt nicht.", n: 2, k: 0 },
  { t: "Es sind exakt {zahl}, Stand heute 9:14 Uhr.", n: 0, k: 2 },
  { t: "Die Zahl bewegt sich in einem niedrigen bis hohen zweistelligen bis dreistelligen Bereich.", n: 2, k: 1 },
]
export const ANF_SCHLUSS = [
  { t: "Im Übrigen wird auf die Antwort zu Frage 1 verwiesen.", n: 2, k: 0 },
  { t: "Eine darüber hinausgehende Beantwortung würde einen unverhältnismäßigen Aufwand erfordern.", n: 2, k: 0 },
  { t: "Für Rückfragen steht das Referat gern zur Verfügung (Durchwahl liegt bei).", n: 0, k: 2 },
]

/* ---------- Wahlkampf ---------- */
export const ORTE = ["Marktplatz von Kleinbürokratshausen", "Schützenfest in Umlaufstadt", "Wochenmarkt (Gemüsestand Nr. 3)", "Einweihung eines Kreisverkehrs", "Seniorenkaffee im Bürgerhaus", "Stadtfest mit Hüpfburg"]
export const ZWISCHENRUFE = ["„Was ist mit meinem Antrag von 2019?“", "„Wer bezahlt das alles?“", "„Früher war alles besser!“", "„Können Sie mal meinen Parkschein abstempeln?“", "„Sind Sie nicht die mit dem Ficus?“"]

/* ---------- Ministerien und Neues aus dem Haus ---------- */
export const PORT_A = ["Formularwesen", "Vorgangsverwaltung", "Zuständigkeitsfragen", "Digitales und Fax", "Heimat, Wiedervorlage", "Kaffee, Kantine", "Aktenpflege, Ablage"]
export const PORT_B = ["Verwaltungsmelancholie", "Sport", "Verbraucherschutz", "Gleichwertige Lebensverhältnisse in Fluren", "Entbürokratisierung (ressortübergreifend)", "Bürgernähe"]
export const EILMELDUNG = [
  "Kanzleramt bittet um „kurzfristige“ Zulieferung bis gestern.", "Ein Abgeordneter hat eine Kleine Anfrage zu Ihrer Kleinen Anfrage gestellt.", "Die Opposition fordert eine Aktuelle Stunde. Thema: unklar.",
  "Das Haushaltsreferat hat einen Euro gefunden. Er wird nun verplant.", "Ihre Topfpflanze hat 40.000 Follower.", "Der Personalrat bittet zum Gespräch. Wegen der Kaffeepreise.",
  "Ein Gutachten zu Gutachten wurde in Auftrag gegeben.", "Die Ministerin hat „mal eine Idee“. Das Haus ist alarmiert.",
]
