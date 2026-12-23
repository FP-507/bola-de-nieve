/* Motor: la bola, la nieve, agitar y la carta. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const RAD = 48, D = 96, MINW = 116, MINH = 200;
  const canvas = $("lienzo"), ctx = canvas.getContext("2d");
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const [dentro, dx] = lienzo(D, D), [mascara, mx] = lienzo(D, D), [ventisca, vx] = lienzo(D, D);
  for (let y = 0; y < D; y++) { const k = y - RAD + 0.5, w = Math.round(Math.sqrt(RAD * RAD - k * k)); mx.fillRect(RAD - w, y, w * 2, 1); }
  const vimg = vx.createImageData(D, D);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const R = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  // ---------- textos ----------
  document.title = CONFIG.portada;
  $("portada-titulo").textContent = CONFIG.portada;
  $("portada-texto").textContent = CONFIG.portadaTexto;
  $("carta-para").textContent = CONFIG.cartaPara;
  $("carta-de").textContent = CONFIG.cartaDe;
  for (const p of CONFIG.carta.split("\n\n")) { const e = document.createElement("p"); e.textContent = p; $("carta-texto").append(e); }

  // ---------- tamaño ----------
  let W, H, esc, cx, cy;
  function medir() {
    esc = Math.min(innerWidth / MINW, innerHeight / MINH);
    W = Math.ceil(innerWidth / esc); H = Math.ceil(innerHeight / esc);
    canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false;
    canvas.style.width = W * esc + "px"; canvas.style.height = H * esc + "px";
    cx = Math.round(W / 2); cy = Math.round(66 + (H - MINH) * 0.4);
    $("texto").style.top = (cy + RAD + 21) * esc + "px";
  }
  addEventListener("resize", medir); medir();

  // ---------- letras de nieve (5x7) ----------
  const G = {
    A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F", F: "1F10101E101010",
    G: "0E11101713110F", H: "1111111F111111", I: "0E04040404040E", J: "0702020202120C", K: "11121418141211", L: "1010101010101F",
    M: "111B1515111111", N: "11191513111111", "Ñ": "0E001119151311", O: "0E11111111110E", P: "1E11111E101010", Q: "0E11111115120D",
    R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404", U: "1111111111110E", V: "11111111110A04", W: "11111115151B11",
    X: "11110A040A1111", Y: "11110A04040404", Z: "1F01020408101F", "♥": "000A1F1F0E0400", "!": "04040404040004", "?": "0E110102040004", "¿": "0400040810110E",
    0: "0E11131519110E", 1: "040C040404040E", 2: "0E11010204081F", 3: "1F02040201110E", 4: "02060A121F0202", 5: "1F101E0101110E",
    6: "0608101E11110E", 7: "1F010204080808", 8: "0E11110E11110E", 9: "0E11110F01020C",
  };
  function puntosMensaje() {
    const lineas = CONFIG.mensajeNieve.map((l) => l.toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "Ñ"));
    const e = lineas.map((l) => (l.length <= 6 && lineas.length <= 2 ? 2 : 1));
    const alto = e.reduce((s, k) => s + k * 7 + 3, -3);
    let y0 = Math.round(36 - alto / 2);
    const pts = [];
    lineas.forEach((l, i) => {
      const k = e[i], x0 = Math.round(48 - (l.length * 6 - 1) * k / 2);
      [...l].forEach((ch, n) => {
        const g = G[ch]; if (!g) return;
        for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++)
          if (parseInt(g.substr(r * 2, 2), 16) >> (4 - b) & 1)
            for (let a = 0; a < k * k; a++) pts.push([x0 + (n * 6 + b) * k + a % k, y0 + r * k + (a / k | 0), ch === "♥"]);
      });
      y0 += k * 7 + 3;
    });
    return pts;
  }

  // ---------- estado ----------
  const total = CONFIG.momentos.length;           // el índice "total" es el final
  let idx = Math.max(0, Math.min(total, parseInt(new URLSearchParams(location.search).get("escena"), 10) - 1 || 0));
  let fase = "portada";                            // portada | quieta | tormenta | cayendo
  let tFase = 0, energia = 0, blanco = 0, ultimoMov = 0, t = 0;
  let ox = 0, oy = 0, vxB = 0, vyB = 0, auto = 0;  // desplazamiento de la bola
  let arrastre = null, metas = null;
  const copos = Array.from({ length: 150 }, () => ({ x: Math.random() * D, y: Math.random() * D, vx: 0, vy: 0, k: 0.6 + Math.random() * 0.8, f: Math.random() * 6 }));

  function mostrarTexto() {
    const fin = idx === total, m = fin ? { titulo: CONFIG.finalTitulo, texto: CONFIG.finalTexto } : CONFIG.momentos[idx];
    $("titulo").textContent = m.titulo; $("frase").textContent = m.texto;
    $("abrir-carta").hidden = !fin;
    $("pista").hidden = fin;
    $("texto").classList.add("visible");
  }
  function agitar(cuanto) {
    if (fase === "portada" || !$("carta").hidden) return;
    ultimoMov = t; energia += cuanto;
    if (fase === "quieta" && tFase > (idx === total ? 2.5 : 0.7) && energia > 1) {
      fase = "tormenta"; tFase = 0; metas = null;
      $("texto").classList.remove("visible");
    }
  }
  function cambiarEscena() {
    idx = (idx + 1) % (total + 1);
    metas = idx === total ? puntosMensaje().map(([x, y, rojo]) => ({ mx: x, my: y, rojo, x: Math.random() * D, y: -Math.random() * 40, d: Math.random() * 1.6 })) : null;
  }

  // ---------- entradas ----------
  // Se compara con la gravedad suavizada, así funciona igual en cualquier posición y celular.
  let grav = null, tMov = 0;
  function movimiento(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x === null) return;
    const ahora = performance.now(), dt = Math.min(0.1, (ahora - tMov) / 1000); tMov = ahora;
    if (!grav) { grav = { x: a.x, y: a.y, z: a.z }; return; }
    const gx = a.x - grav.x, gy = a.y - grav.y, gz = a.z - grav.z, d = Math.hypot(gx, gy, gz);
    const k = Math.min(1, dt * 3); grav.x += gx * k; grav.y += gy * k; grav.z += gz * k;
    if (d > 5) { agitar(d * dt / 4); vxB -= gx * dt * 60; vyB += gy * dt * 60; }
  }
  $("empezar").addEventListener("click", async () => {
    Sonido.iniciar();
    $("portada").classList.add("fuera");
    fase = "quieta"; tFase = 0; mostrarTexto(); $("controles").hidden = false;
    if (idx === total) { idx--; cambiarEscena(); }
    try {
      if (window.DeviceMotionEvent) {
        if (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== "granted") return;
        addEventListener("devicemotion", movimiento);
      }
    } catch (_) { /* sin sensor: queda arrastrar y el botón */ }
  });
  canvas.addEventListener("pointerdown", (e) => { arrastre = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!arrastre) return;
    const ddx = (e.clientX - arrastre.x) / esc, ddy = (e.clientY - arrastre.y) / esc;
    arrastre = { x: e.clientX, y: e.clientY };
    ox += ddx * 0.6; oy += ddy * 0.6;
    agitar(Math.hypot(ddx, ddy) / 45);
  });
  for (const ev of ["pointerup", "pointercancel"]) canvas.addEventListener(ev, () => { arrastre = null; });
  const agitarSolo = () => { if (fase === "quieta" && tFase > (idx === total ? 2.5 : 0.7)) auto = 0.9; };
  $("agitar").addEventListener("click", agitarSolo);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("carta").hidden) cerrar();
    if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) agitarSolo();
  });
  let mudo = false;
  $("sonido").addEventListener("click", () => {
    mudo = !mudo; Sonido.silenciar(mudo);
    $("sonido").classList.toggle("mudo", mudo); $("sonido").setAttribute("aria-pressed", String(mudo));
  });
  function cerrar() { $("carta").hidden = true; $("abrir-carta").focus(); }
  $("abrir-carta").addEventListener("click", () => { $("carta").hidden = false; $("cerrar-carta").focus(); });
  $("cerrar-carta").addEventListener("click", cerrar);

  // ---------- simulación ----------
  function actualizar(dt) {
    t += dt; tFase += dt;
    energia = Math.max(0, energia - dt * 0.7);
    if (auto > 0) { auto -= dt; vxB += Math.sin(t * 34) * 2600 * dt; agitar(dt * 2.6); }
    vxB += (-ox * 190 - vxB * 11) * dt; vyB += (-oy * 190 - vyB * 11) * dt;
    ox += vxB * dt; oy += vyB * dt;
    ox = Math.max(-9, Math.min(9, ox)); oy = Math.max(-9, Math.min(9, oy));

    if (fase === "tormenta") {
      blanco = Math.min(1, blanco + dt * 1.1);
      if (blanco === 1 && t - ultimoMov > 0.35) { cambiarEscena(); fase = "cayendo"; tFase = 0; Sonido.campanitas(); }
    } else if (blanco > 0) {
      blanco = Math.max(0, blanco - dt * 0.5);
    }
    if (fase === "cayendo" && tFase > (idx === total ? 5 : 2.2)) { fase = "quieta"; tFase = 0; energia = 0; mostrarTexto(); }
    Sonido.soplar(fase === "tormenta" ? 0.4 + blanco * 0.6 : blanco * 0.5);

    const fuerza = fase === "tormenta" ? 1 : blanco * 0.6;
    for (const p of copos) {
      p.vx += (Math.sin(p.f + t * 5 + p.y * 0.12) * 420 * fuerza - vxB * 0.6 * fuerza + Math.sin(t + p.f) * 6 - p.vx * 2.2) * dt;
      p.vy += ((Math.cos(p.f * 2 + t * 6 + p.x * 0.1) * 420 - 60) * fuerza + 26 * p.k - p.vy * 2.2) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > 84) { if (fuerza > 0.5) { p.y = 84; p.vy = -60 * Math.random(); } else { p.y = -2; p.x = Math.random() * D; } }
      if (p.y < -4) p.y = -4;
      if (p.x < 0) p.x += D; if (p.x >= D) p.x -= D;
    }
    if (metas && fase !== "tormenta") for (const m of metas) if (tFase > 0.8 + m.d || fase === "quieta") {
      const k = 1 - Math.exp(-dt * 2.2); m.x += (m.mx - m.x) * k; m.y += (m.my - m.y) * k;
    }
  }

  // ---------- dibujo ----------
  const LUCES = ["#ffcf70", "#ff7a6b", "#8fd0ff", "#ffa3c8", "#9fe0a0"];
  function fondo(mesa) {
    R(0, 0, W, H, "#1c1322");
    for (let x = 0; x < W; x += 12) R(x, 0, 6, mesa, "#201628");
    for (let i = 0; i * 9 < W + 9; i++) {
      const x = i * 9, y = 5 + Math.round(Math.abs(Math.sin(i * 0.55)) * 5);
      R(x, y, 9, 1, "#33493a");
      const on = Math.sin(t * 1.3 + i * 2.1) > -0.35;
      if (on) { ctx.globalAlpha = 0.18; R(x + 2, y, 6, 6, LUCES[i % 5]); ctx.globalAlpha = 1; }
      R(x + 4, y + 1, 2, 3, on ? LUCES[i % 5] : "#4a3a48");
    }
    ctx.globalAlpha = 0.05;
    for (const r of [74, 66, 58]) for (let y = -r; y < r; y += 2) { const w = Math.round(Math.sqrt(r * r - y * y)); R(cx - w, cy + y, w * 2, 2, "#ffb870"); }
    ctx.globalAlpha = 1;
    R(0, mesa, W, H - mesa, "#3a2024"); R(0, mesa, W, 1, "#6e4238");
    for (let y = mesa + 9, i = 0; y < H; y += 11, i++) { R(0, y, W, 1, "#321b20"); R((i * 47) % W, y + 5, 17, 1, "#42262a"); }
  }
  function dibujar() {
    fondo(cy + RAD + 6);
    // interior
    (idx === total ? Escenas.final : Escenas[CONFIG.momentos[idx].escena] || Escenas.arbol)(dx, t);
    const n = fase === "quieta" ? 45 : copos.length;
    for (let i = 0; i < n; i++) { const p = copos[i]; dx.fillStyle = i % 3 ? "#ffffff" : "#cfe0ff"; dx.fillRect(p.x | 0, p.y | 0, p.k > 1.25 ? 2 : 1, p.k > 1.25 ? 2 : 1); }
    if (metas) for (const m of metas) { dx.fillStyle = m.rojo ? "#ff6b81" : "#ffffff"; dx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1); }
    if (blanco > 0) {
      const d = vimg.data, desp = (t * 40) | 0;
      for (let y = 0, i = 0; y < D; y++) for (let x = 0; x < D; x++, i += 4) {
        const u = (BAYER[(((y - desp) & 3) << 2) | ((x + (desp >> 1)) & 3)] + 0.5) / 16;
        const local = blanco * 1.5 - 0.25 + Math.sin(x * 0.11 + t * 3) * Math.sin(y * 0.09 - t * 2) * 0.22 * (1 - blanco);
        const c = u > 0.5 ? 255 : 236; d[i] = c; d[i + 1] = c; d[i + 2] = 255; d[i + 3] = local > u ? 255 : 0;
      }
      vx.putImageData(vimg, 0, 0); dx.drawImage(ventisca, 0, 0);
    }
    dx.globalCompositeOperation = "destination-in"; dx.drawImage(mascara, 0, 0); dx.globalCompositeOperation = "source-over";

    const X = cx + Math.round(ox), Y = cy + Math.round(oy);
    // sombra y base
    ctx.globalAlpha = 0.35; R(cx - 40, cy + RAD + 13, 80, 4, "#0c0610"); R(cx - 34, cy + RAD + 17, 68, 1, "#0c0610"); ctx.globalAlpha = 1;
    // borde del cristal
    for (let y = -RAD - 1; y <= RAD; y++) { const w = Math.round(Math.sqrt(Math.max(0, (RAD + 1) ** 2 - (y + 0.5) ** 2))); R(X - w, Y + y, w * 2, 1, y < 0 ? "#bcd4f2" : "#7f9ac8"); }
    ctx.drawImage(dentro, X - RAD, Y - RAD);
    // brillos
    for (let a = 200; a < 252; a += 1) { const q = a * Math.PI / 180; ctx.globalAlpha = 0.55; R(X + Math.cos(q) * 43, Y + Math.sin(q) * 43, 1, 1, "#fff"); ctx.globalAlpha = 0.25; R(X + Math.cos(q) * 41, Y + Math.sin(q) * 41, 1, 1, "#fff"); }
    for (let a = 25; a < 55; a += 1) { const q = a * Math.PI / 180; ctx.globalAlpha = 0.3; R(X + Math.cos(q) * 44, Y + Math.sin(q) * 44, 1, 1, "#fff"); }
    ctx.globalAlpha = 1;
    // base de madera
    const b = Y + RAD - 9;
    R(X - 32, b, 64, 3, "#e0b860"); R(X - 32, b, 64, 1, "#f8dc94"); R(X - 32, b + 2, 64, 1, "#a87c38");
    for (let k = 0; k < 17; k++) { const w = 33 + Math.round(k * 0.35); R(X - w, b + 3 + k, w * 2, 1, k < 2 ? "#9a4a3c" : k > 14 ? "#4c1f22" : "#7a3230"); }
    R(X - 41, b + 20, 82, 3, "#5c282a"); R(X - 41, b + 20, 82, 1, "#a05a48");
    // un punto dorado por momento
    const x0 = X - Math.round(((total + 1) * 6 - 3) / 2);
    for (let i = 0; i <= total; i++) R(x0 + i * 6, b + 10, 3, 3, i <= idx ? "#ffdc84" : "#4c1f22");
  }

  let antes = 0;
  function cuadro(ms) {
    let dt = Math.min(0.1, (ms - antes) / 1000 || 0); antes = ms;
    while (dt > 0) { actualizar(Math.min(dt, 1 / 60)); dt -= 1 / 60; }
    dibujar(); requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
