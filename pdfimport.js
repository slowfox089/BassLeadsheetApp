/* =====================================================================
   PDF-Import für Bass Leadsheet – Bass-Tabs aus Ultimate Guitar (Pro)
   Liest Tab-Ziffern, Rhythmus (Hälse, Balken, Fähnchen, Pausen),
   Haltebögen, Slides und Abschnitts-Namen aus dem PDF und baut daraus
   einen Song. Gleiche aufeinanderfolgende Blöcke werden zu „2x“ usw.
   zusammengefasst. Benötigt pdf.js (wird von index.html übergeben).
   ===================================================================== */

const NAMEN_KREUZ = ['E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C', 'C#', 'D', 'D#'];
const NAMEN_B     = ['E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B', 'C', 'Db', 'D', 'Eb'];
const TON = { C: 8, D: 10, E: 0, F: 1, G: 3, A: 5, B: 7, H: 7 };   // Halbtöne über E
const PAUSE = { '\ue4e3': 1, '\ue4e4': 2, '\ue4e5': 4, '\ue4e6': 8, '\ue4e7': 16, '\ue4e8': 32 };
const FAHNE = { '\ue240': 1, '\ue241': 1, '\ue242': 2, '\ue243': 2, '\ue244': 3, '\ue245': 3 };
const PUNKT = '\ue1e7';
const ZIFFER = { '\ue080': 0, '\ue081': 1, '\ue082': 2, '\ue083': 3, '\ue084': 4, '\ue085': 5, '\ue086': 6, '\ue087': 7, '\ue088': 8, '\ue089': 9 };

/* Ein Textstück kann mehrere Zeichen mit Leerzeichen enthalten (z. B. „Pause Pause“).
   Zerlegen in Einzelteile mit geschätzter x-Position (gleichmäßig über die Breite verteilt). */
function zerlegeText(t) {
  const z = [...t.str], n = z.length, r = [];
  let i = 0;
  while (i < n) {
    if (/\s/.test(z[i])) { i++; continue; }
    let j = i; while (j < n && !/\s/.test(z[j])) j++;
    const x0 = t.x + t.w * i / n, x1 = t.x + t.w * j / n;
    r.push(Object.assign({}, t, { str: z.slice(i, j).join(''), x: x0, w: x1 - x0 }));
    i = j;
  }
  return r;
}
const TPW = 192;
const DUR_DIAT = { 0: '', 2: 'm', 4: 'm', 5: '', 7: '', 9: 'm', 11: 'dim' };   // Stufen in Dur

