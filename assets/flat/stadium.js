/* MOCK-UP 2026-12-14: the stadium behind the page, drawn as the app draws it behind its own pages
   (rdm-app-react/src/world/WorldLook.jsx FieldPic): the sky in the stadium's colours for this hour (stadium/world.js PHASES, sky.jsx
   stadiumSky), the stadium with no sky for this time of day (public/world/world-{day,sunset,night}-land.webp), the next time of day
   faded in, then blurred and darkened (blur by the picture's scale, brightness .5, saturate 1.1), centred on the same spot
   (STADIUM_SPOT [950, 330]) at the same size (the screen's height x 1.3 over 1060). ?sky=day|sunset|night picks one for a preview. */
(function () {
  var HERE = document.currentScript.src.replace(/[^/]*$/, "");
  var SKY = { day: ["#4aa6d6", "#c4e8f4"], sunset: ["#2a1d4c", "#ec8452"], night: ["#061015", "#163c47"] };
  function hx(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mixHx(a, b, t) { var p = hx(a), q = hx(b); return "#" + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0"); }).join(""); }
  /* the time of day by the visitor's clock (the app uses the sun's height where you are; this is the same blend by the hour) */
  function mix() {
    var q = /[?&]sky=(day|sunset|night)/.exec(location.search); if (q) return { a: q[1], b: q[1], t: 0 };
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    if (h < 6) return { a: "night", b: "night", t: 0 };
    if (h < 7) return { a: "night", b: "sunset", t: h - 6 };
    if (h < 8) return { a: "sunset", b: "day", t: h - 7 };
    if (h < 17) return { a: "day", b: "day", t: 0 };
    if (h < 18) return { a: "day", b: "sunset", t: h - 17 };
    if (h < 19) return { a: "sunset", b: "night", t: h - 18 };
    return { a: "night", b: "night", t: 0 };
  }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  var host = document.querySelector(".world-bg"); if (!host) return;
  var cv = document.createElement("canvas"); host.appendChild(cv);
  var pad = document.createElement("canvas");
  var m = mix(), pics = null;
  function draw() {
    if (!pics) return;
    var W = window.innerWidth, H = Math.max(window.innerHeight, host.clientHeight);
    var ks = (H * 1.3) / 1060, at = [950, 330];
    var bw = 2740 * ks, bh = 1060 * ks, bl = W / 2 - (at[0] + 420) * ks, bt = H / 2 - (at[1] + 320) * ks;
    var ia = pics[0], ib = pics[1], pw = ia.naturalWidth, ph = ia.naturalHeight, sc = bw / pw, blur = Math.round(4 * sc), M = Math.ceil(blur * 3) + 8;
    pad.width = pw; pad.height = ph; var o = pad.getContext("2d");
    var ky = ph / 1060, sky = o.createLinearGradient(0, 60 * ky, 0, 480 * ky);
    sky.addColorStop(0, mixHx(SKY[m.a][0], SKY[m.b][0], m.t)); sky.addColorStop(1, mixHx(SKY[m.a][1], SKY[m.b][1], m.t));
    o.fillStyle = sky; o.fillRect(0, 0, pw, ph); o.drawImage(ia, 0, 0, pw, ph);
    if (ib && m.t > 0) { o.globalAlpha = m.t; o.drawImage(ib, 0, 0, pw, ph); o.globalAlpha = 1; }
    cv.width = Math.round(W + 2 * M); cv.height = Math.round(H + 2 * M);
    cv.style.left = -M + "px"; cv.style.top = -M + "px"; cv.style.width = cv.width + "px"; cv.style.height = cv.height + "px";
    var g = cv.getContext("2d"); g.filter = "blur(" + blur + "px) brightness(.5) saturate(1.1)";
    g.drawImage(pad, bl + M, bt + M, bw, bh);
  }
  var land = function (p) { return HERE + "world-" + p + "-land.webp"; };
  Promise.all([load(land(m.a)), m.b !== m.a ? load(land(m.b)) : null]).then(function (p) { pics = p; draw(); });
  var raf = 0; window.addEventListener("resize", function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); });
})();
