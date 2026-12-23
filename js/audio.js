/* Sonido con Web Audio: "Noche de paz" en cajita musical, viento y campanitas. */
const Sonido = (() => {
  let ac, master, viento, timer, mudo = false, paso = 0, prox = 0;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const E8 = 0.36;
  // [nota, corcheas] por compás de 3/4
  const A = [[67, 3], [69, 1], [67, 2]], M = [[64, 6]], F = [[69, 4], [69, 2]], G = [[72, 3], [71, 1], [69, 2]];
  const MEL = [A, M, A, M, [[74, 4], [74, 2]], [[71, 6]], [[72, 4], [72, 2]], [[67, 6]],
    F, G, A, M, F, G, A, M,
    [[74, 4], [74, 2]], [[77, 3], [74, 1], [71, 2]], [[72, 6]], [[76, 6]],
    [[72, 2], [67, 2], [64, 2]], [[67, 3], [65, 1], [62, 2]], [[60, 6]], []];
  const AC = { C: [48, 55, 64], G: [43, 55, 59], F: [41, 53, 57] };
  const ARM = "CCCCGGCCFFCCFFCCGGCCCGCC";

  function nota(t, m, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function tocar(s, t) {
    const c = Math.floor(s / 6) % 24, p = s % 6, ac3 = AC[ARM[c]];
    if (p % 2 === 0) nota(t, ac3[p / 2], 1.3, 0.035);
    let k = 0;
    for (const [m, l] of MEL[c]) {
      if (k === p) { nota(t, m + 12, l * E8 + 0.9, 0.07); nota(t, m + 24, 0.5, 0.015); }
      k += l;
    }
  }
  function iniciar() {
    if (ac) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ac = new Ctx(); ac.resume();
    master = ac.createGain(); master.gain.value = mudo ? 0 : 1; master.connect(ac.destination);
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter();
    src.buffer = buf; src.loop = true; f.type = "bandpass"; f.frequency.value = 650; f.Q.value = 0.7;
    viento = ac.createGain(); viento.gain.value = 0;
    src.connect(f); f.connect(viento); viento.connect(master); src.start();
    prox = ac.currentTime + 0.4;
    timer = setInterval(() => {
      if (ac.state !== "running") return;
      if (prox < ac.currentTime) prox = ac.currentTime + 0.05;
      while (prox < ac.currentTime + 0.25) { tocar(paso++, prox); prox += E8; }
    }, 60);
  }
  document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return {
    iniciar,
    soplar: (v) => { if (ac) viento.gain.setTargetAtTime(v * 0.12, ac.currentTime, 0.12); },
    campanitas: () => { if (ac) [84, 88, 91, 96].forEach((m, i) => nota(ac.currentTime + i * 0.09, m, 1, 0.045)); },
    silenciar: (m) => { mudo = m; if (master) master.gain.value = m ? 0 : 1; },
  };
})();
