/* =========================================================
   EDIT DI SINI: isi surat & nama kamu
   ========================================================= */
const CONFIG = {
  from: "[Shyavana]",
  paragraphs: [
    "Hai Mutiara 👋 Makasih ya udah mau buka halaman ini. Aku tau kamu lagi badmood, dan sebagian besar itu gara-gara aku.",
    "Aku salah, dan aku nggak mau bikin alasan. Bikin kamu kesel itu bukan hal yang pernah aku mau.",
    "Kamu anak Teknologi Pendidikan UPI, jagonya bikin hal yang rumit jadi gampang dipahami. Nah, kali ini aku yang belajar: ternyata memahami perasaan kamu butuh kepekaan yang lebih. Aku lagi remedial 📚",
    "Maaf ya, Mutiara. Kalau kamu masih butuh waktu, nggak apa-apa. Aku tunggu, tanpa maksa.",
    "Kalau dimaafin, aku traktir yang manis-manis. Kalau belum, aku tetap di sini ya 🥺"
  ],
  tapLines: [
    "Eh… kamu mijit aku 🥺",
    "Aduh geli! Sekali lagi dong…",
    "Yeay! Ada surat buat kamu 💌"
  ],
  extraTapLines: ["Hehe 🥰", "Gemes banget ya aku", "Uwu~", "Jangan dicubit pipinya 😳"],
  yesSpeech: "Yeay! Makasih banget ya Mutiara. Aku janji lebih peka lagi. Nanti aku traktir yang manis-manis!",
  noSpeech: "Oke, nggak apa-apa. Aku tunggu ya, sampai kamu siap."
};

/* ========================================================= */
const $ = (s) => document.querySelector(s);
const mochi = $("#mochi"), bubble = $("#bubble"), hint = $("#hint");
const hearts = [...document.querySelectorAll("#hearts i")];
const letter = $("#letter"), body = $("#letterBody"), sign = $("#sign");
const playBtn = $("#playBtn"), stopBtn = $("#stopBtn"), ttsNote = $("#ttsNote");
const yesBtn = $("#yesBtn"), noBtn = $("#noBtn");

let taps = 0, unlocked = false, playId = 0;
const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const clean = (t) => t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s+/g, " ").trim();
const say = (el, text) => { el.innerHTML = text; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); };

/* ---------- Suara "squeak" buatan sendiri (WebAudio) ---------- */
let ctx;
function squeak(up = true) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(up ? 480 : 900, t);
    o.frequency.exponentialRampToValueAtTime(up ? 980 : 420, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.22);
  } catch (e) { /* audio tidak tersedia, abaikan */ }
}

/* ---------- TTS (Web Speech API, bahasa Indonesia) ---------- */
let voices = [];
function loadVoices() { if (canSpeak) voices = speechSynthesis.getVoices(); }
if (canSpeak) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function pickVoice() {
  return voices.find(v => /^id[-_]ID$/i.test(v.lang)) ||
         voices.find(v => v.lang.toLowerCase().startsWith("id")) || null;
}
function speak(text, { onstart, onend } = {}) {
  const u = new SpeechSynthesisUtterance(clean(text));
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v ? v.lang : "id-ID";
  u.pitch = 1.4;   // dibikin imut
  u.rate = 0.95;
  u.onstart = onstart; u.onend = onend; u.onerror = onend;
  speechSynthesis.speak(u);
}
function stopSpeech() { playId++; if (canSpeak) speechSynthesis.cancel(); setPlaying(false); clearNow(); }
function setPlaying(on) {
  playBtn.classList.toggle("playing", on);
  stopBtn.hidden = !on;
  playBtn.textContent = on ? "🔊 Lagi dibacain…" : "🔊 Bacain lagi";
}
function clearNow() { body.querySelectorAll(".now").forEach(p => p.classList.remove("now")); }

