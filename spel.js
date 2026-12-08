/* Mū tōrere – the Māori game linked to Ngāti Porou (Aotearoa New Zealand).
   An eight-armed star: 8 outer points (kāwai) and the middle (pūtahi). Each player has 4
   pieces on the outer points, side by side; the middle starts empty. A move goes to the empty
   place: to the next outer point, from the middle out, or into the middle – but into the middle
   only when the piece stands next to an opponent's piece. The player who cannot move loses.
   With perfect play the game is a draw, so the app ends it as a draw after 20 moves each.
   Cells 0–7 = kāwai around the star, 8 = pūtahi. Side 0 = dark (begins), side 1 = light. */
(function () {
  'use strict';
  var MITT = 8, MAX_N = 40;

  function mk(b, tur) { return { b: (b || [1, 1, 1, 1, 2, 2, 2, 2, 0]).slice(), tur: tur || 0, n: 0 }; }

  function drag(st) {
    var b = st.b, me = st.tur + 1, opp = 2 - st.tur, tom = b.indexOf(0), ut = [];
    if (tom === MITT) {
      for (var i = 0; i < 8; i++) if (b[i] === me && (b[(i + 1) % 8] === opp || b[(i + 7) % 8] === opp)) ut.push({ sel: i, to: MITT });
    } else {
      [(tom + 1) % 8, (tom + 7) % 8].forEach(function (j) { if (b[j] === me) ut.push({ sel: j, to: tom }); });
      if (b[MITT] === me) ut.push({ sel: MITT, to: tom });
    }
    return ut;
  }
  function gor(st, m) {
    var b = st.b.slice(); b[m.to] = b[m.sel]; b[m.sel] = 0;
    return { b: b, tur: 1 - st.tur, n: st.n + 1 };
  }
  function slut(st) {
    if (!drag(st).length) return { vinnare: 1 - st.tur, text: (st.tur === 0 ? 'De mörka' : 'De ljusa') + ' kan inte flytta – de är instängda!' };
    if (st.n >= MAX_N) return { vinnare: null, text: 'Efter 20 drag var kunde ingen stänga in den andra. Oavgjort!' };
    return null;
  }
  function varde(st) { return 3 * drag(st).length - 3 * drag({ b: st.b, tur: 1 - st.tur, n: st.n }).length; }

  /* ---- the whole game solved once (1 260 positions): win / loss / draw and how fast ---- */
  var LOS = {};
  (function () {
    var lagen = [];
    (function bygg(b, i, d, l) {
      if (i === 9) { if (d === 4 && l === 4) { lagen.push(b.slice()); } return; }
      [0, 1, 2].forEach(function (v) {
        if ((v === 1 && d < 4) || (v === 2 && l < 4) || (v === 0 && b.indexOf(0) < 0)) { b[i] = v; bygg(b, i + 1, d + (v === 1), l + (v === 2)); b[i] = undefined; }
      });
    })([], 0, 0, 0);
    var alla = [];
    lagen.forEach(function (b) { [0, 1].forEach(function (t) { alla.push({ b: b, tur: t, n: 0 }); }); });
    function k(s) { return s.b.join('') + s.tur; }
    alla.forEach(function (s) { if (!drag(s).length) LOS[k(s)] = { v: -1, d: 0 }; });
    for (var varv = 0, andrat = true; andrat && varv < 200; varv++) {
      andrat = false;
      alla.forEach(function (s) {
        if (LOS[k(s)]) return;
        var ms = drag(s), vinst = null, allaFor = true, langst = 0;
        ms.forEach(function (m) {
          var e = LOS[k(gor(s, m))];
          if (e && e.v === -1) { if (!vinst || e.d + 1 < vinst) vinst = e.d + 1; }
          if (!e || e.v !== 1) allaFor = false; else langst = Math.max(langst, e.d + 1);
        });
        if (vinst) { LOS[k(s)] = { v: 1, d: vinst }; andrat = true; }
        else if (allaFor) { LOS[k(s)] = { v: -1, d: langst }; andrat = true; }
      });
    }
    LOS.nyckel = k;
  })();
  function los(st) { return LOS[LOS.nyckel(st)] || { v: 0, d: 0 }; }

  function slump(a) { return a[Math.floor(Math.random() * a.length)]; }
  function aiDrag(st, niva) {
    var ms = drag(st); if (!ms.length) return null;
    var vinner = ms.filter(function (m) { return !drag(gor(st, m)).length; });
    if (niva === 'snall') {
      /* Snäll plays almost at random – and often misses a winning move */
      if (vinner.length && Math.random() < 0.3) return vinner[0];
      var inteVinst = ms.filter(function (m) { return vinner.indexOf(m) < 0; });
      return slump(inteVinst.length ? inteVinst : ms);
    }
    if (niva === 'klurig') {
      if (vinner.length) return vinner[0];
      if (Math.random() < 0.2) return slump(ms);
      /* looks one move ahead: avoids giving the opponent a win at once */
      var saker = ms.filter(function (m) {
        var e = gor(st, m);
        return !drag(e).some(function (x) { return !drag(gor(e, x)).length; });
      });
      return slump(saker.length ? saker : ms);
    }
    /* Mästare: perfect play */
    var bast = null, bastP = -Infinity;
    ms.forEach(function (m) {
      var e = los(gor(st, m)), p;
      if (e.v === -1) p = 1000 - e.d;
      else if (e.v === 0) p = Math.random();
      else p = -1000 + e.d;
      if (p > bastP) { bastP = p; bast = m; }
    });
    return bast;
  }

  /* ---- drawing: an eight-armed star, carved in wood ---- */
  var CX = 250, CY = 250, RAD = 172;
  function pos(st, c) {
    if (c === MITT) return [CX, CY];
    var a = -Math.PI / 2 + c * Math.PI / 4;
    return [CX + RAD * Math.cos(a), CY + RAD * Math.sin(a)];
  }
  function ritaBrade(g, st, R) {
    R.svg('circle', { cx: CX, cy: CY, r: 244, fill: '#8d6a47' }, g);
    R.svg('circle', { cx: CX, cy: CY, r: 234, fill: '#c9a87c' }, g);
    for (var i = 0; i < 9; i++) {
      var yy = 70 + i * 45, half = Math.sqrt(Math.max(0, 225 * 225 - (yy - CY) * (yy - CY))) - 6;
      R.svg('path', { d: 'M' + (CX - half).toFixed(1) + ' ' + yy + 'q' + half.toFixed(1) + ' ' + (i % 2 ? 12 : -10) + ' ' + (2 * half).toFixed(1) + ' 0', fill: 'none', stroke: '#bf9b6c', 'stroke-width': 3, opacity: .7 }, g);
    }
    /* the arms: each a long leaf from the middle to a kāwai */
    var d = '';
    for (var k = 0; k < 8; k++) {
      var a = -Math.PI / 2 + k * Math.PI / 4, w = 0.2;
      var px = CX + (RAD + 28) * Math.cos(a), py = CY + (RAD + 28) * Math.sin(a);
      var l1x = CX + RAD * 0.55 * Math.cos(a - w), l1y = CY + RAD * 0.55 * Math.sin(a - w);
      var l2x = CX + RAD * 0.55 * Math.cos(a + w), l2y = CY + RAD * 0.55 * Math.sin(a + w);
      d += 'M' + CX + ' ' + CY + 'Q' + l1x.toFixed(1) + ' ' + l1y.toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + 'Q' + l2x.toFixed(1) + ' ' + l2y.toFixed(1) + ' ' + CX + ' ' + CY + 'Z';
    }
    R.svg('path', { d: d, fill: '#e2c9a2', stroke: '#5e4129', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    /* the ring between neighbouring kāwai */
    var ring = '';
    for (var j = 0; j < 8; j++) { var p = pos(st, j); ring += (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    R.svg('path', { d: ring + 'Z', fill: 'none', stroke: '#5e4129', 'stroke-width': 3, 'stroke-dasharray': '8 7' }, g);
    for (var c = 0; c < 9; c++) { var q = pos(st, c); R.svg('circle', { cx: q[0], cy: q[1], r: c === MITT ? 30 : 24, fill: '#7a5636' }, g); }
  }
  function sten(g, x, y, mork, R) {
    R.svg('circle', { cx: x, cy: y + 4, r: 26, fill: 'rgba(0,0,0,.25)' }, g);
    R.svg('circle', { cx: x, cy: y, r: 26, fill: mork ? '#3c4a44' : '#f1ead8', stroke: mork ? '#1d2622' : '#a89a7c', 'stroke-width': 2.5 }, g);
    R.svg('ellipse', { cx: x - 8, cy: y - 10, rx: 9, ry: 4.5, fill: mork ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.75)' }, g);
  }
  function ritaPjas(g, st, c, R) {
    var v = st.b[c]; if (!v) return false;
    var p = pos(st, c); sten(g, p[0], p[1], v === 1, R); return true;
  }
  function ikon(mork) {
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="' + (mork ? '#3c4a44' : '#f1ead8') + '" stroke="' + (mork ? '#1d2622' : '#a89a7c') + '" stroke-width="2.5"/><ellipse cx="22" cy="20" rx="9" ry="4.5" fill="rgba(255,255,255,' + (mork ? '.2' : '.75') + ')"/></svg>';
  }

  window.SPEL = {
    id: 'mutorere', kort: 'mt',
    titel: 'Mū tōrere', undertitel: 'Stjärnspelet från Aotearoa – stäng in den andra!',
    sidor: [
      { namn: 'De mörka', text: 'De mörka börjar.', ikon: ikon(true) },
      { namn: 'De ljusa', text: 'De ljusa gör andra draget.', ikon: ikon(false) }
    ],
    nytt: function () { return mk(); },
    drag: drag, gor: gor, slut: slut, varde: varde, aiDrag: aiDrag,
    geometri: function () { return { vb: [500, 500], hit: 46 }; },
    pos: pos, celler: function () { return 9; },
    ritaBrade: ritaBrade, ritaPjas: ritaPjas,
    info: function (st) { return [['Drag', Math.ceil(st.n / 2) + ' av 20']]; },
    turText: function (st) { return st.tur === 0 ? 'De mörkas tur.' : 'De ljusas tur.'; },
    varforInte: function (st, cell) {
      var v = st.b[cell];
      if (v && v !== st.tur + 1) return 'Det är ' + (st.tur === 0 ? 'de mörkas' : 'de ljusas') + ' tur.';
      if (v && st.b[MITT] === 0 && cell !== MITT) return 'Till mitten får man bara gå bredvid en motståndares sten.';
      if (v) return 'Den stenen kan inte flytta. Den måste stå bredvid det tomma stället.';
      return '';
    },
    kottenSager: function (st) {
      var n = drag(st).length;
      return n === 1 ? 'Du har bara ett drag kvar … Din tur!' : 'Din tur!';
    },
    regler: [
      'Brädet är en stjärna med åtta armar. Ytterst finns åtta punkter, kāwai. I mitten finns pūtahi.',
      'Var och en har fyra stenar. De mörka börjar.',
      'Det finns alltid ett enda tomt ställe. Man flyttar en sten dit.',
      'Man får gå till grannpunkten, eller från mitten och ut.',
      'In till mitten får man bara gå om stenen står bredvid en motståndares sten.',
      'Den som inte kan flytta förlorar.',
      'Efter 20 drag var blir det oavgjort. (Spelar båda perfekt blir det alltid oavgjort.)'
    ],
    lektioner: [
      { rubrik: 'Ett tomt ställe', text: 'Det finns alltid ett enda tomt ställe. Du är de mörka. Flytta stenen bredvid till det tomma stället.',
        st: function () { return mk([1, 1, 1, 1, 0, 2, 2, 2, 2], 0); }, visa: [4], mal: function (m) { return m.to === 4; },
        bra: 'Bra! Man flyttar alltid till det tomma stället.' },
      { rubrik: 'In till mitten', text: 'Mitten heter pūtahi. Dit får en sten gå bara om den står bredvid en ljus sten. Flytta in en sten till mitten.',
        st: function () { return mk(null, 0); }, visa: [8], mal: function (m) { return m.to === 8; },
        fel: 'Välj en sten som står bredvid en ljus sten.', bra: 'Rätt! Stenarna i mitten av raden får inte gå in – de har ingen ljus granne.' },
      { rubrik: 'Ut från mitten', text: 'Från mitten får man alltid gå ut till det tomma stället. Flytta stenen i mitten ut.',
        st: function () { return mk([1, 1, 1, 0, 2, 2, 2, 2, 1], 0); }, visa: [3], mal: function (m) { return m.sel === 8; },
        fel: 'Tryck på stenen i mitten och sedan på det tomma stället.', bra: 'Bra! Nu vet du alla sätt att flytta.' },
      { rubrik: 'Stäng in', text: 'Den som inte kan flytta förlorar. Ett av dina drag stänger in de ljusa. Vilket?',
        st: function () { return mk([1, 0, 1, 2, 2, 2, 2, 1, 1], 0); }, visa: [1], mal: function (m) { return m.sel === 0 && m.to === 1; },
        fel: 'Då kan de ljusa fortfarande flytta. Prova en annan sten.', bra: 'De ljusa kan inte flytta – du vann! Titta alltid på vad den andra kan göra efter ditt drag.' }
    ],
    lektionKlar: 'Gå till det tomma stället, och in i mitten bara bredvid en motståndare. Spela mot Kotten!',
    kultur: {
      plats: 'Aotearoa Nya Zeeland', kortPlats: 'Aotearoa', kontinent: 'Oceanien', avstand: 'ca 1 725 mil från Stockholm – nästan på andra sidan jorden', lat: -38, lon: 178,
      platsText: 'Mū tōrere förknippas med Ngāti Porou, en iwi (ett folk) på östkusten av Nordön i Aotearoa Nya Zeeland. Māori är ursprungsfolket i Aotearoa.',
      tid: { punkter: [{ ar: 1925 }], text: 'Den röda pricken är 1925. Då gav forskaren Elsdon Best ut en bok om māoriska spel. Reglerna hade han fått berättade av Tuta Nihoniho från Ngāti Porou.' },
      osaker: 'Forskare är inte överens om spelet fanns innan européer kom till Aotearoa, eller om det började spelas senare. Det är en öppen fråga.',
      visste: [
        'Brädet liknas vid en bläckfisk med åtta armar. Punkterna längst ut heter <i>kāwai</i>, armar.',
        'Mitten heter <i>pūtahi</i>, och stenarna kallas <i>perepere</i>.',
        'Spelet är så litet att en dator kan räkna ut alla ställningar. Spelar båda perfekt blir det oavgjort!',
        'Mū tōrere har använts för att lära ut matematik på universitet i USA.'
      ],
      ord: [
        { ord: 'pūtahi', lang: 'mi', sprak: 'Māori (te reo Māori)', betyder: 'mitten, där armarna möts', uttal: 'puu-ta-hi' },
        { ord: 'kāwai', lang: 'mi', sprak: 'Māori (te reo Māori)', betyder: 'armarna, punkterna längst ut', uttal: 'kaa-wai' }
      ],
      slakt: '<b>Stäng in-spel</b>: man vinner när den andra inte kan flytta. Samma mål har Kōnane från Hawaiʻi.',
      material: '<h2>Strecken över bokstäverna</h2><p>Strecket över ū, ō och ā heter <i>tohutō</i> och betyder att ljudet är långt. Därför skriver vi Mū tōrere, Māori och Ngāti Porou.</p>'
    },
    vuxen: '<p><b>Mū tōrere</b> är ett spel från Aotearoa Nya Zeeland som förknippas med Ngāti Porou. Brädet är en stjärna med åtta armar; man flyttar till det enda tomma stället och vinner när motståndaren inte kan flytta. Ett parti tar några minuter.</p><p>Barnet lär sig reglerna steg för steg, spelar mot Kotten (Snäll gör med flit misstag, Mästare spelar perfekt) eller mot en kompis. Passar fk–åk 6. Inga konton, inget lämnar enheten, fungerar utan nät.</p>'
  };
})();
