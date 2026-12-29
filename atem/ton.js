// Atem – Klang: Atemrauschen, Klangzeichen, Stimme, Bildschirm wachhalten
//
// Beim Üben sind die Augen zu. Das Rauschen steigt beim Einatmen und fällt beim Ausatmen,
// damit du dem Rhythmus ohne Hinsehen folgen kannst.

const Ton = (() => {
  let ctx = null, rausch = null, filter = null, huelle = null, master = null;
  let opt = { stimme: true, atem: true, zeichen: true, vorrang: false, stimmeName: null };
  let stumm = false, stimmeFrei = false;

  // 'ambient' mischt sich unter laufende Musik, folgt aber dem Stummschalter.
  // 'playback' ist auch bei stummem iPhone zu hören, hält dafür andere Musik an.
  function fokus() {
    try { if (navigator.audioSession) navigator.audioSession.type = opt.vorrang ? 'playback' : 'ambient'; } catch (e) { /* älteres iOS */ }
  }

  // Muss aus einem Tippen heraus aufgerufen werden, sonst bleibt iOS stumm
  function wecken() {
    fokus();
    // Auch die Stimme muss einmal aus einem Tippen heraus starten, sonst fehlt später die erste Ansage
    if (!stimmeFrei) {
      stimmeFrei = true;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* keine Sprachausgabe */ }
    }
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = stumm ? 0 : 1; master.connect(ctx.destination);
        const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        let a = 0, b = 0, c = 0;                       // weiches (rosa) Rauschen
        for (let i = 0; i < n; i++) {
          const w = Math.random() * 2 - 1;
          a = 0.997 * a + w * 0.029; b = 0.985 * b + w * 0.032; c = 0.95 * c + w * 0.048;
          d[i] = (a + b + c + w * 0.05) * 0.9;
        }
        for (let i = 0; i < 2000; i++) d[i] = d[i] * i / 2000 + d[n - 2000 + i] * (1 - i / 2000);  // nahtlose Schleife
        rausch = ctx.createBufferSource(); rausch.buffer = buf; rausch.loop = true; rausch.loopEnd = (n - 2000) / ctx.sampleRate;
        filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 0.8; filter.frequency.value = 500;
        huelle = ctx.createGain(); huelle.gain.value = 0;
        rausch.connect(filter); filter.connect(huelle); huelle.connect(master); rausch.start();
      }
      if (ctx.state !== 'running') ctx.resume();
    } catch (e) { ctx = null; }
  }

  function atem(richtung, sek) {
    if (!ctx || !opt.atem) return;
    const t = ctx.currentTime, g = huelle.gain, f = filter.frequency;
    g.cancelScheduledValues(t); f.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    if (richtung > 0) {
      f.setValueAtTime(420, t); f.linearRampToValueAtTime(1500, t + sek);
      g.linearRampToValueAtTime(0.5, t + sek * 0.75); g.linearRampToValueAtTime(0.02, t + sek);
    } else if (richtung < 0) {
      f.setValueAtTime(1050, t); f.linearRampToValueAtTime(300, t + sek);
      g.linearRampToValueAtTime(0.42, t + sek * 0.16); g.linearRampToValueAtTime(0.0, t + sek * 0.97);
    } else g.linearRampToValueAtTime(0, t + 0.25);
  }

  // Klangschale: mehrere leicht verstimmte Teiltöne, die langsam ausklingen
  function schale(grund, laut, dauer) {
    if (!ctx || !opt.zeichen) return;
    const t = ctx.currentTime;
    [[1, 1], [2.76, 0.42], [5.4, 0.16]].forEach(([k, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = grund * k; o.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(laut * v, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer / Math.sqrt(k));
      o.start(t); o.stop(t + dauer);
    });
  }

  const deutsche = () => { try { return speechSynthesis.getVoices().filter((v) => /^de/i.test(v.lang)); } catch (e) { return []; } };
  function stimme() {
    const v = deutsche();
    return v.find((x) => x.name === opt.stimmeName) || v.find((x) => /premium|enhanced|erweitert/i.test(x.name + x.voiceURI)) || v[0] || null;
  }
  function sag(text) {
    if (!text || !opt.stimme || stumm) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), v = stimme();
      u.lang = 'de-DE'; if (v) u.voice = v;
      u.rate = 0.9; u.pitch = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* keine Sprachausgabe */ }
  }
  const schweig = () => { try { speechSynthesis.cancel(); } catch (e) { /* egal */ } };

  return {
    wecken, atem, sag, schweig, deutsche,
    gong: () => schale(196, 0.32, 5),
    zeichen: () => schale(392, 0.16, 2.2),
    halt: () => schale(147, 0.3, 4),
    einstellen(o) { opt = o; if (ctx) fokus(); if (!o.atem && huelle) huelle.gain.value = 0; },
    stumm(x) { if (x !== undefined) { stumm = x; if (master) master.gain.value = x ? 0 : 1; if (x) schweig(); } return stumm; },
    ruhe() { atem(0, 0); if (huelle && ctx) { huelle.gain.cancelScheduledValues(ctx.currentTime); huelle.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } schweig(); },
  };
})();

const Wach = (() => {
  let sperre = null, gewollt = false;
  async function an() {
    gewollt = true;
    try {
      if (!('wakeLock' in navigator) || sperre) return;
      const s = await navigator.wakeLock.request('screen');
      if (!gewollt) { s.release(); return; }
      sperre = s; s.addEventListener('release', () => { sperre = null; });
    } catch (e) { /* nicht verfügbar */ }
  }
  function aus() { gewollt = false; try { if (sperre) sperre.release(); } catch (e) { /* egal */ } sperre = null; }
  document.addEventListener('visibilitychange', () => { if (gewollt && document.visibilityState === 'visible') an(); });
  return { an, aus };
})();