/* ---------- Surat ---------- */
function buildLetter() {
  body.innerHTML = "";
  CONFIG.paragraphs.forEach(t => { const p = document.createElement("p"); p.textContent = t; body.appendChild(p); });
  sign.textContent = "— " + CONFIG.from;
}
function playLetter() {
  stopSpeech();
  const id = ++playId;
  const ps = [...body.querySelectorAll("p")];
  ps.forEach(p => p.classList.remove("show"));
  sign.classList.remove("show");
  setPlaying(true);

  const reveal = (i) => {
    if (id !== playId) return;
    if (i >= ps.length) { sign.classList.add("show"); clearNow(); setPlaying(false); return; }
    const p = ps[i];
    const next = () => { if (id === playId) reveal(i + 1); };
    const start = () => { clearNow(); p.classList.add("show", "now"); p.scrollIntoView({ behavior: "smooth", block: "center" }); };
    if (canSpeak) speak(p.textContent, { onstart: start, onend: next });
    else { start(); setTimeout(next, 2600); }
  };
  reveal(0);
}

/* ---------- Pijit Mochi ---------- */
mochi.addEventListener("click", () => {
  if (!unlocked && canSpeak) speechSynthesis.getVoices(); // "bangunin" TTS di gesture pertama
  squeak(taps % 2 === 0);
  mochi.classList.remove("squish"); void mochi.offsetWidth; mochi.classList.add("squish");
  if (navigator.vibrate) navigator.vibrate(25);
  taps++;

  if (taps <= 3) {
    hearts.slice(0, taps).forEach(h => h.classList.add("on"));
    say(bubble, CONFIG.tapLines[taps - 1]);
    hint.textContent = taps < 3 ? `Pijit lagi ${3 - taps}x ya` : "";
  } else {
    say(bubble, CONFIG.extraTapLines[taps % CONFIG.extraTapLines.length]);
  }

  if (taps === 3) {
    mochi.classList.add("happy");
    unlocked = true;
    buildLetter();
    setTimeout(() => {
      letter.hidden = false;
      letter.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!canSpeak) ttsNote.hidden = false;
      playLetter(); // TTS otomatis jalan saat surat muncul (masih dalam rangkaian gesture pijit)
    }, 650);
  }
});
playBtn.addEventListener("click", playLetter);
stopBtn.addEventListener("click", stopSpeech);

/* ---------- Jawaban ---------- */
yesBtn.addEventListener("click", () => {
  stopSpeech(); squeak(true); confetti();
  mochi.classList.add("happy");
  body.querySelectorAll("p").forEach(p => p.classList.add("show"));
  sign.classList.add("show");
  $("#answer").innerHTML = '<p>Makasih ya, Mutiara 💖</p><button class="btn soft" id="againBtn">🔊 Dengerin lagi</button>';
  $("#againBtn").addEventListener("click", () => { stopSpeech(); if (canSpeak) speak(CONFIG.yesSpeech); });
  if (canSpeak) speak(CONFIG.yesSpeech);
  say(bubble, "Yeay!! Dimaafin 🥹💖");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

let dodges = 0;
function dodge() {
  if (noBtn.disabled) return;
  dodges++;
  if (dodges > 4) {
    noBtn.disabled = true;
    noBtn.textContent = "Yaudah, klik yg satunya aja 🥺";
    noBtn.style.transform = "none";
    return;
  }
  const x = (Math.random() - 0.5) * 140, y = (Math.random() - 0.5) * 60;
  noBtn.style.transform = `translate(${x}px,${y}px) rotate(${(Math.random() - 0.5) * 16}deg)`;
}
noBtn.addEventListener("pointerenter", dodge);
noBtn.addEventListener("click", () => {
  if (!noBtn.disabled) { dodge(); return; }
  stopSpeech(); squeak(false);
  if (canSpeak) speak(CONFIG.noSpeech);
  say(bubble, "Oke… aku tunggu ya 🥺");
});

/* ---------- Dekorasi ---------- */
function confetti() {
  const em = ["💖", "🌸", "✨", "🍓", "💗", "🧸"];
  for (let i = 0; i < 36; i++) {
    const s = document.createElement("span");
    s.className = "confetti";
    s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 18 + Math.random() * 20 + "px";
    s.style.animationDuration = 2.4 + Math.random() * 2.4 + "s";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 6000);
  }
}
(function floaters() {
  const box = document.querySelector(".floaters"), em = ["🌸", "💗", "✨", "🍓"];
  for (let i = 0; i < 12; i++) {
    const s = document.createElement("span");
    s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = 14 + Math.random() * 16 + "px";
    s.style.animationDuration = 14 + Math.random() * 14 + "s";
    s.style.animationDelay = -Math.random() * 20 + "s";
    box.appendChild(s);
  }
})();
