export default String.raw`<header class="crt">
  <div class="logo"><img id="avatar" class="spr" width="44" height="48" alt=""><div><h1>ABM-SIM 3000</h1><small>Amt für Arbeitsbeschaffungsmaßnahmen · Auftragsportal</small><span class="addon">v10 · jetzt auch Minister/in</span></div></div>
  <div class="status">
    <div><div class="rank" id="rk">—</div><div id="nm" class="small"></div><div id="role" class="small role"></div><div id="hostat" class="hostat"></div><div id="beh" class="small dim"></div></div>
    <div><div class="bar" id="bar"></div><div class="small"><span id="vp">0</span> VP · <span id="nextinfo"></span></div><div id="clock" class="small dim"></div></div>
    <div class="hbtns"><button class="hbtn" id="hobtn">Homeoffice</button><button class="hbtn" id="shopbtn">Beschaffung</button><button class="hbtn" id="vers">Versetzung</button><button class="hbtn" id="snd">Ton: an</button><button class="hbtn" id="acc">Konto</button></div>
  </div>
</header>
<main>
  <section class="panel"><h2><span id="inttl">Posteingang</span><span id="incount" class="tiny"></span></h2><div id="inbox"></div>
    <div class="sonder"><h3 class="px tiny">Sonderdienste &amp; Pausenraum</h3><div class="sgrid" id="sgrid">
      <button class="btn ghost" data-s="kaffee">Kaffee kochen</button><button class="btn ghost" data-s="runde">Kaffeeecke</button><button class="btn ghost" data-s="video">Videokonferenz</button><button class="btn ghost" data-s="post">Hauspost</button>
      <button class="btn ghost" data-s="faxsort">Faxe sortieren</button><button class="btn ghost" data-s="telefon">Telefonzentrale</button><button class="btn ghost" data-s="reise">Reisekosten</button><button class="btn ghost" data-s="memory">Durchschläge</button>
      <button class="btn ghost" data-s="praezision">Amtssiegel</button><button class="btn ghost" data-s="schredder">Schredder</button><button class="btn ghost" data-s="curry">Currywurst</button><button class="btn red" data-s="feuer">Probealarm</button></div></div>
    <div class="aibox"><button class="btn red" id="aibtn">KI-Referat: Vorgang anfordern</button><p class="small muted" id="aileft"></p></div></section>
  <section class="panel"><h2><span id="wsttl">Vorgangsbearbeitung</span><img id="cup" class="spr" width="30" alt=""></h2><div id="ws"><p class="idle">Dienstausweis wird geprüft …</p></div></section>
  <aside class="side">
    <section class="panel"><h2>Hausleitung</h2><div id="leit"></div><div class="leitfoot"><button class="btn ghost" id="mv">Misstrauensvotum (50 VP)</button><button class="btn red" id="ruhe" hidden>In den Ruhestand gehen</button></div></section>
    <section class="panel"><h2><span>Im Dienst</span><span id="dc" class="tiny"></span></h2><ul class="dienst" id="dienst"></ul></section>
    <section class="panel"><h2><span>Ehrennadeln</span><span id="ordc" class="tiny"></span></h2><div class="orden-grid" id="orden"></div></section>
    <section class="panel"><h2>Bestenliste</h2><ol id="board" class="board"></ol></section>
    <section class="panel"><h2>Dienstbuch · live</h2><ul id="log" class="log"></ul></section>
  </aside>
</main>
<div class="ticker"><span>+++ Neu: Gesetze in zehn Stufen, vom Referentenentwurf bis zum Bundesgesetzblatt +++ Krise „Faxausfall bundesweit“: Krisenstab tagt (mit Kaffee) +++ Kabinettsumbildung: Staatssekretärinnen und Staatssekretäre können Minister/in werden +++ Koalitionsausschuss endet um 4:12 Uhr, Ergebnispapier hat 34 Seiten Präambel +++ Neu: Staatssekretärinnen und Staatssekretäre briefen die Ministerin im Fahrstuhl, die Fahrt dauert 4 Stockwerke +++ Pressestelle empfiehlt: „Wir prüfen das ergebnisoffen“ +++ Ausbildung vor Eingruppierung +++ „Sie sind noch stumm!“ ist Satz des Jahres +++ Kantine: Schnitzel aus +++ Umlaufmappe 7b seit 1998 im Umlauf +++</span></div>
<div id="modal" class="modal"></div>
<div id="block" class="block" hidden><div class="bwin"><p class="px">Behörden-OS 3.11</p><p id="btxt"></p><div class="seg" id="bseg"></div></div></div>
<div id="toast"></div>
`
