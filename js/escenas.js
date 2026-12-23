/* Escenas de 96x96 que se ven dentro de la bola. Los personajes pisan en y = 80. */
const Escenas = (() => {
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const { him, her } = Sprites.makeAll(CONFIG.him, CONFIG.her);

  function persona(c, set, x, y, dir, lado, t, fase, bufanda) {
    const parpadea = (t + fase) % 3.4 < 0.13;
    c.drawImage(set[dir][parpadea ? "blink" : "idle"][lado], x, y - 22);
    R(c, x + 4, y - 12, 6, 2, bufanda);
    if (dir !== "up") R(c, x + (lado === "L" ? 8 : 4), y - 10, 2, 3, bufanda);
  }
  const el = (c, x, y, t, dir = "down", lado = "R") => persona(c, him, x, y, dir, lado, t, 0, CONFIG.bufandaEl);
  const ella = (c, x, y, t, dir = "down", lado = "R") => persona(c, her, x, y, dir, lado, t, 1.7, CONFIG.bufandaElla);
  function corazon(c, x, y, t) {
    y += Math.round(Math.sin(t * 2));
    R(c, x, y, 2, 2, "#ff6b81"); R(c, x + 3, y, 2, 2, "#ff6b81");
    R(c, x, y + 1, 5, 2, "#ff6b81"); R(c, x + 1, y + 3, 3, 1, "#ff6b81"); R(c, x + 2, y + 4, 1, 1, "#ff6b81");
  }
  function cielo(c, cols, hasta) {
    const h = hasta / cols.length;
    cols.forEach((col, i) => {
      const y = Math.round(i * h);
      R(c, 0, y, 96, 96 - y, col);
      if (i) for (let x = 0; x < 96; x += 2) { R(c, x, y - 1, 1, 1, col); R(c, x + 1, y - 3, 1, 1, i % 2 ? col : cols[i - 1]); }
    });
  }
  const EST = Array.from({ length: 34 }, (_, i) => [(i * 37 + 11) % 96, (i * i * 7 + i * 19 + 5) % 47, i]);
  function estrellas(c, t) {
    for (const [x, y, i] of EST) R(c, x, y, 1, 1, Math.sin(t * 1.5 + i * 2) > 0.2 ? "#fff6d8" : "#7f8bc0");
  }
  function loma(c, base, amp, k, fase, col) {
    for (let x = 0; x < 96; x++) { const y = Math.round(base + Math.sin(x * k + fase) * amp); R(c, x, y, 1, 96 - y, col); }
  }
  function nieve(c, y = 76) {
    loma(c, y, 1.5, 0.09, 0.5, "#c3d3ee"); loma(c, y + 2, 1.5, 0.09, 0.5, "#eef4ff");
    for (let i = 0; i < 12; i++) R(c, (i * 29) % 92, y + 7 + (i * 5) % 11, 3, 1, "#d5e1f5");
  }
  function pino(c, cx, top, alto, oscuro, claro, conNieve) {
    const n = Math.max(2, Math.round(alto / 13)), hh = alto / n;
    for (let y = 0; y < alto; y++) {
      const k = Math.floor(y / hh), dentro = (y % hh) / hh;
      const w = Math.round(1 + k * 3 + dentro * (5 + k * 2));
      R(c, cx - w, top + y, w * 2 + 1, 1, oscuro);
      R(c, cx - w + 1, top + y, Math.max(1, w - 1), 1, claro);
      if (conNieve && dentro < 0.16 && k) R(c, cx - w, top + y, w * 2 + 1, 1, "#eef4ff");
    }
    R(c, cx - 1, top + alto, 3, 4, "#4a3020");
  }
  function regalo(c, x, y, w, h, col, cinta) {
    R(c, x, y - h, w, h, col); R(c, x + (w >> 1), y - h, 1, h, cinta);
    R(c, x, y - h + 2, w, 1, cinta); R(c, x + (w >> 1) - 1, y - h - 1, 3, 1, cinta);
  }

  const S = {
    arbol(c, t) {
      cielo(c, ["#141b42", "#1c2654", "#283668", "#3a4a80"], 76);
      estrellas(c, t);
      loma(c, 64, 4, 0.08, 2, "#2c3a68");
      pino(c, 13, 50, 22, "#1b3b46", "#24505a"); pino(c, 88, 48, 24, "#1b3b46", "#24505a");
      nieve(c);
      pino(c, 63, 25, 50, "#174a35", "#23694a", true);
      const L = ["#ff6b6b", "#ffd166", "#7fd8ff", "#ff9ecb"];
      [[62, 34], [66, 38], [58, 43], [64, 46], [70, 49], [56, 54], [62, 57], [69, 59], [52, 65], [59, 68], [66, 66], [74, 70], [54, 72], [71, 63]]
        .forEach(([x, y], i) => { if (Math.sin(t * 2.2 + i * 1.9) > -0.45) R(c, x, y, 2, 2, L[i % 4]); });
      R(c, 62, 20, 3, 7, "#ffe28a"); R(c, 60, 22, 7, 2, "#ffe28a"); R(c, 63, 22, 1, 2, "#fff8de");
      regalo(c, 55, 82, 8, 6, "#c23a3f", "#ffe28a"); regalo(c, 66, 83, 7, 8, "#4a78c2", "#ffffff");
      el(c, 18, 81, t); ella(c, 32, 81, t, "down");
      corazon(c, 29, 48, t);
    },
    cafe(c, t) {
      R(c, 0, 0, 96, 96, "#6b3f38");
      for (let x = 2; x < 96; x += 8) R(c, x, 0, 1, 66, "#74463d");
      R(c, 0, 60, 96, 10, "#4b2a28"); R(c, 0, 60, 96, 1, "#8a5a48");
      // ventana
      R(c, 24, 17, 48, 33, "#3a201f"); R(c, 26, 19, 44, 29, "#1d2750");
      for (let i = 0; i < 6; i++) {
        const h = 8 + (i * 7) % 11; R(c, 26 + i * 8, 48 - h, 4, h, "#2f3c70");
        R(c, 27 + i * 8, 50 - h, 1, 1, "#ffd166"); R(c, 28 + i * 8, 44, 1, 1, "#ffd166");
      }
      for (let i = 0; i < 16; i++) R(c, 26 + (i * 13) % 43, 19 + ((t * (5 + i % 4) + i * 9) % 28), 1, 1, "#dfe9ff");
      R(c, 47, 19, 2, 29, "#3a201f"); R(c, 26, 33, 44, 1, "#3a201f"); R(c, 22, 49, 52, 2, "#8a5a48");
      // guirnalda
      for (let i = 0; i < 12; i++) {
        const x = 4 + i * 8, y = 12 + Math.round(Math.abs(Math.sin(i * 0.8)) * 3);
        R(c, x, y, 8, 1, "#2f7a4f");
        R(c, x + 3, y + 1, 2, 2, Math.sin(t * 2 + i * 2) > -0.3 ? ["#ffd166", "#ff6b6b"][i % 2] : "#7a4a3a");
      }
      R(c, 0, 70, 96, 26, "#8a5a3c");
      for (let y = 74; y < 96; y += 5) R(c, 0, y, 96, 1, "#754a31");
      el(c, 21, 82, t, "side", "R"); ella(c, 61, 82, t, "side", "L");
      R(c, 36, 69, 24, 2, "#e0b88a"); R(c, 36, 71, 24, 1, "#a87848"); R(c, 47, 72, 2, 10, "#5a3826"); R(c, 43, 82, 10, 1, "#5a3826");
      R(c, 39, 65, 4, 4, "#fff4e4"); R(c, 53, 65, 4, 4, "#fff4e4");
      R(c, 47, 65, 2, 4, "#fff4e4"); R(c, 47, 63, 2, 2, Math.sin(t * 9) > 0 ? "#ffd166" : "#ff9f43");
      for (const x of [40, 54]) for (let k = 0; k < 3; k++) R(c, x + Math.round(Math.sin(t * 2 + k)), 62 - k * 2, 1, 1, "#d9b7a4");
      corazon(c, 46, 53, t);
    },
    feria(c, t) {
      cielo(c, ["#23123f", "#371b55", "#552668", "#7d3873"], 76);
      estrellas(c, t);
      const cx = 48, cy = 37, r = 24, L = ["#ffd166", "#ff6b81", "#7fd8ff", "#9be88a"];
      for (let y = cy; y < 78; y++) { const w = Math.round((y - cy) * 0.4); R(c, cx - w, y, 1, 1, "#b98ac9"); R(c, cx + w, y, 1, 1, "#b98ac9"); }
      for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; R(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, "#e6b8e8"); }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + t * 0.25, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        for (let k = 3; k < r; k += 2) R(c, cx + Math.cos(a) * k, cy + Math.sin(a) * k, 1, 1, "#9a6aae");
        R(c, x - 2, y, 5, 1, "#fff2d8"); R(c, x - 2, y + 1, 5, 4, L[i % 4]);
      }
      R(c, cx - 1, cy - 1, 3, 3, "#ffd166");
      // carpas
      for (const x of [6, 72]) {
        for (let y = 0; y < 8; y++) R(c, x + 9 - y - 1, 57 + y, y * 2 + 2, 1, y % 4 < 2 ? "#e85d6c" : "#fff2d8");
        for (let k = 0; k < 18; k += 3) R(c, x + k, 65, 3, 13, k % 2 ? "#fff2d8" : "#e85d6c");
      }
      nieve(c);
      el(c, 34, 82, t); ella(c, 48, 82, t);
      corazon(c, 46, 53, t);
    },
    playa(c, t) {
      cielo(c, ["#4b2a68", "#8a3f78", "#cf5f70", "#f59163", "#ffc46b"], 54);
      for (let y = -11; y <= 0; y++) { const w = Math.round(Math.sqrt(121 - y * y)); R(c, 48 - w, 54 + y, w * 2, 1, "#fff0b0"); }
      R(c, 0, 54, 96, 20, "#3c5a92"); R(c, 0, 54, 96, 1, "#ffd58a");
      for (let i = 0; i < 16; i++) { const y = 56 + i, w = 3 + (i * 5) % 9; R(c, 48 - w / 2 + Math.sin(t * 1.4 + i * 1.7) * 4, y, w, 1, i % 2 ? "#ffb878" : "#6f86b8"); }
      R(c, 0, 72, 96, 24, "#e8c48c");
      for (let x = 0; x < 96; x++) R(c, x, 71 + Math.round(Math.sin(x * 0.2 + t) + Math.sin(t * 0.8)), 1, 2, "#fff4e0");
      for (let i = 0; i < 18; i++) R(c, (i * 31) % 94, 76 + (i * 7) % 18, 1, 1, "#c99f68");
      // palmera
      for (let y = 34; y < 78; y++) R(c, 16 + Math.round(Math.pow((78 - y) / 44, 2) * 6), y, 3, 1, y % 4 ? "#5a3428" : "#7a4a34");
      for (const [dx, sube] of [[-1, 4], [1, 4], [-1, 0], [1, 0]]) for (let k = 0; k < 14; k++)
        R(c, 23 + dx * k, 33 - sube + Math.round((k * k) / (sube ? 20 : 11) - k * (sube ? 0.35 : 0)), 1, 3, sube ? "#2a5a48" : "#1f4538");
      el(c, 36, 84, t, "up"); ella(c, 50, 84, t, "up");
      corazon(c, 47, 44, t);
    },
    montana(c, t) {
      cielo(c, ["#0c1836", "#12264a", "#1a3a5e", "#285070"], 76);
      estrellas(c, t);
      for (let x = 0; x < 96; x++) {
        const y = 22 + Math.sin(x * 0.07 + t * 0.35) * 6 + Math.sin(x * 0.17 - t * 0.5) * 2;
        for (let k = 0; k < 16; k += 1) if ((x + k) % 2 === 0 || k < 5) { c.globalAlpha = 0.6 * (1 - k / 16); R(c, x, y + k, 1, 1, k < 8 ? "#6ff0b0" : "#8a7cf0"); }
      }
      c.globalAlpha = 1;
      for (const [px, py, a] of [[24, 40, 1.05], [72, 36, 1], [47, 47, 1.2]])
        for (let y = py; y < 78; y++) {
          const w = Math.round((y - py) * a), nv = y - py < 9 + (y % 3);
          R(c, px - w, y, w, 1, nv ? "#eef4ff" : "#47608a"); R(c, px, y, w + 1, 1, nv ? "#c3d3ee" : "#344a72");
        }
      nieve(c, 75);
      pino(c, 15, 58, 18, "#143a38", "#1f5450", true); pino(c, 83, 56, 20, "#143a38", "#1f5450", true);
      el(c, 34, 82, t, "up"); ella(c, 48, 82, t, "up");
      corazon(c, 46, 50, t);
    },
    parque(c, t) {
      cielo(c, ["#1b2348", "#2a305c", "#434070", "#6a4f78"], 76);
      estrellas(c, t);
      for (const [x, y, r] of [[12, 44, 13], [84, 42, 14], [30, 52, 8]]) {
        R(c, x - 1, y, 3, 34, "#3a2430");
        for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k)); R(c, x - w, y + k, w * 2 + 1, 1, (k + r) % 5 < 2 ? "#a8503c" : "#8a3f3a"); }
      }
      nieve(c);
      c.globalAlpha = 0.16; for (let y = 0; y < 46; y++) R(c, 70 - y / 3, 34 + y, Math.round(y / 1.5) + 3, 1, "#ffe28a"); c.globalAlpha = 1;
      R(c, 70, 34, 2, 46, "#20182c"); R(c, 68, 28, 6, 6, "#ffe9a8"); R(c, 67, 26, 8, 2, "#20182c");
      R(c, 24, 66, 40, 2, "#8a5a3c"); R(c, 24, 70, 40, 2, "#754a31"); R(c, 26, 66, 2, 16, "#3a2430"); R(c, 60, 66, 2, 16, "#3a2430");
      el(c, 30, 82, t); ella(c, 44, 82, t);
      corazon(c, 42, 51, t);
    },
    paris(c, t) {
      cielo(c, ["#1a1b48", "#2c2660", "#4a3576", "#7a4a84"], 76);
      estrellas(c, t);
      for (let i = 0; i < 14; i++) { const h = 9 + (i * 5) % 8, x = i * 7; R(c, x, 76 - h, 7, h, i % 2 ? "#2b2350" : "#33295c"); R(c, x + 1, 75 - h, 5, 1, "#40336c"); R(c, x + 2, 79 - h, 1, 2, "#ffd166"); if (i % 3) R(c, x + 4, 83 - h, 1, 2, "#ffd166"); }
      const cx = 66;
      for (let y = 14; y < 78; y++) {
        const k = (y - 14) / 64, w = 1 + Math.round(Math.pow(k, 2.3) * 17);
        if (y < 48) { R(c, cx - w, y, w * 2 + 1, 1, "#c98f4a"); if (w > 2) for (let x = cx - w + 1; x < cx + w; x++) if ((x + y) % 3 === 0) R(c, x, y, 1, 1, "#6d4636"); }
        else { const p = 3 + Math.round((y - 48) / 9); R(c, cx - w, y, p, 1, "#c98f4a"); R(c, cx + w - p + 1, y, p, 1, "#c98f4a"); if (y % 3 === 0) { R(c, cx - w + 1, y, 1, 1, "#6d4636"); R(c, cx + w - 1, y, 1, 1, "#6d4636"); } }
      }
      R(c, cx, 9, 1, 6, "#e8b468"); R(c, cx - 4, 33, 9, 2, "#f0c078"); R(c, cx - 8, 48, 17, 3, "#f0c078");
      for (let i = 0; i < 26; i++) { const y = 16 + (i * 17) % 58, w = 1 + Math.round(Math.pow((y - 14) / 64, 2.3) * 17); if (Math.sin(t * 5 + i * 2.7) > 0.4) R(c, cx + (i % 2 ? w - 1 : 1 - w), y, 1, 1, "#fff8de"); }
      nieve(c);
      el(c, 20, 82, t); ella(c, 34, 82, t);
      corazon(c, 32, 50, t);
    },
    nuevayork(c, t) {
      cielo(c, ["#101a3c", "#18264e", "#223462", "#304676"], 76);
      estrellas(c, t);
      [[0, 38, 12], [11, 28, 11], [23, 44, 9], [62, 40, 9], [70, 24, 12], [83, 36, 13]].forEach(([x, y, w], i) => {
        R(c, x, y, w, 60, i % 2 ? "#26365e" : "#1d2b50");
        for (let a = y + 3; a < 68; a += 4) for (let b = x + 2; b < x + w - 1; b += 3) if ((a * 7 + b * 13 + i) % 5 < 3) R(c, b, a, 1, 2, (a + b) % 7 ? "#ffd98a" : "#8fb4e8");
      });
      R(c, 75, 14, 2, 10, "#26365e"); R(c, 73, 20, 6, 4, "#26365e"); R(c, 75, 12, 2, 2, Math.sin(t * 2) > 0 ? "#ff6b6b" : "#7a3440");
      pino(c, 47, 20, 48, "#174a35", "#23694a");
      const L = ["#ff6b6b", "#ffd166", "#7fd8ff", "#ff9ecb"];
      for (let i = 0; i < 24; i++) { const y = 26 + (i * 11) % 41, w = 1 + (y - 20) / 4.2, x = 46 + (((i * 7) % 11) / 5 - 1) * w; if (Math.sin(t * 2.5 + i * 1.7) > -0.4) R(c, x, y, 2, 2, L[i % 4]); }
      R(c, 46, 14, 3, 7, "#ffe28a"); R(c, 44, 16, 7, 2, "#ffe28a");
      // pista de hielo
      R(c, 0, 68, 96, 4, "#8a5a3c"); R(c, 0, 68, 96, 1, "#e0b860");
      R(c, 0, 72, 96, 24, "#bfe0f2"); for (let i = 0; i < 12; i++) R(c, (i * 23) % 90, 73 + (i * 5) % 13, 7, 1, i % 2 ? "#e8f7ff" : "#9cc8e2");
      const d = Math.round(Math.sin(t * 0.7) * 9), lado = Math.cos(t * 0.7) > 0 ? "R" : "L";
      R(c, 34 + d, 83, 10, 1, "#8fb8d6"); R(c, 50 + d, 83, 10, 1, "#8fb8d6");
      el(c, 32 + d, 83, t, "side", lado); ella(c, 48 + d, 83, t, "side", lado);
      corazon(c, 46 + d, 51, t);
    },
    japon(c, t) {
      cielo(c, ["#232a5c", "#43407a", "#7d568e", "#c27a94"], 76);
      estrellas(c, t);
      for (let y = 30; y < 78; y++) { const w = 4 + Math.round((y - 30) * 0.95), nv = y < 42 + ((y * 5) % 3); R(c, 34 - w, y, w, 1, nv ? "#f4f6ff" : "#5a5c92"); R(c, 34, y, w, 1, nv ? "#cfd6f0" : "#4a4a7e"); }
      // pagoda
      const cx = 72;
      R(c, cx, 14, 1, 10, "#e0b860");
      for (let k = 0; k < 4; k++) {
        const y = 24 + k * 13, w = 8 + k * 2;
        R(c, cx - w + 4, y + 4, w * 2 - 7, 10, "#b8403c"); R(c, cx - w + 6, y + 7, w * 2 - 11, 4, "#ffd98a");
        for (let x = cx - w + 7; x < cx + w - 5; x += 3) R(c, x, y + 7, 1, 4, "#7a2a2c");
        R(c, cx - w + 3, y, w * 2 - 5, 1, "#eef4ff"); R(c, cx - w + 1, y + 1, w * 2 - 1, 1, "#eef4ff"); R(c, cx - w, y + 2, w * 2 + 1, 2, "#2c2844");
        R(c, cx - w - 1, y + 1, 2, 1, "#2c2844"); R(c, cx + w, y + 1, 2, 1, "#2c2844");
      }
      nieve(c);
      // farolitos
      for (let i = 0; i < 5; i++) { const x = 9 + i * 10, y = 45 + Math.round(Math.sin(i / 4 * Math.PI) * 4 + Math.sin(t * 1.5 + i) * 0.6); R(c, x - 5, y - 2, 11, 1, "#2c2844"); R(c, x - 1, y - 1, 4, 5, "#e8544c"); R(c, x, y, 2, 3, "#ffb86b"); }
      el(c, 24, 82, t); ella(c, 38, 82, t);
      corazon(c, 36, 53, t);
    },
    final(c, t) {
      cielo(c, ["#0d1230", "#121a40", "#1a2450", "#243062"], 76);
      loma(c, 68, 3, 0.09, 1, "#1f2b56");
      nieve(c);
      el(c, 34, 82, t); ella(c, 48, 82, t);
    },
  };
  return S;
})();
