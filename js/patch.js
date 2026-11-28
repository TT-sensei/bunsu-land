// ===== ぶんすランド 演出＆手触りパッチ (js/patch.js) =====
// 既存コードには触らず、#main の再描画を監視して装飾だけを後付けする。
// きずなチップは保存済み bond の実数で表示する（config.js の NAVIANS と突き合わせる）。
import { NAVIANS } from "./config.js";

const STORAGE_KEY = "bunsu-land-progress-v1";
const main = document.querySelector("#main");
const soundButton = document.querySelector("#soundButton");
const NAVIAN_BY_NAME = {};
NAVIANS.forEach(n => { NAVIAN_BY_NAME[n.name] = n; });

let fxAudio = null;
let lastExactSig = "";
let lastMissSig = "";
let clearPlayed = false;

// --- ユーティリティ ---
function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}
function isSoundOn() {
  return !soundButton || soundButton.getAttribute("aria-pressed") !== "false";
}

// --- 追加SE（既存 playTone を邪魔しない控えめ音量。音OFF時は鳴らさない） ---
function playPatchSound(type) {
  if (!isSoundOn()) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    fxAudio = fxAudio || new AudioCtx();
    if (fxAudio.state === "suspended") fxAudio.resume();
    const now = fxAudio.currentTime;

    if (type === "slice") {
      // スパッ！という軽い高音スイープ
      const osc = fxAudio.createOscillator();
      const gain = fxAudio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(fxAudio.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "sparkle") {
      // ぴったり達成のキラリーン
      [659, 880, 1046, 1318].forEach((freq, i) => {
        const osc = fxAudio.createOscillator();
        const gain = fxAudio.createGain();
        osc.type = "sine";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.05, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(fxAudio.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  } catch {}
}

// --- 軽量パーティクル ---
function getFxLayer() {
  let layer = document.querySelector(".pl-fx-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "pl-fx-layer";
    document.body.appendChild(layer);
  }
  return layer;
}

function burstParticles(x, y, count = 16, symbols = ["✦", "★", "●", "◆"]) {
  const layer = getFxLayer();
  const colors = ["#f2bd59", "#ef8c70", "#64b89c", "#6ea8d8", "#b98cd8"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "pl-particle";
    el.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 48 + Math.random() * 95;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.color = colors[i % colors.length];
    el.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    el.style.setProperty("--dy", Math.sin(angle) * dist - 20 + "px");
    el.style.setProperty("--rot", (Math.random() * 320 - 160) + "deg");
    el.style.setProperty("--dur", (0.65 + Math.random() * 0.45) + "s");
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }
}

function celebrateCenter(count = 24) {
  burstParticles(window.innerWidth * 0.5, window.innerHeight * 0.36, count, ["★", "✦", "🎉", "●"]);
}

// --- ナビアンのリアクション演出 ---
function reactNavian(kind, text) {
  const box = main.querySelector(".navian-advice");
  if (!box) return;
  box.classList.remove("pl-happy", "pl-oops");
  const old = box.querySelector(".pl-reaction");
  if (old) old.remove();

  void box.offsetWidth; // アニメーション再発火
  box.classList.add(kind === "happy" ? "pl-happy" : "pl-oops");
  const tag = document.createElement("span");
  tag.className = "pl-reaction";
  tag.textContent = text;
  box.appendChild(tag);
}

// --- わけわけ島：リアルタイム・スライス軌跡 ---
let sliceState = null;

function ensureSliceSvg(board) {
  let svg = board.querySelector(".pl-slice-svg");
  if (!svg) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "pl-slice-svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.innerHTML =
      '<line class="pl-slice-glow" x1="0" y1="0" x2="0" y2="0"></line>' +
      '<line class="pl-slice-core" x1="0" y1="0" x2="0" y2="0"></line>' +
      '<circle class="pl-slice-tip" cx="0" cy="0" r="2.2"></circle>';
    board.appendChild(svg);
  }
  return svg;
}

main.addEventListener("pointerdown", (e) => {
  if (e.isPrimary === false) return;
  const board = e.target.closest("#cutBoard");
  if (!board) return;
  const rect = board.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  const svg = ensureSliceSvg(board);
  sliceState = { board, rect, svg, sx: x, sy: y, moved: false };
  updateSliceLine(x, y);
});

main.addEventListener("pointermove", (e) => {
  if (!sliceState) return;
  const { rect } = sliceState;
  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
  sliceState.moved = true;
  updateSliceLine(x, y);
});

function endSlice(e) {
  if (!sliceState) return;
  const { svg, moved } = sliceState;
  if (moved) {
    playPatchSound("slice");
    if (e && e.clientX) burstParticles(e.clientX, e.clientY, 8, ["✦", "★"]);
  }
  svg.remove();
  sliceState = null;
}
main.addEventListener("pointerup", endSlice);
main.addEventListener("pointercancel", () => {
  if (sliceState) {
    sliceState.svg.remove();
    sliceState = null;
  }
});

function updateSliceLine(x, y) {
  if (!sliceState) return;
  const { svg, sx, sy } = sliceState;
  svg.querySelectorAll("line").forEach((line) => {
    line.setAttribute("x1", sx);
    line.setAttribute("y1", sy);
    line.setAttribute("x2", x);
    line.setAttribute("y2", y);
  });
  const tip = svg.querySelector(".pl-slice-tip");
  tip.setAttribute("cx", x);
  tip.setAttribute("cy", y);
}

// --- きずなチップ（実データ版） ---
// クリア画面のマスコット画像 alt（進化サフィックス付き表示名）からナビアンを特定し、
// 保存済み bond の回数・5回満タンの割合・段階の言葉で表示する。特定できなければ出さない。
function buildBondStrip(clearBox, prog) {
  const bond = (prog.bond && typeof prog.bond === "object") ? prog.bond : {};
  const mascots = clearBox.querySelectorAll(".clear-mascots img");
  const chips = [];
  mascots.forEach((img) => {
    const baseName = (img.alt || "").replace(/・(エボル|ラスエボ)$/, "");
    const navian = NAVIAN_BY_NAME[baseName];
    if (!navian) return;
    const count = bond[navian.id] || 0;
    const pct = Math.min(count, 5) / 5 * 100;
    const outlook = count >= 5 ? "ラスエボ！" : count >= 2 ? "あと" + (5 - count) + "回で ラスエボ！" : "あと" + (2 - count) + "回 いっしょにクリアで 進化！";
    const chip = document.createElement("span");
    chip.className = "pl-bond-chip";
    const nameEl = document.createElement("span");
    nameEl.textContent = baseName;
    const bar = document.createElement("span");
    bar.className = "pl-bond-bar";
    const fill = document.createElement("i");
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    const status = document.createElement("span");
    status.textContent = "きずな " + count + " ・ " + outlook;
    chip.appendChild(nameEl);
    chip.appendChild(bar);
    chip.appendChild(status);
    chips.push(chip);
  });
  if (!chips.length) return;
  const strip = document.createElement("div");
  strip.className = "pl-bond-strip";
  chips.forEach(c => strip.appendChild(c));
  const mascotsWrap = clearBox.querySelector(".clear-mascots");
  if (mascotsWrap) mascotsWrap.after(strip);
}

// --- 画面描画ごとのパッチ装飾 ---
function decorate() {
  const prog = readProgress();
  const starsMap = prog.stars || {};
  const cleared = Array.isArray(prog.cleared) ? prog.cleared : [];

  // 1. マップ画面：★バッジ＆次の島ハイライト
  const cards = main.querySelectorAll(".island-card[data-stage]");
  if (cards.length) {
    clearPlayed = false;
    lastExactSig = "";
    lastMissSig = "";
    let markedNext = false;
    cards.forEach((card) => {
      if (card.dataset.plPatched) return;
      card.dataset.plPatched = "1";
      const id = Number(card.dataset.stage);
      const art = card.querySelector(".island-art");
      if (!art) return;

      if (cleared.includes(id)) {
        const s = Math.max(1, Math.min(3, Number(starsMap[String(id)] || 3)));
        const badge = document.createElement("span");
        badge.className = "pl-island-stars";
        badge.textContent = "★".repeat(s) + "☆".repeat(3 - s);
        art.appendChild(badge);
      } else if (!markedNext) {
        markedNext = true;
        card.classList.add("pl-next-island");
        const nextTag = document.createElement("span");
        nextTag.className = "pl-next-tag";
        nextTag.textContent = "つぎはここ！";
        art.appendChild(nextTag);
      }
    });
    return;
  }

  // 2. クリア画面：紙吹雪＆きずなチップ（実データ）
  const clearBox = main.querySelector(".clear-screen");
  if (clearBox) {
    if (!clearPlayed) {
      clearPlayed = true;
      celebrateCenter(28);
      setTimeout(() => celebrateCenter(18), 380);
    }
    if (!clearBox.dataset.plPatched) {
      clearBox.dataset.plPatched = "1";
      buildBondStrip(clearBox, prog);
    }
    return;
  }
  clearPlayed = false;

  // 3. プレイ中画面：「ぴったり！」と「おしい！」のリアクション
  const board = main.querySelector(".game-board");
  if (!board) return;

  const exactBtn = board.querySelector(
    '[data-action="bridge-finish"], [data-action="magic-finish"], [data-action="treasure-open"], [data-action="split-share"]'
  );
  const exactSig = exactBtn ? (exactBtn.dataset.action + ":" + (board.querySelector(".mission-label")?.textContent || "")) : "";
  if (exactBtn) {
    board.classList.add("pl-exact");
    if (exactSig !== lastExactSig) {
      lastExactSig = exactSig;
      const r = exactBtn.getBoundingClientRect();
      burstParticles(r.left + r.width / 2, r.top + r.height / 2, 16, ["★", "✦"]);
      playPatchSound("sparkle");
      reactNavian("happy", "ぴったり！");
    }
  } else {
    board.classList.remove("pl-exact");
    lastExactSig = "";
  }

  const missEl = board.querySelector(".is-over, .miss-card, .feedback-line.is-warn");
  const missSig = missEl ? missEl.textContent.trim().slice(0, 24) : "";
  if (missEl && missSig !== lastMissSig) {
    lastMissSig = missSig;
    reactNavian("oops", "だいじょうぶ！");
  } else if (!missEl) {
    lastMissSig = "";
  }
}

// #main の再描画を監視して安全に装飾を当てる（二重適用は dataset フラグで防ぐ）
const observer = new MutationObserver(() => {
  observer.disconnect();
  try { decorate(); } catch {}
  observer.observe(main, { childList: true, subtree: true });
});

try { decorate(); } catch {}
observer.observe(main, { childList: true, subtree: true });