/* Ton (Halbtöne über tiefem E) -> Name der App: E F G A B C D, ' = Oktave höher */
function tonName(h, flach) {
  const o = Math.floor(h / 12), r = ((h % 12) + 12) % 12;
  return (flach ? NAMEN_B : NAMEN_KREUZ)[r] + (o > 0 ? "'".repeat(o) : '');
}
function tonOffset(t) {   // "F#" -> 2
  const m = /^([A-H])([#b]?)/i.exec(t.trim()); if (!m) return null;
  return (TON[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
}

/* Stimmung "E A D G" (tief -> hoch) -> Halbtöne der Leersaiten über tiefem E */
function stimmung(text, anzahl) {
  let t = (text || '').split(/[\s,]+/).map(tonOffset).filter(x => x != null);
  if (t.length !== anzahl) t = anzahl === 5 ? [7, 0, 5, 10, 15 - 12] : anzahl === 6 ? [7, 0, 5, 10, 3, 8] : [0, 5, 10, 3];
  const r = []; let vor = null;
  t.forEach((o, i) => {
    let h = o;
    if (i === 0) { if (h > 4) h -= 12; }               // B, D, C ... liegen unter dem E
    else { while (h <= vor) h += 12; }
    r.push(h); vor = h;
  });
  return r;
}

/* ---------- Rohdaten einer Seite ---------- */
async function seitenDaten(pdfjs, page) {
  const H = page.view[3], OPS = pdfjs.OPS;
  const ol = await page.getOperatorList();
  const tc = await page.getTextContent();
  const pfade = []; let lw = 1;
  ol.fnArray.forEach((f, i) => {
    const a = ol.argsArray[i];
    if (f === OPS.setLineWidth) lw = a[0];
    else if (f === OPS.constructPath) {
      const mm = a[2], d = a[1] && a[1][0];
      let kurve = false;
      if (d && d.length != null) {
        for (let j = 0; j < d.length;) { const o = d[j]; if (o === 2 || o === 3) kurve = true; j += (o === 0 || o === 1) ? 3 : o === 2 ? 7 : o === 3 ? 5 : 1; }
      }
      if (mm) pfade.push({ x0: mm[0], x1: mm[2], top: H - mm[3], bottom: H - mm[1], w: mm[2] - mm[0], h: mm[3] - mm[1], lw, kurve });
    }
  });
  const fontName = k => { try { return (page.commonObjs.get(k).name || '').replace(/^.*\+/, ''); } catch (e) { return ''; } };
  const texte = tc.items.filter(it => it.str && it.str.trim()).map(it => ({
    font: fontName(it.fontName), str: it.str, x: it.transform[4], base: H - it.transform[5],
    size: Math.abs(it.transform[3]) || Math.abs(it.transform[0]), w: it.width
  }));
  return { H, pfade, texte };
}

/* ---------- Hauptfunktion ---------- */
export async function pdfZuSong(pdfjs, daten, opt = {}) {
  const doc = await pdfjs.getDocument({ data: daten, isEvalSupported: false }).promise;
  const seiten = [];
  for (let p = 1; p <= doc.numPages; p++) seiten.push(await seitenDaten(pdfjs, await doc.getPage(p)));

  // Kopfdaten von Seite 1
  const s1 = seiten[0].texte.filter(t => /Edwin-Roman|Times|Serif/i.test(t.font) || !/Roboto|Leland/i.test(t.font));
  const gross = s1.slice().sort((a, b) => b.size - a.size || a.base - b.base);
  const titel = (gross[0] && gross[0].str.trim()) || 'PDF-Import';
  const interpret = (gross.find(t => t.size < gross[0].size && t.base > gross[0].base && t.size >= 150 && !/tuning|=/i.test(t.str)) || {}).str || '';
  const alle = seiten.flatMap(s => s.texte);
  const tuningT = alle.find(t => /tuning/i.test(t.str));
  const tempoT = alle.find(t => /^\s*=\s*\d+/.test(t.str));
  const bpm = tempoT ? +/\d+/.exec(tempoT.str)[0] : '';
  // Swing-Angabe (♫ = ♩♪ als Triole): ein alleinstehendes „=“ neben Notensymbolen
  const swing = seiten[0].texte.some(t => /Bold/i.test(t.font) && t.str.trim() === '=');

  const takte = [], labels = [];
  let saiten = 4, offen = null, warnungen = [];

  seiten.forEach((sd, si) => {
    // Notenlinien -> Systeme
    const hor = sd.pfade.filter(p => p.w > 200 && p.h < 2 && !p.kurve);
    const ys = [...new Set(hor.map(p => Math.round(p.top)))].sort((a, b) => a - b);
    // Linienabstand = häufigster Abstand; ein System = 4–6 Linien in genau diesem Abstand
    // (andere waagrechte Linien, z. B. der Balken einer Mehrtaktpause, stören so nicht)
    const abst = {}; ys.forEach((y, i) => { if (i) { const d = y - ys[i - 1]; if (d > 40 && d < 300) abst[d] = (abst[d] || 0) + 1; } });
    const sp = +(Object.entries(abst).sort((a, b) => b[1] - a[1])[0] || [124])[0];
    const hat = y => ys.find(v => Math.abs(v - y) <= 3);
    const benutzt = new Set(), systeme = [];
    ys.forEach(y => {
      if (benutzt.has(y)) return;
      const lin = [y];
      while (lin.length < 6) { const n = hat(lin[lin.length - 1] + sp); if (n == null) break; lin.push(n); }
      if (lin.length >= 4) { lin.forEach(v => benutzt.add(v)); systeme.push(lin); }
    });
    systeme.forEach(lin => {
      saiten = lin.length;
      if (!offen) offen = stimmung(tuningT ? tuningT.str.replace(/^.*?:/, '') : '', saiten).reverse();   // oberste Linie = höchste Saite
      const y0 = lin[0], yN = lin[lin.length - 1], s = (yN - y0) / (lin.length - 1);
      const tol = s * 0.15;
      // Taktstriche
      const senk = sd.pfade.filter(p => p.w < 3 && Math.abs(p.top - y0) < tol && Math.abs(p.bottom - yN) < tol);
      let xs = [...new Set(senk.map(p => Math.round((p.x0 + p.x1) / 2)))].sort((a, b) => a - b);
      xs = xs.filter((x, i) => i === 0 || x - xs[i - 1] > s * 0.6);        // Doppelstriche zusammenfassen
      const ende = Math.max(...hor.filter(p => Math.abs(p.top - y0) < 3).map(p => p.x1));
      if (xs.length && ende - xs[xs.length - 1] > s * 0.6) xs.push(Math.round(ende));

      // Tab-Ziffern
      const evs = [];
      sd.texte.filter(t => /Roboto|Arial|Helvetica|Sans/i.test(t.font)).flatMap(zerlegeText).filter(t => /^\(?(\d+|X)\)?$/i.test(t.str)).forEach(t => {
        const mitte = t.base - t.size * 0.35;
        if (mitte < y0 - s * 0.6 || mitte > yN + s * 0.6) return;
        let saite = 0; lin.forEach((y, k) => { if (Math.abs(y - mitte) < Math.abs(lin[saite] - mitte)) saite = k; });
        if (/x/i.test(t.str)) evs.push({ x: t.x + t.w / 2, rest: false, dead: true, saite, bund: null });   // Dead Note
        else evs.push({ x: t.x + t.w / 2, rest: false, saite, bund: +t.str.replace(/\D/g, '') });
      });
      // Pausen im Tab-System
      const lel = sd.texte.filter(t => /^Leland$/.test(t.font)).flatMap(zerlegeText);
      lel.forEach(t => {
        const c = t.str[0];
        if (PAUSE[c] && t.base > y0 - s * 0.6 && t.base < yN + s * 0.6) evs.push({ x: t.x + t.w / 2, rest: true, dur: PAUSE[c] });
      });
      evs.sort((a, b) => a.x - b.x);
      // Doppelgriffe: tiefste Saite behalten
      for (let i = evs.length - 1; i > 0; i--) {
        const a = evs[i - 1], b = evs[i];
        if (!a.rest && !b.rest && Math.abs(a.x - b.x) < s * 0.15) {
          const wegA = a.dead && !b.dead ? true : b.dead && !a.dead ? false : a.saite < b.saite;   // tiefste echte Note behalten
          evs.splice(wegA ? i - 1 : i, 1);
          if (!warnungen.includes('Doppelgriffe')) warnungen.push('Doppelgriffe');
        }
      }

      // Rhythmus: Hälse unter dem System
      const haelse = sd.pfade.filter(p => p.w < 3 && p.h > s * 0.6 && p.h < s * 3 && p.top > yN && p.top < yN + s * 2.4);
      const balken = sd.pfade.filter(p => !p.kurve && p.h > s * 0.15 && p.h < s * 0.4 && p.w > s * 0.8 && p.top > yN);
      const glyphen = lel;
      evs.forEach(e => {
        if (e.rest) return;
        const kand = haelse.filter(h => Math.abs(h.x0 - e.x) < s * 0.5).sort((a, b) => Math.abs(a.x0 - e.x) - Math.abs(b.x0 - e.x));
        if (!kand.length) { e.dur = null; return; }
        const h = kand[0], hx = h.x0;
        const nb = balken.filter(b => b.x0 - 8 <= hx && hx <= b.x1 + 8 && b.top > h.top && b.top < h.bottom + s * 0.35).length;
        let nf = 0, dot = false;
        glyphen.forEach(g => {
          const c = g.str[0];
          if (FAHNE[c] && Math.abs(g.x - hx) < s * 0.25 && Math.abs(g.base - h.bottom) < s * 0.8) nf = Math.max(nf, FAHNE[c]);
          if (c === PUNKT && g.x > hx && g.x - hx < s * 0.9 && Math.abs(g.base - h.bottom) < s * 0.8) dot = true;
        });
        const n = Math.max(nb, nf);
        e.dur = [4, 8, 16, 32][Math.min(n, 3)];
        if (n === 0 && h.h < s * 1.4) e.dur = 2;                              // kurzer Hals ohne Balken = Halbe
        e.hx = hx;
        if (dot) e.dot = true;
      });
      // Triolen: kursive „3“ unter dem Rhythmus, mit Klammer oder unter einem Balken
      sd.texte.filter(t => /Italic/i.test(t.font) && t.str.trim() === '3' && t.base > yN + s && t.base < yN + s * 6).forEach(t => {
        const cx = t.x + t.w / 2, cy = t.base - t.size * 0.35;
        const seg = sd.pfade.filter(p => !p.kurve && p.h < 3 && p.w > s * 0.2 && p.w < s * 5 && Math.abs(p.top - cy) < s * 0.6);
        const li = seg.filter(p => p.x1 <= cx && cx - p.x1 < s).sort((a, b) => b.x1 - a.x1)[0];
        const re = seg.filter(p => p.x0 >= cx && p.x0 - cx < s).sort((a, b) => a.x0 - b.x0)[0];
        let von, bis;
        if (li && re) { von = li.x0; bis = re.x1; }
        else {
          const b = balken.filter(b => b.x0 - s * 0.3 <= cx && cx <= b.x1 + s * 0.3).sort((a, b) => Math.abs(a.top - cy) - Math.abs(b.top - cy))[0];
          if (!b) return;
          von = b.x0; bis = b.x1;
        }
        evs.forEach(e => { const x = e.hx != null ? e.hx : e.x; if (x >= von - s * 0.35 && x <= bis + s * 0.35) e.triplet = true; });
      });
      // Mehrtaktpausen: Zahl (Leland-Ziffern) über dem System
      const mehrfach = lel.filter(g => ZIFFER[g.str[0]] != null && g.base < y0 - s * 0.2 && g.base > y0 - s * 3)
        .map(g => ({ x: g.x + g.w / 2, n: +[...g.str].map(c => ZIFFER[c]).join('') }));
      // Slides (schräge Linien im System)
      sd.pfade.filter(p => !p.kurve && p.w > s * 0.25 && p.h > s * 0.25 && p.h < s * 1.5 && p.bottom > y0 - s * 0.3 && p.top < yN + s * 0.3).forEach(d => {
        const vor = evs.filter(e => e.x < d.x0).pop(), nach = evs.find(e => e.x > d.x1);
        if (vor && nach && !vor.rest && !nach.rest && d.w > (nach.x - vor.x) * 0.2) vor.leg = 's';
      });
      // Haltebögen (flache Kurven über einer Saite)
      sd.pfade.filter(p => p.kurve && p.w > s * 2 && p.h < s * 1.2 && p.bottom > y0 - s && p.top < yN).forEach(c => {
        const n = evs.filter(e => !e.rest); if (!n.length) return;
        const a = n.reduce((m, e) => Math.abs(e.x - c.x0) < Math.abs(m.x - c.x0) ? e : m);
        a.tie = true;
      });
      // Takte bilden
      for (let k = 0; k < xs.length - 1; k++) {
        if (xs[k + 1] - xs[k] < s) continue;                                  // Schlussstrich o. ä.
        const b = evs.filter(e => xs[k] < e.x && e.x < xs[k + 1]);
        if (b.length === 1 && b[0].dur == null) b[0].dur = 1;
        b.forEach(e => { if (e.dur == null) e.dur = 2; });
        const mp = mehrfach.find(m => xs[k] < m.x && m.x < xs[k + 1]);
        if (mp && !b.some(e => !e.rest) && mp.n > 1) {
          for (let r = 0; r < mp.n; r++) takte.push({ seite: si, events: [], x0: xs[k], y0, mehr: r > 0 });
          continue;
        }
        takte.push({ seite: si, events: b, x0: xs[k], y0 });
      }
    });

    // Abschnitts-Namen (fett, über einem System)
    sd.texte.filter(t => /Bold/i.test(t.font) && !/^\s*=/.test(t.str) && /[A-Za-zÄÖÜäöü]/.test(t.str)).forEach(t => {
      const kand = takte.filter(tk => tk.seite === si && !tk.mehr && tk.y0 - t.base > 0 && tk.y0 - t.base < 1100);
      if (!kand.length) return;
      const ys0 = Math.min(...kand.map(tk => tk.y0));
      const zeile = kand.filter(tk => tk.y0 === ys0);
      const xm = t.x + t.w / 2;
      let best = zeile.reduce((m, tk) => Math.abs(tk.x0 - xm) < Math.abs(m.x0 - xm) ? tk : m);
      if (Math.abs(best.x0 - xm) > 300) best = zeile[0];
      labels.push({ takt: takte.indexOf(best), text: t.str.trim() });
    });
  });

  if (!takte.length) throw new Error('Im PDF wurden keine Tab-Systeme gefunden.');

  /* ---------- Takte in App-Format ---------- */
  const tonart = (opt.tonart != null ? opt.tonart : '').trim();
  const zuTakt = tk => tk.events.map(e => {
    const o = { dur: e.dur, dot: !!e.dot, triplet: !!e.triplet, rest: !!e.rest, tie: !!e.tie, note: '' };
    if (e.dead) o.dead = true;
    else if (!e.rest) { o.h = offen[e.saite] + e.bund; if (e.leg) o.leg = e.leg; }
    return o;
  });
  let roh = takte.map(zuTakt);

  // Taktart: häufigste Taktlänge
  const laenge = ev => ev.reduce((s, e) => s + TPW / e.dur * (e.dot ? 1.5 : 1) * (e.triplet ? 2 / 3 : 1), 0);
  const zaehl = {}; roh.forEach(ev => { if (ev.length) { const l = Math.round(laenge(ev)); zaehl[l] = (zaehl[l] || 0) + 1; } });
  const tl = +(Object.entries(zaehl).sort((a, b) => b[1] - a[1])[0] || [192])[0];
  let taktZ = 4, taktN = 4;
  if (tl % 48 === 0) { taktZ = tl / 48; } else if (tl % 24 === 0) { taktZ = tl / 24; taktN = 8; }

  // Fehlende Zeit: letzte Viertel zur Halben machen (Halbe sehen im Tab wie Viertel aus)
  const unsicher = [];
  roh.forEach((ev, i) => {
    if (!ev.length) return;
    let fehlt = tl - laenge(ev);
    for (let j = ev.length - 1; j >= 0 && fehlt >= 48; j--) {
      if (!ev[j].rest && ev[j].dur === 4 && !ev[j].dot && !ev[j].triplet) { ev[j].dur = 2; fehlt -= 48; }
    }
    if (Math.abs(tl - laenge(ev)) > 0.5) unsicher.push(i + 1);
  });

  // Tonart: vorgegeben oder geschätzt
  let grund = tonart ? tonOffset(tonart) : null, moll = /m(?!aj)|moll/i.test(tonart.replace(/^[A-H][#b]?/, ''));
  if (grund == null) {
    const gew = new Array(12).fill(0);
    roh.forEach(ev => ev.forEach(e => { if (e.h != null) gew[((e.h % 12) + 12) % 12] += 1 / e.dur; }));
    const leiter = [0, 2, 4, 5, 7, 9, 11];
    const wurzeln = new Array(12).fill(0);
    roh.forEach(ev => { const n = ev.find(e => e.h != null); if (n) wurzeln[((n.h % 12) + 12) % 12]++; });
    const fit = [];
    for (let g = 0; g < 12; g++) fit.push(leiter.reduce((s, l) => s + gew[(g + l) % 12], 0));
    const maxFit = Math.max(...fit);
    const erste = roh.map(ev => ev.find(e => e.h != null)).find(Boolean);
    const ersteW = erste ? ((erste.h % 12) + 12) % 12 : -1;
    // Kandidaten mit fast bester Passung; bevorzugt: Grundton = erster Basston (z. B. G-Dur statt C-Dur bei mixolydischen Rock-Songs)
    const kand = fit.map((f, g) => g).filter(g => fit[g] >= maxFit * 0.92);
    grund = kand.includes(ersteW) ? ersteW : kand.reduce((m, g) => fit[g] + wurzeln[g] * 0.01 > fit[m] + wurzeln[m] * 0.01 ? g : m);
    moll = false;
    // Moll-Parallele, wenn deren Grundton häufiger Takt-Grundton ist (z. B. Fm statt As-Dur)
    const par = (grund + 9) % 12;
    if (wurzeln[par] > wurzeln[grund]) { grund = par; moll = true; }
  }
  const durGrund = moll ? (grund + 3) % 12 : grund;
  const flach = [1, 6, 11, 4, 9].includes(durGrund);   // F, Bb, Eb, Ab, Db -> b-Namen
  const tonartText = tonart || (flach ? NAMEN_B : NAMEN_KREUZ)[grund] + (moll ? 'm' : '');

  const takteApp = roh.map(ev => {
    ev.forEach(e => { if (e.h != null) e.note = tonName(e.h, flach); delete e.h; });
    if (!ev.length) return { akkord: '', events: [{ dur: 1, dot: false, triplet: false, rest: true, tie: false, note: '' }] };
    const n = ev.find(e => e.note);
    let akk = '';
    if (n) {
      const r = tonOffset(n.note);
      const stufe = (r - durGrund + 12) % 12;
      akk = (flach ? NAMEN_B : NAMEN_KREUZ)[r] + (DUR_DIAT[stufe] != null ? DUR_DIAT[stufe] : '');
    }
    return { akkord: akk, events: ev };
  });

  /* ---------- Abschnitte ---------- */
  labels.sort((a, b) => a.takt - b.takt);
  const abs = [];
  labels.forEach(l => { if (!abs.length || abs[abs.length - 1].takt !== l.takt) abs.push(l); else abs[abs.length - 1].text += ' ' + l.text; });
  if (!abs.length) abs.push({ takt: 0, text: 'Song' });
  abs[0].takt = 0;                                     // erster Abschnitt beginnt immer bei Takt 1
  const typ = n => {
    n = n.toLowerCase();
    if (/intro|einleitung/.test(n)) return 'intro';
    if (/pre.?chorus|bridge|b-teil/.test(n)) return 'bridge';
    if (/chorus|refrain|hook/.test(n)) return 'refrain';
    if (/solo/.test(n)) return 'solo';
    if (/outro|fade|end|coda|schluss/.test(n)) return 'outro';
    if (/inter|zwischen|break/.test(n)) return 'zwisch';
    return 'strophe';
  };
  const schluessel = t => JSON.stringify(t);
  const zerlege = bars => {
    const stuecke = []; let frei = [], i = 0;
    while (i < bars.length) {
      let best = null;
      const nurPause = b => b.events.every(e => e.rest);
      for (const L of [8, 4, 2, 1]) {
        if (L === 1 && !nurPause(bars[i])) continue;                       // Pausentakte: „𝄻 6x“ statt sechs leerer Takte
        let k = 1;
        while (i + (k + 1) * L <= bars.length && bars.slice(i, i + L).every((b, j) => schluessel(b) === schluessel(bars[i + k * L + j]))) k++;
        if (k >= 2 && (k * L >= 4 || L === 1) && (!best || k * L > best.k * best.L)) best = { k, L };
      }
      if (best) {
        if (frei.length) { stuecke.push({ k: 1, bars: frei }); frei = []; }
        stuecke.push({ k: best.k, bars: bars.slice(i, i + best.L) }); i += best.k * best.L;
      } else { frei.push(bars[i]); i++; }
    }
    if (frei.length) stuecke.push({ k: 1, bars: frei });
    return stuecke;
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const teile = [];
  abs.forEach((a, n) => {
    const ende = n + 1 < abs.length ? abs[n + 1].takt : takteApp.length;
    const bars = takteApp.slice(a.takt, ende);
    const stuecke = opt.zusammenfassen === false ? [{ k: 1, bars }] : zerlege(bars);
    stuecke.forEach((st, j) => teile.push({
      id: uid(), typ: typ(a.text), name: j === 0 ? a.text.toUpperCase() : '', hinweis: '', hinweisRot: false,
      wdh: st.k > 1 ? st.k + 'x' : '', klammer: st.k > 1, fortsetzung: j > 0, takte: JSON.parse(JSON.stringify(st.bars))
    }));
  });

  const hinweise = ['Akkorde aus den Grundtönen abgeleitet (Tonart ' + tonartText + ') – bitte prüfen.'];
  if (unsicher.length) hinweise.push('Rhythmus unsicher in Takt ' + unsicher.slice(0, 12).join(', ') + (unsicher.length > 12 ? ' …' : '') + '.');
  if (warnungen.includes('Doppelgriffe')) hinweise.push('Doppelgriffe: nur der tiefste Ton übernommen.');

  return {
    song: {
      id: uid(), titel, interpret: interpret.trim(), untertitel: 'Bass · PDF-Import' + (swing ? ' · Swing-Achtel' : ''), tonart: tonartText, bpm,
      taktZ, taktN, teile, fusszeile: hinweise.join(' '), geaendert: Date.now()
    },
    info: { takte: takteApp.length, unsicher, tonartGeschaetzt: !tonart, tonart: tonartText }
  };
}
