import { NAVIANS, ISLANDS, SPLIT_MISSIONS, BRIDGE_ROUNDS, MAGIC_ROUNDS, COMPARE_ROUNDS, PARTY_SETS, TREASURE, REWARDS, FRACTION_BADGE, getNavian, getBoss } from "./config.js";
import { add, compare, equal, simplify, fractionText, fractionHTML, percent, sumFractions } from "./fractions.js";

const main = document.querySelector("#main");
const soundButton = document.querySelector("#soundButton");
const treasureCount = document.querySelector("#treasureCount");
const navianCount = document.querySelector("#navianCount");
const STORAGE_KEY = "bunsu-land-progress-v1";
let pieceSequence = 0;
let audioContext = null;
let dragPieceIndex = null;

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      cleared:Array.isArray(raw.cleared) ? raw.cleared : [],
      rewards:Array.isArray(raw.rewards) ? raw.rewards : [],
      met:Array.isArray(raw.met) ? raw.met : [],
      bond:(raw.bond && typeof raw.bond === "object" && !Array.isArray(raw.bond)) ? raw.bond : {},
      plays:(raw.plays && typeof raw.plays === "object" && !Array.isArray(raw.plays)) ? raw.plays : {},
      ways:Array.isArray(raw.ways) ? raw.ways : [],
      stars:raw.stars || {},
      sound:raw.sound !== false
    };
  } catch {
    return {cleared:[],rewards:[],met:[],bond:{},plays:{},ways:[],stars:{},sound:true};
  }
}
const progress = loadProgress();
const state = {
  screen:"map", stageId:null, playIndex:0, clearEvolutions:[], clearFirst:false, clearNewWay:false,
  split:{round:0,cuts:[],miss:null,mistakes:0,checking:false,hint:""},
  bridge:{placed:[],used:[],overflow:false,message:"",mistakes:0,crossing:false},
  compare:{round:0,result:null,mistakes:0},
  magic:{inventory:[],selected:[],poured:[],overflow:false,message:"",mistakes:0},
  treasure:{step:0,inventory:[],selected:[],placed:[],comparePassed:false,feedback:"",overflow:false,mistakes:0},
  party:{round:0,result:null,mistakes:0}
};

function saveProgress() {
  // 保存に失敗しても（容量不足・ブラウザ制限など）ゲームが止まらないようにする
  try {
    localStorage.setItem(STORAGE_KEY,JSON.stringify(progress));
  } catch {}

  treasureCount.textContent = String(progress.rewards.length);
  if (navianCount) navianCount.textContent = String(progress.met.length);
  soundButton.textContent = progress.sound ? "♪ ON" : "♪ OFF";
  soundButton.setAttribute("aria-pressed",String(progress.sound));
}
function playTone(kind) {
  if (!progress.sound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext = audioContext || new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume();
    const notes = kind === "bad" ? [185,145] : kind === "win" ? [523,659,784] : [392,523];
    let start = audioContext.currentTime;
    notes.forEach((note,i)=>{
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = kind === "bad" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(note,start + i*.105);
      gain.gain.setValueAtTime(.0001,start + i*.105);
      gain.gain.exponentialRampToValueAtTime(.08,start + i*.105 + .015);
      gain.gain.exponentialRampToValueAtTime(.0001,start + i*.105 + .17);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(start + i*.105); osc.stop(start + i*.105 + .19);
    });
  } catch {}
}
function esc(text) {
  return String(text).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
// 文中の「3/4」のような分数を、縦積みの分数表示にそろえる
function fracText(s) {
  return esc(s).replace(/(\d+)\/(\d+)/g,(m,n,d)=>fractionHTML({n:Number(n),d:Number(d)}));
}
function makePiece(n,d,label) {
  return {id:"piece-"+(++pieceSequence),n:n,d:d,label:label || "かけら"};
}
function clonePiece(p) {
  return {id:"piece-"+(++pieceSequence),n:p.n,d:p.d,label:p.label || "かけら",whole:!!p.whole};
}
function totalOf(list) {
  return sumFractions(list.map(p=>({n:p.n,d:p.d})));
}
// おかわり問題：この島を遊ぶ回（playIndex）で決まった順に切り替わる
function bridgeRound() { return BRIDGE_ROUNDS[(state.playIndex || 0) % BRIDGE_ROUNDS.length]; }
function magicRound() { return MAGIC_ROUNDS[(state.playIndex || 0) % MAGIC_ROUNDS.length]; }
function magicStartInventory() { return magicRound().pieces.map(p=>makePiece(p.n,p.d,p.label)); }
function partySet() { return PARTY_SETS[(state.playIndex || 0) % PARTY_SETS.length]; }
function treasureSplitCount(level) { return level.splitInto || (level.boss?2:4); }
function newTreasureInventory(level) {
  return level.inventory.map(item=>({id:"piece-"+(++pieceSequence),n:item.n,d:item.d,label:item.label,whole:!!item.whole}));
}
// きずな（いっしょに島をクリアした回数）で姿が変わる。0〜1:通常 2〜4:エボル 5〜:ラスエボ
function bondOf(navian) { return progress.bond[navian.id] || 0; }
function evoStage(navian) { const b = bondOf(navian); return b >= 5 ? 2 : b >= 2 ? 1 : 0; }
function navianImage(navian) {
  const s = evoStage(navian);
  if (s === 0) return navian.image;
  if (s === 1) return navian.image.replace("/zako/","/zako-evolved/").replace(/\.webp$/,"-evolved.webp");
  return navian.image.replace("/zako/","/zako-lastevo/").replace(/\.webp$/,"-lastevo.webp");
}
function navianName(navian) {
  const s = evoStage(navian);
  return navian.name + (s === 1 ? "・エボル" : s === 2 ? "・ラスエボ" : "");
}
function evoOutlook(navian) {
  const b = bondOf(navian), s = evoStage(navian);
  if (s === 2) return "ラスエボ！";
  if (s === 1) return "あと"+(5-b)+"回で ラスエボ！";
  return "あと"+(2-b)+"回 いっしょにクリアで 進化！";
}
// クリア時にきずなを深める相手：チーム3体＋島のマスコット＋（わけわけ島は）おすそわけ相手
function participantsFor(stageId) {
  const ids = stageNavians(stageId).map(n=>n.id);
  const island = ISLANDS.find(s=>s.id===Number(stageId));
  if (island) ids.push(island.mascot);
  if (Number(stageId)===1) NAVIANS.slice(1,5).forEach(n=>ids.push(n.id));
  return Array.from(new Set(ids));
}
function stageNavians(stageId) {
  const id = Number(stageId);
  // 遊ぶたびに顔ぶれが少しずつ入れ替わる（1回目は従来どおり）。プレイ中とクリア画面では同じ顔ぶれにする。
  const rotation = (state.stageId === id && state.screen !== "map") ? state.playIndex : (progress.plays[String(id)] || 0);
  const start = (id-1)*2 + rotation*5;
  return [NAVIANS[start % NAVIANS.length],NAVIANS[(start+3)%NAVIANS.length],NAVIANS[(start+7)%NAVIANS.length]];
}
function advisorFor(stageId) {
  return stageNavians(stageId)[0];
}
function sidePanel(stageId, tip) {
  const team = stageNavians(stageId);
  const guide = advisorFor(stageId);
  return '<aside class="side-panel">' +
    '<div class="navian-advice"><img src="'+navianImage(guide)+'" alt="'+esc(navianName(guide))+'"><div><strong>'+esc(navianName(guide))+'のひとこと</strong><p>'+esc(guide.line)+'</p></div></div>' +
    '<div class="navian-gang">'+team.map(n=>'<figure><img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'"><figcaption>'+esc(navianName(n))+'</figcaption></figure>').join("")+'</div>' +
    '<div><button class="tip-toggle" data-action="show-tip" type="button">ナビアンのヒントを見る</button><div class="tip-body" id="tipBody">'+fracText(tip)+'</div></div>' +
  '</aside>';
}
function gameHeading(island) {
  const emojis = {1:"🍊",2:"🌉",3:"🫙",4:"✨",5:"🗝️",6:"🎉"};
  return '<div class="game-heading"><div class="stage-emblem">'+emojis[island.id]+'</div><div><h1>'+island.title+'</h1><p>'+island.subtitle+'</p></div></div>';
}
function stageBgOpen(island) {
  return '<div class="stage-bg" style="background-image:linear-gradient(rgba(255,253,244,.80),rgba(255,253,244,.90)),url(\''+island.bg+'\')">';
}
function gameFrame(island, body, tip) {
  const cleared = progress.cleared.length;
  return '<div class="game-topline"><button class="back-button" data-action="go-map" type="button">← 島のマップ</button><div class="game-progress">クリア '+cleared+' / '+ISLANDS.length+' 島</div></div>' +
    stageBgOpen(island) +
    gameHeading(island) +
    '<div class="game-layout"><section class="game-board pop-in">'+body+'</section>'+sidePanel(island.id,tip)+'</div></div>';
}
function renderMap() {
  const clearedCount = progress.cleared.length;
  const heroNav = [NAVIANS[6],NAVIANS[0],NAVIANS[7]];
  main.innerHTML =
    '<section class="hero-panel">' +
      '<div><div class="eyebrow">TOUCH · PLAY · DISCOVER</div><h1 class="hero-title">さわって、わけて、<br>分数のふしぎを見つけよう！</h1>' +
      '<p class="hero-copy">切ってみる。ならべてみる。くらべてみる。<br>あそんでいるうちに、分数のしくみが見えてくる冒険へ！</p>' +
      '<div class="hero-cta"><button class="primary-button" data-stage="1" type="button">冒険をはじめる　→</button><span class="eyebrow">6つの島をめぐろう</span></div></div>' +
      '<div class="hero-mascots">'+heroNav.map(n=>'<img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'">').join("")+'</div>' +
    '</section>' +
    '<div class="section-heading"><div><h2>冒険する島をえらぼう</h2><p>どの島からあそんでも大丈夫！</p></div><div class="progress-summary"><span>'+clearedCount+'/'+ISLANDS.length+' クリア</span><span class="progress-track"><i style="width:'+(clearedCount/ISLANDS.length*100)+'%"></i></span></div></div>' +
    '<section class="island-grid">'+ISLANDS.map(island=>{
      const n = getNavian(island.mascot);
      const boss = getBoss(island.id);
      const done = progress.cleared.includes(island.id);
      const bossHtml = boss ? '<span class="boss-corner"><img class="'+(done?"":"silhouette")+'" src="'+boss.image+'" alt="'+(done?esc(boss.name):"島のボス")+'"><span class="boss-tag">'+(done?esc(boss.name):"？？？のボス")+'</span></span>' : "";
      return '<button class="island-card" data-stage="'+island.id+'" data-tone="'+island.color+'" type="button"><div class="island-art" style="background-image:url(\''+island.bg+'\')"><span class="island-number">'+String(island.id).padStart(2,"0")+'</span>'+(done?'<span class="island-done">✓ クリア</span>':'')+'<img class="mascot-img" src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'">'+bossHtml+'</div><h3>'+island.title+'</h3><p>'+island.description+'</p><span class="island-mechanic">'+island.mechanic+'</span></button>';
    }).join("")+'</section>' +
    '<section class="navians-section"><div class="navians-head"><div><h3>島でまっているナビアンたち</h3><p>みんなの力をかりて、分数のふしぎを見つけよう！</p></div><span class="eyebrow">YOUR ADVENTURE MATES</span></div><div class="navian-row">'+NAVIANS.map(n=>'<div class="navian-tile"><img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'"><span>'+esc(navianName(n))+'</span></div>').join("")+'</div></section>';
  main.focus({preventScroll:true});
}
function renderCollection() {
  const unlocked = progress.rewards;
  const allRewards = REWARDS.map(r=>{
    const got = unlocked.includes(r.id);
    return '<div class="collection-item '+(got?"":"is-locked")+'"><img src="'+r.image+'" alt="'+r.name+'"><strong>'+r.name+'</strong><small>'+(got?"ゲット！":"まだ見つかっていない")+'</small></div>';
  }).join("");
  const badgeGot = progress.cleared.length >= ISLANDS.length;
  main.innerHTML = '<div class="game-topline"><button class="back-button" data-action="go-map" type="button">← 島のマップ</button><div class="game-progress">お宝 '+unlocked.length+' / '+REWARDS.length+'</div></div>' +
    '<div class="game-heading"><div class="stage-emblem">🏺</div><div><h1>たから図鑑</h1><p>冒険で見つけた宝物がここに集まるよ。</p></div></div>' +
    '<section class="game-board"><div class="section-heading"><div><h2>あつめたお宝</h2><p>島をクリアすると、新しいお宝がふえるよ。</p></div></div>' +
    '<div class="collection-grid">'+allRewards+(badgeGot?'<div class="collection-item"><img src="'+FRACTION_BADGE+'" alt="分数センスバッジ"><strong>分数センス</strong><small>6つの島を制覇！</small></div>':'')+'</div>' +
    '<div class="section-heading"><div><h2>冒険のなかまたち</h2><p>いつでもいっしょのナビアンたち。</p></div></div>' +
    '<div class="navian-row">'+NAVIANS.map(n=>'<div class="navian-tile"><img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'"><span>'+esc(navianName(n))+'</span></div>').join("")+'</div></section>';
  main.focus({preventScroll:true});
}
function markMet(ids) {
  const before = progress.met.length;
  progress.met = Array.from(new Set(progress.met.concat(ids)));
  if (progress.met.length !== before) saveProgress();
}
function startStage(id) {
  state.stageId = Number(id);
  state.screen = "game";
  state.playIndex = progress.plays[String(state.stageId)] || 0;
  progress.plays[String(state.stageId)] = state.playIndex + 1;
  state.clearEvolutions = [];
  state.clearFirst = false;
  state.clearNewWay = false;
  state.split = {round:0,cuts:[],miss:null,mistakes:0,checking:false,hint:""};
  state.bridge = {placed:[],used:[],overflow:false,message:"",mistakes:0,crossing:false};
  state.compare = {round:0,result:null,mistakes:0};
  state.magic = {
    inventory:magicStartInventory(),
    selected:[],poured:[],overflow:false,message:"",mistakes:0
  };
  const firstLevel = TREASURE.levels[0];
  state.treasure = {step:0,inventory:newTreasureInventory(firstLevel),selected:[],placed:[],comparePassed:false,feedback:"",overflow:false,mistakes:0};
  state.party = {round:0,result:null,mistakes:0};
  const islandForMet = ISLANDS.find(s=>s.id===state.stageId);
  const metIds = stageNavians(state.stageId).map(n=>n.id);
  if (islandForMet) metIds.push(islandForMet.mascot);
  if (state.stageId===1) NAVIANS.slice(1,5).forEach(n=>metIds.push(n.id));
  markMet(metIds);
  render();
}
// わけわけ島の等分は「何列×何行」の形で考える。3等分なら3列×1行（または1列×3行）、
// 6等分なら3列×2行（または2列×3行）のように、割り切れる組み合わせを候補にする。
function splitGridOptions(parts) {
  const all = [];
  for (let c=1;c<=parts;c++) if (parts%c===0) all.push({cols:c,rows:parts/c});
  const mixed = all.filter(g=>g.cols>=2&&g.rows>=2);
  return mixed.length?mixed:all;
}
function splitGridLines(grid,orientation) {
  const count = orientation==="vertical"?grid.cols:grid.rows;
  const lines = [];
  for (let k=1;k<count;k++) lines.push(k/count);
  return lines;
}
// 今の切り目と矛盾しない（その形にそろえられる）候補だけを残す
function splitConsistentGrids(cuts,parts) {
  return splitGridOptions(parts).filter(g=>cuts.every(c=>splitGridLines(g,c.orientation).some(l=>Math.abs(l-c.position)<.001)));
}
function splitNeeded(parts) {
  return Math.min.apply(null,splitGridOptions(parts).map(g=>(g.cols-1)+(g.rows-1)));
}
function splitComplete() {
  const mission = SPLIT_MISSIONS[state.split.round];
  const v = state.split.cuts.filter(c=>c.orientation==="vertical").length;
  const h = state.split.cuts.filter(c=>c.orientation==="horizontal").length;
  return splitConsistentGrids(state.split.cuts,mission.parts).some(g=>v===g.cols-1&&h===g.rows-1);
}
function renderSplit() {
  const mission = SPLIT_MISSIONS[state.split.round];
  const cols = state.split.cuts.filter(c=>c.orientation==="vertical").length + 1;
  const rows = state.split.cuts.filter(c=>c.orientation==="horizontal").length + 1;
  const cutLines = state.split.cuts.map(c=>'<span class="cut-line '+c.orientation+'" style="'+(c.orientation==="vertical"?"left":"top")+':'+(c.position*100)+'%"></span>').join("");
  const guide = state.split.round===0 && state.split.cuts.length===0 ? '<span class="cut-line cut-guide horizontal"></span>' : "";
  const miss = state.split.miss;
  const missLine = miss ? '<span class="cut-preview '+miss.orientation+'" style="'+(miss.orientation==="vertical"?"left":"top")+':'+(miss.position*100)+'%"></span>' : "";
  let extra = "";
  if (miss) {
    const pct = Math.round(miss.position*100);
    const dup = miss.reason==="dup";
    extra = '<div class="miss-card"><strong>'+(dup?"そこは、もう切ったところだよ。":"おっと！大きさがちがうみたい。")+'</strong><p>'+(dup?"あいているところを、スーッと切ってみよう。":"切った線の左右（上下）を重ねると、こんなに差があるよ。切る場所をたしかめてみよう！")+'</p>'+(dup?"":'<div class="miss-bars"><span style="width:'+pct+'%">'+pct+'%</span><span style="width:'+(100-pct)+'%">'+(100-pct)+'%</span></div>')+'</div>';
  }
  const done = splitComplete();
  const needed = splitNeeded(mission.parts);
  const boardState = state.split.checking ? " is-checking" : done ? " is-done-pending" : "";
  let piecesHtml = "";
  for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
    piecesHtml += '<div class="cut-piece" style="--sx:'+Math.sign(c-(cols-1)/2)+';--sy:'+Math.sign(r-(rows-1)/2)+'"></div>';
  }
  const recipients = NAVIANS.slice(1,1+mission.people).map(n=>'<div class="recipient"><img src="'+navianImage(n)+'" alt=""><span>'+esc(navianName(n))+'</span></div>').join("");
  return '<div class="mission-label">MISSION '+(state.split.round+1)+' / '+SPLIT_MISSIONS.length+'</div>' +
    '<div class="mission-title">'+fracText(mission.name+'：'+mission.prompt)+'</div><p class="mission-copy">パンを指でスーッとなぞって切ってみよう。ぜんぶ同じ大きさになるように切ってね。</p>' +
    '<div class="cut-area-wrap"><div class="cut-board'+boardState+'" id="cutBoard" aria-label="パンをスワイプして切る"><div class="cut-grid" style="grid-template-columns:repeat('+cols+',1fr);grid-template-rows:repeat('+rows+',1fr)">'+piecesHtml+'</div><div class="cut-fx">'+guide+cutLines+missLine+'</div></div><div class="cut-hint">'+(done?"いい感じ！ナビアンにおすそわけしよう。":(state.split.hint || "パンの上を、端から端までスーッとなぞってね。"))+'</div>'+(state.split.checking?'<div class="share-banner pop-in">重ねてみたら… おなじ大きさ！</div>':'')+'</div>' +
    extra +
    (done?'<div class="recipient-row'+(mission.people>=6?" many":"")+'">'+recipients+'</div>':'') +
    '<div class="game-toolbar"><div class="left"><button class="soft-button" data-action="split-reset" type="button">↺ もとにもどす</button></div><div class="right">'+(done?'<button class="primary-button" data-action="split-share" type="button" '+(state.split.checking?"disabled":"")+'>みんなにおすそわけ！</button>':'<span class="feedback-line">切った数：'+state.split.cuts.length+' / '+needed+'</span>')+'</div></div>';
}
function renderBridge() {
  const round = bridgeRound();
  const target = round.target;
  const total = totalOf(state.bridge.placed);
  const current = total.n/total.d;
  const goal = target.n/target.d;
  const segments = state.bridge.placed.map(p=>'<div class="bridge-segment" style="flex:0 0 '+(current>0?(p.n/p.d/current*100):0)+'%">'+fractionHTML(p)+'</div>').join("");
  const usedSet = state.bridge.used;
  const inventory = round.pieces.map((p,i)=>'<button class="piece-bar" data-action="bridge-add" data-index="'+i+'" draggable="true" data-drag-index="'+i+'" type="button" style="width:calc('+(p.n/p.d*100)+'% - 6px)" '+(usedSet.includes(i)?"disabled":"")+'>'+fractionHTML(p)+'<small>パーツ '+(i+1)+'</small></button>').join("");
  const exact = equal(total,target);
  return '<div class="mission-label">BRIDGE REPAIR</div><div class="mission-title">'+fracText(round.prompt)+'</div><p class="mission-copy">パーツをタップするか、橋の上までドラッグしてね。ちょうど'+fractionHTML(target)+'になったら橋がつながるよ。</p>' +
    '<div class="bridge-wrap"><div class="bridge-bank"><div class="bridge-track '+(state.bridge.overflow?"is-over":"")+'" id="bridgeDrop"><div class="bridge-fill" style="width:'+Math.max(0,Math.min(100,current*100))+'%">'+segments+'</div><div class="bridge-flag" style="left:'+(goal*100)+'%"><span>🚩</span><i></i></div></div><div class="bridge-target"><span class="bt-start">スタート</span><span class="bt-goal" style="left:'+(goal*100)+'%">🚩 目標 '+fractionHTML(target)+'</span></div><div class="bridge-gap"></div></div></div>' +
    '<div class="bar-list bridge-bars">'+inventory+'</div>' +
    '<div class="feedback-line '+(state.bridge.overflow?"is-warn":"")+'">'+(state.bridge.message || (exact?"ぴったり！橋が完成したよ。":"今は "+fractionHTML(total)+" ぶん。目標の旗まで、あと少し！"))+'</div>' +
    '<div class="game-toolbar"><div class="left"><button class="soft-button" data-action="bridge-undo" type="button" '+(state.bridge.placed.length?"":"disabled")+'>ひとつもどす</button></div><div class="right">'+(exact?'<button class="primary-button" data-action="bridge-finish" type="button">橋をわたろう！</button>':'')+'</div></div>';
}
function renderJarOption(key,f,chosen) {
  let lines = "";
  for (let k=1;k<f.d;k++) lines += '<span class="jar-line" style="bottom:'+(k/f.d*100)+'%"></span>';
  return '<button class="jar-option '+(chosen?"is-chosen":"")+'" data-action="compare-pick" data-choice="'+key+'" type="button"><div class="jar"><div class="jar-fill" style="height:'+percent(f)+'%"></div>'+lines+'</div><span class="jar-label">'+fractionHTML(f)+'</span><span class="jar-sub">ジュース '+fractionText(f)+'</span></button>';
}
function renderCompare() {
  const q = COMPARE_ROUNDS[state.compare.round];
  const r = state.compare.result;
  const options = renderJarOption("a",q.a,r&&r.choice==="a") + renderJarOption("b",q.b,r&&r.choice==="b");
  const result = r ? '<div class="compare-result"><strong>'+(r.correct?"そのとおり！":"おしい！")+ '</strong><p>'+(r.correct?fracText(q.explain):(r.actual==="same"?"2つは同じ量だよ。":"右と左のびんの液面を見くらべてみよう。"))+'</p></div>' : "";
  const action = r ? (r.correct?'<button class="primary-button" data-action="compare-next" type="button">つぎのくらべっこ →</button>':'<button class="soft-button" data-action="compare-retry" type="button">もう一度えらぶ</button>') : "";
  return '<div class="mission-label">COMPARE '+(state.compare.round+1)+' / '+COMPARE_ROUNDS.length+'</div>' +
    '<div class="mission-title">'+fracText(q.prompt)+'</div><p class="mission-copy">びんの形も大きさも同じだよ。中に入っている量を、目で見くらべよう。</p>' +
    '<div class="jar-row">'+options+'</div><div style="display:flex;justify-content:center"><button class="same-button" data-action="compare-pick" data-choice="same" type="button">おなじ！</button></div>' +
    result + '<div class="game-toolbar"><div class="left"><span class="feedback-line">液面の高さに注目！</span></div><div class="right">'+action+'</div></div>';
}
const FOOD_NAMES = { pizza:"ピザ", bread:"パン", drink:"のみもの" };
let foodSeq = 0;
// パーティー島の食べ物は、形がちがっても「全体を○つに等分したうちの1つ」が見えるように描く。
// 色つきの1つ分（is-one）は、どの食べ物でも同じ色にして見つけやすくする。
function pizzaSVG(parts, piece) {
  const cx = 60, cy = 60, r = 52;
  let slices = "";
  let tops = "";
  for (let i = 0; i < parts; i++) {
    const a0 = (i * 360 / parts - 90) * Math.PI / 180;
    const a1 = ((i + 1) * 360 / parts - 90) * Math.PI / 180;
    const x0 = (cx + r * Math.cos(a0)).toFixed(1), y0 = (cy + r * Math.sin(a0)).toFixed(1);
    const x1 = (cx + r * Math.cos(a1)).toFixed(1), y1 = (cy + r * Math.sin(a1)).toFixed(1);
    const large = (360 / parts) > 180 ? 1 : 0;
    slices += '<path class="food-part' + (i === piece ? " is-one" : "") + '" d="M' + cx + ' ' + cy + ' L' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1 + ' ' + y1 + ' Z"/>';
    const am = ((i + 0.5) * 360 / parts - 90) * Math.PI / 180;
    tops += '<circle class="pizza-top" cx="' + (cx + 31 * Math.cos(am)).toFixed(1) + '" cy="' + (cy + 31 * Math.sin(am)).toFixed(1) + '" r="4.6"/>';
  }
  return '<svg class="food-svg food-pizza" viewBox="0 0 120 120" role="img" aria-label="ピザ"><circle class="pizza-crust" cx="60" cy="60" r="57"/>' + slices + tops + '<circle class="pizza-center" cx="60" cy="60" r="3.6"/></svg>';
}
function breadGrid(parts) {
  return { 2:[2,1], 3:[3,1], 4:[2,2], 6:[3,2], 8:[4,2] }[parts] || [parts,1];
}
function breadSVG(parts, piece) {
  const grid = breadGrid(parts);
  const cols = grid[0], rows = grid[1];
  const x0 = 16, y0 = 20, w = 128, h = 68, gap = 3;
  const cw = (w - gap * (cols - 1)) / cols, ch = (h - gap * (rows - 1)) / rows;
  let cells = "";
  for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++) {
    const idx = rI * cols + cI;
    cells += '<rect class="food-part' + (idx === piece ? " is-one" : "") + '" x="' + (x0 + cI * (cw + gap)).toFixed(1) + '" y="' + (y0 + rI * (ch + gap)).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + ch.toFixed(1) + '" rx="5"/>';
  }
  return '<svg class="food-svg food-bread" viewBox="0 0 160 108" role="img" aria-label="パン"><rect class="bread-crust" x="6" y="10" width="148" height="88" rx="16"/>' + cells + '</svg>';
}
function drinkSVG(parts, piece) {
  const uid = "glassClip" + (++foodSeq);
  const glassPath = "M21 18 L99 18 L91 112 Q90 120 82 120 L38 120 Q30 120 29 112 Z";
  const top = 26, bottom = 110, h = (bottom - top) / parts;
  let bands = "";
  for (let i = 0; i < parts; i++) {
    const y = (bottom - (i + 1) * h).toFixed(1);
    bands += '<rect class="food-part' + (i === piece ? " is-one" : "") + '" x="6" y="' + y + '" width="108" height="' + (h + 0.6).toFixed(1) + '"/>';
  }
  return '<svg class="food-svg food-drink" viewBox="0 0 120 130" role="img" aria-label="のみもの">' +
    '<defs><clipPath id="' + uid + '"><path d="' + glassPath + '"/></clipPath></defs>' +
    '<rect class="straw" x="64" y="-2" width="9" height="36" rx="4.5" transform="rotate(13 68 16)"/>' +
    '<g clip-path="url(#' + uid + ')"><rect x="6" y="18" width="108" height="104" class="drink-juice"/>' + bands + '</g>' +
    '<path class="glass-line" d="' + glassPath + '"/></svg>';
}
function foodSVG(food, parts, piece) {
  if (food === "pizza") return pizzaSVG(parts, piece);
  if (food === "bread") return breadSVG(parts, piece);
  return drinkSVG(parts, piece);
}
function renderParty() {
  const set = partySet();
  const q = set[state.party.round];
  const r = state.party.result;
  let title = "", copy = "", stage = "";
  if (q.kind === "A") {
    title = "この1つ分は 何分の1？";
    copy = FOOD_NAMES[q.food] + "を同じ大きさに分けたよ。色のついた1つ分を、分数で表してみよう。";
    stage = '<div class="party-stage">' + foodSVG(q.food, q.parts, q.piece) + '</div>' +
      '<div class="party-choices">' + q.choices.map(d => '<button class="party-choice' + (r && r.choice === d ? " is-chosen" : "") + '" data-action="party-pick" data-choice="' + d + '" type="button">' + fractionHTML({n:1, d:d}) + '</button>').join("") + '</div>';
  } else {
    title = fracText("1/" + q.target + " は どっち？");
    copy = "色のついた1つ分が、その分数になっている方をえらんでね。";
    stage = '<div class="party-foods">' + q.foods.map((f, i) => '<button class="party-pick' + (r && r.choice === i ? " is-chosen" : "") + '" data-action="party-pick" data-choice="' + i + '" type="button">' + foodSVG(f.food, f.parts, f.piece) + '<span class="party-food-name">' + FOOD_NAMES[f.food] + '</span></button>').join("") + '</div>';
  }
  const hint = q.kind === "A" ? "色のついた1つ分が答えだよ。ぜんぶで何つに分かれているか、数えてみよう。" : "全体が" + q.target + "つに分かれている方を探してみよう。";
  const result = r ? '<div class="compare-result"><strong>' + (r.correct ? "そのとおり！" : "おしい！") + '</strong><p>' + (r.correct ? fracText(q.explain) : hint) + '</p></div>' : "";
  const action = r ? (r.correct ? '<button class="primary-button" data-action="party-next" type="button">' + (state.party.round < set.length - 1 ? "つぎの問題 →" : "パーティーをおわる") + '</button>' : '<button class="soft-button" data-action="party-retry" type="button">もう一度えらぶ</button>') : "";
  return '<div class="mission-label">PARTY QUIZ ' + (state.party.round + 1) + ' / ' + set.length + '</div>' +
    '<div class="mission-title">' + title + '</div><p class="mission-copy">' + copy + '</p>' +
    stage + result +
    '<div class="game-toolbar"><div class="left"><span class="feedback-line">色のついた1つ分に注目！</span></div><div class="right">' + action + '</div></div>';
}
function renderMagicPiece(piece) {
  const selected = state.magic.selected.includes(piece.id);
  const w = Math.min(100, piece.n/piece.d*100);
  return '<button class="piece-bar '+(selected?"is-selected":"")+'" data-action="magic-select" data-id="'+piece.id+'" type="button" style="width:calc('+w+'% - 6px)">'+fractionHTML(piece)+'<small>'+esc(piece.label)+'</small></button>';
}
function renderMagic() {
  const target = magicRound().target;
  const total = totalOf(state.magic.poured);
  const exact = equal(total,target);
  const selectedCount = state.magic.selected.length;
  const chosen = state.magic.inventory.filter(p=>state.magic.selected.includes(p.id));
  const canSplit = chosen.length===1 && chosen[0].n===1;
  const canCombine = chosen.length===2;
  const poured = state.magic.poured.map(p=>'<span class="placed-tag">'+fractionHTML(p)+'</span>').join("");
  const liquidHeight = Math.min(100,(total.n/total.d)*100);
  let scaleLines = "";
  for (let k=1;k<target.d;k++) scaleLines += '<span class="cl'+(k===target.n?" is-target":"")+'" style="bottom:'+(k/target.d*100)+'%"><em>'+fractionHTML(simplify({n:k,d:target.d}))+'</em></span>';
  const scale = '<div class="cauldron-scale">'+scaleLines+'</div>';
  return '<div class="mission-label">MAGIC MIX</div><div class="mission-title">調合なべを'+fractionHTML(target)+'まで満たそう！</div><p class="mission-copy">かけらを選んで、分けたり、くっつけたり。できたら鍋に注いでみよう。</p>' +
    '<div class="cauldron-wrap"><div class="cauldron" style="--target-height:'+(target.n/target.d*100)+'%"><div class="cauldron-liquid" style="height:'+liquidHeight+'%"></div>'+scale+'<div class="cauldron-mark"><span>目標 '+fractionHTML(target)+'</span></div></div><div class="magic-actions"><button class="soft-button" data-action="magic-split" type="button" '+(canSplit?"":"disabled")+'>✂ 2つに分ける</button><button class="soft-button" data-action="magic-combine" type="button" '+(canCombine?"":"disabled")+'>✦ くっつける</button><button class="primary-button" data-action="magic-pour" type="button" '+(selectedCount?"":"disabled")+'>なべに注ぐ</button><button class="soft-button" data-action="magic-undo" type="button" '+(state.magic.poured.length?"":"disabled")+'>ひとつもどす</button></div></div>' +
    '<div class="mix-summary"><span>手もちのかけら</span><span>いま '+selectedCount+'こ えらんでいるよ</span><span>なべ '+fractionHTML(total)+' / '+fractionHTML(target)+'</span></div>' +
    '<div class="piece-inventory bar-list">'+(state.magic.inventory.map(renderMagicPiece).join("") || '<span class="collection-note">手もちのかけらはないよ。</span>')+'</div>' +
    '<div class="placed-tray">'+(poured||'<span class="collection-note">注いだかけらは、ここに並ぶよ。</span>')+'</div>' +
    '<div class="feedback-line '+(state.magic.overflow?"is-warn":"")+'">'+(state.magic.message || (exact?"ぴったり！魔法陣が光りはじめたよ。":"かけらを選んで、なべに注いでみよう。"))+'</div>' +
    '<div class="game-toolbar"><div class="left"><button class="soft-button" data-action="magic-reset" type="button">最初からやりなおす</button></div><div class="right">'+(exact?'<button class="primary-button" data-action="magic-finish" type="button">調合できた！</button>':'')+'</div></div>';
}
function renderTreasure() {
  const level = TREASURE.levels[state.treasure.step];
  const target = level.target;
  const total = totalOf(state.treasure.placed);
  const exact = equal(total,target);
  const sumValue = total.n/total.d;
  const goalValue = target.n/target.d;
  const ratio = sumValue/goalValue;
  const selectedCount = state.treasure.selected.length;
  const inventory = state.treasure.inventory.map(p=>{
    const selected = state.treasure.selected.includes(p.id);
    const w = Math.min(100, p.n/p.d*100);
    return '<button class="piece-bar '+(selected?"is-selected":"")+'" data-action="treasure-select" data-id="'+p.id+'" type="button" style="width:calc('+w+'% - 6px)">'+fractionHTML(p)+'<small>'+esc(p.label)+'</small></button>';
  }).join("");
  let keyholeScale = "";
  for (let k=1;k<target.n;k++) keyholeScale += '<span style="left:'+(k/target.n*100)+'%"></span>';
  const placed = state.treasure.placed.map(p=>'<div class="keyhole-piece" style="flex:0 0 '+(sumValue>0?(p.n/p.d/sumValue*100):0)+'%">'+fractionHTML(p)+'</div>').join("");
  const comparePrompt = level.compare && !state.treasure.comparePassed ?
    '<div class="compare-inscription"><strong>石碑の問い：大きいほうを使おう</strong><button data-action="treasure-compare" data-choice="a" type="button">'+fractionHTML({n:1,d:2})+'</button><span>それとも</span><button data-action="treasure-compare" data-choice="b" type="button">'+fractionHTML({n:1,d:4})+'</button></div>' : "";
  let splitButton = "";
  if (state.treasure.inventory.some(p=>p.whole)) {
    splitButton = '<button class="soft-button" data-action="treasure-split" type="button">水晶を'+treasureSplitCount(level)+'つに分ける</button>';
  }
  const progressMessage = state.treasure.feedback || (exact?"ぴったり！鍵穴が光っているよ。":"使うかけらを選んで、鍵穴にはめてみよう。");
  const boss = getBoss(5);
  const bossBanner = (level.boss && boss) ? '<div class="treasure-boss"><img src="'+boss.image+'" alt="'+esc(boss.name)+'"><div><strong>島のボス '+esc(boss.name)+'</strong><p>「'+esc(boss.line)+'」</p></div></div>' : "";
  return '<div class="mission-label">ANCIENT KEY CRAFT · '+(state.treasure.step+1)+' / '+TREASURE.levels.length+'</div>' +
    '<div class="mission-title">'+fracText(level.title+'：'+level.prompt)+'</div><p class="mission-copy">かけらを選んで「はめこむ」。入れすぎても大丈夫、もどしてやりなおせるよ。</p>' +
    bossBanner +
    '<div class="treasure-workbench"><div class="keyhole-card"><div class="keyhole-head"><span>宝箱の鍵穴</span><span>目標 '+fractionHTML(target)+'</span></div><div class="keyhole-track '+(state.treasure.overflow?"is-over":"")+'"><div class="keyhole-fill" style="width:'+Math.max(0,Math.min(100,ratio*100))+'%">'+placed+'</div><div class="keyhole-scale">'+keyholeScale+'</div></div></div>' +
    comparePrompt + '<div class="piece-inventory bar-list">'+(inventory||'<span class="collection-note">手もちのかけらがなくなったよ。</span>')+'</div>' +
    '<div class="workbench-actions">'+splitButton+(level.compare&&!state.treasure.comparePassed?"":'<button class="primary-button" data-action="treasure-place" type="button" '+(selectedCount?"":"disabled")+'>鍵穴にはめこむ</button>')+'<button class="soft-button" data-action="treasure-undo" type="button" '+(state.treasure.placed.length?"":"disabled")+'>ひとつもどす</button></div>' +
    '<div class="placed-tray">'+(state.treasure.placed.map(p=>'<span class="placed-tag">'+fractionHTML(p)+'</span>').join("")||'<span class="collection-note">はめたかけらがここに並ぶよ。</span>')+'</div>' +
    '<div class="feedback-line '+(state.treasure.overflow?"is-warn":"")+'">'+progressMessage+'</div>' +
    (exact?'<div class="game-toolbar"><div></div><div class="right"><button class="primary-button" data-action="treasure-open" type="button">宝箱をあける！</button></div></div>':'')+'</div>';
}
function renderZukan() {
  const metSet = new Set(progress.met);
  const tiles = NAVIANS.map(n=>{
    const met = metSet.has(n.id);
    if (met) return '<div class="zukan-item"><img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'"><strong>'+esc(navianName(n))+'</strong><small class="zukan-kind">'+esc(n.kind)+'</small><p>'+esc(n.line)+'</p><small class="zukan-bond">きずな '+bondOf(n)+'</small><p class="zukan-evo">'+esc(evoOutlook(n))+'</p></div>';
    return '<div class="zukan-item is-unknown"><img class="silhouette" src="'+n.image+'" alt="まだ出会っていないナビアン"><strong>？？？</strong><small class="zukan-kind">　</small><p>島であそぶと出会えるよ</p></div>';
  }).join("");
  const bossTiles = ISLANDS.map(island=>{
    const boss = getBoss(island.id);
    if (!boss) return "";
    const got = progress.cleared.includes(island.id);
    if (got) return '<div class="zukan-item zukan-boss"><img src="'+boss.image+'" alt="'+esc(boss.name)+'"><strong>'+esc(boss.name)+'</strong><small class="zukan-kind">'+esc(island.title)+'のボス</small><p>'+esc(boss.line)+'</p></div>';
    return '<div class="zukan-item zukan-boss is-unknown"><img class="silhouette" src="'+boss.image+'" alt="まだ仲間になっていないボス"><strong>？？？</strong><small class="zukan-kind">'+esc(island.title)+'のボス</small><p>島をクリアすると仲間になるよ</p></div>';
  }).join("");
  main.innerHTML = '<div class="game-topline"><button class="back-button" data-action="go-map" type="button">← 島のマップ</button><div class="game-progress">出会った '+progress.met.length+' / '+NAVIANS.length+'</div></div>' +
    '<div class="game-heading"><div class="stage-emblem">📖</div><div><h1>ナビアン図鑑</h1><p>島であそぶと、ナビアンと出会えるよ。ぜんいんに会えるかな？</p></div></div>' +
    '<section class="game-board"><div class="zukan-grid">'+tiles+'</div>' +
    '<div class="section-heading"><div><h2>島のボスたち</h2><p>島の守り手。クリアすると仲間になるよ。</p></div></div>' +
    '<div class="zukan-grid zukan-bosses">'+bossTiles+'</div></section>';
  main.focus({preventScroll:true});
}
function renderClear(stageId) {
  const island = ISLANDS.find(s=>s.id===Number(stageId));
  const reward = REWARDS[Number(stageId)-1];
  const team = stageNavians(stageId);
  const stars = progress.stars[String(stageId)] || 3;
  const starText = Array.from({length:3},(_,i)=>i<stars?"★":"☆").join(" ");
  const boss = getBoss(stageId);
  const bossHtml = boss ? '<div class="boss-card"><img src="'+boss.image+'" alt="'+esc(boss.name)+'"><div><strong>'+(state.clearFirst ? '島のボス '+esc(boss.name)+'が なかまになった！' : '島のボス '+esc(boss.name)+'も 大よろこび！')+'</strong><span>「'+esc(boss.line)+'」</span></div></div>' : "";
  const wayHtml = state.clearNewWay ? '<div class="way-stamp pop-in">ちがう作りかたを<br>見つけたね！</div>' : "";
  const evoHtml = state.clearEvolutions.map(ev=>'<div class="evo-card"><img src="'+navianImage(ev.n)+'" alt="'+esc(navianName(ev.n))+'"><div><strong>'+esc(ev.n.name)+'が '+esc(navianName(ev.n))+'に 進化した！</strong><span>'+(ev.to===2 ? 'いちばん強い姿になったよ！' : 'きずなが深まって、姿が変わったよ！')+'</span></div></div>').join("");
  return '<div class="game-board clear-screen pop-in"><div class="clear-stars">'+starText+'</div><div class="clear-mascots">'+team.map(n=>'<img src="'+navianImage(n)+'" alt="'+esc(navianName(n))+'">').join("")+'</div><h2>'+island.title+' クリア！</h2><p>分数のふしぎをひとつ見つけたね。<br>何度もためして、自分の手でたしかめられたよ！</p>'+bossHtml+evoHtml+wayHtml+'<div class="reward-card"><img src="'+reward.image+'" alt="'+reward.name+'"><div><strong>'+reward.name+'をゲット！</strong><span>たから図鑑に追加されたよ。</span></div></div><div class="game-toolbar" style="justify-content:center;margin-top:6px"><button class="soft-button" data-action="replay-stage" type="button">もう一度あそぶ</button><button class="primary-button" data-action="go-map" type="button">島のマップへ</button></div></div>';
}
function renderGame() {
  const id = state.stageId;
  const island = ISLANDS.find(s=>s.id===id);
  if (state.screen==="clear") {
    main.innerHTML = '<div class="game-topline"><button class="back-button" data-action="go-map" type="button">← 島のマップ</button><div class="game-progress">冒険の記録</div></div>'+(island?stageBgOpen(island):"")+renderClear(id)+(island?"</div>":"");
    return;
  }
  let panel = "";
  let tip = "";
  if (id===1) {
    panel = renderSplit();
    tip = SPLIT_MISSIONS[state.split.round].helper;
  } else if (id===2) {
    panel = renderBridge();
    tip = bridgeRound().tip;
  } else if (id===3) {
    panel = renderCompare();
    tip = "分母は、全体をいくつに分けたかを表しているよ。分ける数が少ないと、1つ分は大きくなることがあるよ。";
  } else if (id===4) {
    panel = renderMagic();
    tip = magicRound().tip;
  } else if (id===6) {
    panel = renderParty();
    tip = "全体をいくつに分けたかで、1つ分の分数が決まるよ。形がちがっても、分け方が同じなら1つ分は同じ分数だよ。";
  } else {
    panel = renderTreasure();
    tip = "同じ大きさの目盛りにそろえると、ちがう分母のかけらも比べやすくなるよ。まずは図で見てみよう。";
  }
  main.innerHTML = gameFrame(island,panel,tip);
  if (id===1) {
    wireCutBoard();
    // 切り終わったピースが、少し離れて色分けされる動きを見せる
    const pending = document.querySelector("#cutBoard.is-done-pending");
    if (pending) requestAnimationFrame(()=>requestAnimationFrame(()=>{ pending.classList.remove("is-done-pending"); pending.classList.add("is-done"); }));
  }
  if (id===2) wireBridgeDrop();
}
function render() {
  saveProgress();
  if (state.screen==="map") renderMap();
  else if (state.screen==="collection") renderCollection();
  else if (state.screen==="zukan") renderZukan();
  else renderGame();
}
function finishStage(id) {
  const reward = REWARDS[Number(id)-1];
  state.clearFirst = !progress.cleared.includes(Number(id));
  // パズル島：クリアしたパーツの組み合わせ（多重集合）を記録。前回までと違う組み合わせなら「べっかい発見」
  state.clearNewWay = false;
  if (Number(id)===2) {
    // 記録キーは「目標の分数:組み合わせ」。目標のちがう問題で同じ組み合わせでも混ざらないようにする
    const target = bridgeRound().target;
    const wayKey = target.n+"/"+target.d+":"+state.bridge.placed.slice().sort((a,b)=>(a.n*b.d-b.n*a.d)||(a.d-b.d)).map(p=>p.n+"/"+p.d).join("+");
    if (!state.clearFirst && !progress.ways.includes(wayKey)) state.clearNewWay = true;
    if (!progress.ways.includes(wayKey)) progress.ways.push(wayKey);
  }
  progress.cleared = Array.from(new Set(progress.cleared.concat(Number(id))));
  progress.rewards = Array.from(new Set(progress.rewards.concat(reward.id)));
  // いっしょにクリアした仲間との「きずな」を深める。段階が上がった子はお祝い表示用に控える。
  const evolutions = [];
  participantsFor(id).forEach(nid=>{
    const n = getNavian(nid);
    const before = evoStage(n);
    progress.bond[nid] = (progress.bond[nid] || 0) + 1;
    const after = evoStage(n);
    if (after > before) evolutions.push({n:n, to:after});
  });
  state.clearEvolutions = evolutions;
  markMet(participantsFor(id));
  const mistakes = id===1 ? state.split.mistakes : id===2 ? state.bridge.mistakes : id===3 ? state.compare.mistakes : id===4 ? state.magic.mistakes : id===6 ? state.party.mistakes : state.treasure.mistakes;
  // 星は「いちばんよかった記録」を残す。取り直しで星が下がることはない
  const earnedStars = mistakes===0 ? 3 : mistakes<=2 ? 2 : 1;
  progress.stars[String(id)] = Math.max(progress.stars[String(id)] || 0, earnedStars);
  state.screen = "clear";
  playTone("win");
  render();
}
function goMap() {
  state.screen = "map";
  state.stageId = null;
  render();
}
function wireCutBoard() {
  const board = document.querySelector("#cutBoard");
  if (!board) return;
  let start = null;
  board.addEventListener("pointerdown",event=>{
    const rect = board.getBoundingClientRect();
    start = {x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height};
    try { board.setPointerCapture(event.pointerId); } catch {}
  });
  board.addEventListener("pointerup",event=>{
    if (!start) return;
    const rect = board.getBoundingClientRect();
    const end = {x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height};
    const dx = Math.abs(end.x-start.x), dy = Math.abs(end.y-start.y);
    if (dx+dy < .22) { start=null; return; }
    const orientation = dy >= dx ? "vertical" : "horizontal";
    const mission = SPLIT_MISSIONS[state.split.round];
    if (splitComplete()) { start=null; return; }
    // 「端から端まで」を実際に求める：切る向きの軸で、両端のゾーン（25%以内）をつなぎ、
    // 移動量が軸の65%以上あるスワイプだけを切り目にする。届かないスワイプはミスに数えない。
    const span = orientation==="vertical" ? dy : dx;
    const startMain = orientation==="vertical" ? start.y : start.x;
    const endMain = orientation==="vertical" ? end.y : end.x;
    const reached = span >= .65 && Math.min(startMain,endMain) <= .25 && Math.max(startMain,endMain) >= .75;
    if (!reached) {
      state.split.hint = "端から端まで、スーッと切ってみよう！";
      start = null;
      renderGame();
      return;
    }
    state.split.hint = "";
    // ピースが並ぶ範囲（枠の内側）を0〜1として、切った位置を出す
    const rawPos = orientation==="vertical" ? (start.x+end.x)/2 : (start.y+end.y)/2;
    const axisSize = orientation==="vertical" ? rect.width : rect.height;
    const position = Math.max(0,Math.min(1,(rawPos*axisSize-14)/(axisSize-28)));
    const TOL = .09;
    const cuts = state.split.cuts;
    const dup = cuts.some(c=>c.orientation===orientation&&Math.abs(c.position-position)<=TOL);
    let accepted = null;
    if (!dup) {
      for (const g of splitConsistentGrids(cuts,mission.parts)) {
        const line = splitGridLines(g,orientation).find(l=>Math.abs(l-position)<=TOL&&!cuts.some(c=>c.orientation===orientation&&Math.abs(c.position-l)<.001));
        if (line!==undefined) { accepted = {orientation:orientation,position:line}; break; }
      }
    }
    if (accepted) {
      cuts.push(accepted);
      state.split.miss=null;
      playTone("tap");
    } else {
      state.split.mistakes++;
      state.split.miss={orientation:orientation,position:Math.max(.1,Math.min(.9,position)),reason:dup?"dup":"off"};
      playTone("bad");
    }
    start=null;
    renderGame();
  });
  board.addEventListener("pointercancel",()=>{start=null;});
}
function wireBridgeDrop() {
  const track = document.querySelector("#bridgeDrop");
  if (!track) return;
  track.addEventListener("dragover",e=>e.preventDefault());
  track.addEventListener("drop",e=>{
    e.preventDefault();
    if (dragPieceIndex!==null) addBridgePiece(dragPieceIndex);
    dragPieceIndex=null;
  });
  document.querySelectorAll("[data-drag-index]").forEach(el=>{
    el.addEventListener("dragstart",()=>{dragPieceIndex=Number(el.dataset.dragIndex);});
  });
}
function addBridgePiece(index) {
  if (state.bridge.crossing) return;
  if (state.bridge.used.includes(index)) return;
  const round = bridgeRound();
  const piece = round.pieces[index];
  const next = add(totalOf(state.bridge.placed),piece);
  if (compare(next,round.target)>0) {
    state.bridge.overflow=true;
    state.bridge.mistakes++;
    state.bridge.message="ながすぎるよ！橋からはみ出しちゃった。ひとつもどしてみよう。";
    playTone("bad");
  } else {
    state.bridge.overflow=false;
    state.bridge.message="";
    state.bridge.placed.push(piece);
    state.bridge.used.push(index);
    playTone("tap");
  }
  renderGame();
}
function currentAction(action,button) {
  if (state.bridge.crossing) return;
  const id = state.stageId;
  if (action==="go-map") { goMap(); return; }
  if (action==="show-tip") {
    const tip = document.querySelector("#tipBody");
    if (tip) tip.classList.toggle("is-visible");
    return;
  }
  if (action==="split-reset") { if (state.split.checking) return; state.split.cuts=[];state.split.miss=null;state.split.hint="";renderGame();return; }
  if (action==="split-share") {
    if (state.split.checking) return;
    state.split.checking = true;
    playTone("win");
    // いきなり進まず、ピースを重ねて「おなじ大きさ！」と確かめる一拍を入れる
    const board = document.querySelector("#cutBoard");
    if (board) {
      board.classList.add("is-checking");
      const wrap = document.querySelector(".cut-area-wrap");
      if (wrap && !wrap.querySelector(".share-banner")) {
        const banner = document.createElement("div");
        banner.className = "share-banner pop-in";
        banner.textContent = "重ねてみたら… おなじ大きさ！";
        wrap.appendChild(banner);
      }
      button.disabled = true;
    } else {
      renderGame();
    }
    const sid = id;
    setTimeout(()=>{
      state.split.checking = false;
      if (state.screen!=="game" || state.stageId!==sid) return;
      if (state.split.round<SPLIT_MISSIONS.length-1) {
        state.split.round++;state.split.cuts=[];state.split.miss=null;state.split.hint="";renderGame();
      } else finishStage(sid);
    }, 1400);
    return;
  }
  if (action==="bridge-add") { addBridgePiece(Number(button.dataset.index)); return; }
  if (action==="bridge-undo") {
    const index=state.bridge.used.pop();state.bridge.placed.pop();state.bridge.overflow=false;state.bridge.message="";renderGame();return;
  }
  if (action==="bridge-finish") {
    if (state.bridge.crossing) return;
    state.bridge.crossing = true;
    button.disabled = true;
    playTone("win");
    // 完成した橋の上を、チームのナビアンたちが左から右へ渡る一拍
    const track = document.querySelector("#bridgeDrop");
    if (track) {
      const wrap = document.createElement("div");
      wrap.className = "bridge-crossers";
      stageNavians(id).forEach((n,i)=>{
        const s = document.createElement("span");
        s.className = "bridge-crosser";
        s.style.animationDelay = (i*0.12)+"s";
        const img = document.createElement("img");
        img.src = navianImage(n);
        img.alt = "";
        s.appendChild(img);
        wrap.appendChild(s);
      });
      track.appendChild(wrap);
    }
    const sid = id;
    setTimeout(()=>{
      state.bridge.crossing = false;
      if (state.screen==="game" && state.stageId===sid) finishStage(sid);
    }, 1400);
    return;
  }
  if (action==="compare-pick") {
    if (state.compare.result) return;
    const q=COMPARE_ROUNDS[state.compare.round];
    const choice=button.dataset.choice;
    const actual=compare(q.a,q.b)===0?"same":compare(q.a,q.b)>0?"a":"b";
    const correct=choice===actual;
    state.compare.result={choice:choice,actual:actual,correct:correct};
    if (!correct) state.compare.mistakes++;
    if (correct) playTone("tap"); else playTone("bad");
    renderGame();return;
  }
  if (action==="compare-retry") { state.compare.result=null;renderGame();return; }
  if (action==="compare-next") {
    if (state.compare.round<COMPARE_ROUNDS.length-1) {state.compare.round++;state.compare.result=null;renderGame();}
    else finishStage(id);
    return;
  }
  if (action==="party-pick") {
    if (state.party.result) return;
    const q = partySet()[state.party.round];
    const choice = Number(button.dataset.choice);
    const answer = q.kind === "A" ? q.parts : q.foods.findIndex(f => f.parts === q.target);
    const correct = choice === answer;
    state.party.result = {choice:choice, correct:correct};
    if (!correct) state.party.mistakes++;
    if (correct) playTone("tap"); else playTone("bad");
    renderGame(); return;
  }
  if (action==="party-retry") { state.party.result = null; renderGame(); return; }
  if (action==="party-next") {
    if (state.party.round < partySet().length - 1) { state.party.round++; state.party.result = null; renderGame(); }
    else finishStage(id);
    return;
  }
  if (action==="magic-select") {
    const pid=button.dataset.id;
    state.magic.selected=state.magic.selected.includes(pid)?state.magic.selected.filter(x=>x!==pid):state.magic.selected.concat(pid);
    // 3こ以上えらんだら、くっつけ方と注ぎ方のちがいを短く案内する（選択は勝手に外さない）
    state.magic.message=state.magic.selected.length>=3?"くっつけたいときは、2つだけ えらんでね。たくさん注ぐときは、そのまま注げるよ。":"";
    state.magic.overflow=false;renderGame();return;
  }
  if (action==="magic-split") {
    if (state.magic.selected.length!==1) return;
    const p=state.magic.inventory.find(x=>x.id===state.magic.selected[0]);
    if (!p || p.n!==1) return;
    state.magic.inventory=state.magic.inventory.filter(x=>x.id!==p.id);
    state.magic.inventory.push(makePiece(1,p.d*2,"分けたかけら"),makePiece(1,p.d*2,"分けたかけら"));
    state.magic.selected=[];state.magic.message="ひとつを2つに分けたよ。量はそのまま！";state.magic.overflow=false;playTone("tap");renderGame();return;
  }
  if (action==="magic-combine") {
    if (state.magic.selected.length!==2) return;
    const chosen=state.magic.inventory.filter(p=>state.magic.selected.includes(p.id));
    const combined=add(chosen[0],chosen[1]);
    state.magic.inventory=state.magic.inventory.filter(p=>!chosen.some(c=>c.id===p.id));
    state.magic.inventory.push(makePiece(combined.n,combined.d,"合体したかけら"));
    state.magic.selected=[];state.magic.message="2つのかけらが、ひとつになったよ！";state.magic.overflow=false;playTone("tap");renderGame();return;
  }
  if (action==="magic-pour") {
    const chosen=state.magic.inventory.filter(p=>state.magic.selected.includes(p.id));
    if (!chosen.length) return;
    const target=magicRound().target;
    const newTotal=add(totalOf(state.magic.poured),totalOf(chosen));
    if (compare(newTotal,target)>0) {
      state.magic.overflow=true;state.magic.mistakes++;state.magic.message="あわがボコボコ！入れすぎちゃった。ひとつもどしてみよう。";playTone("bad");
    } else {
      state.magic.poured=state.magic.poured.concat(chosen.map(p=>({n:p.n,d:p.d,label:p.label})));
      state.magic.inventory=state.magic.inventory.filter(p=>!state.magic.selected.includes(p.id));
      state.magic.selected=[];state.magic.overflow=false;state.magic.message=equal(newTotal,target)?"ぴったり！目標の線とそろったよ。":"いい感じ！あと少しで目標の線だよ。";playTone("tap");
    }
    renderGame();return;
  }
  if (action==="magic-undo") {
    const p=state.magic.poured.pop();
    if (p) state.magic.inventory.push(makePiece(p.n,p.d,p.label));
    state.magic.overflow=false;state.magic.message="ひとつもどしたよ。";renderGame();return;
  }
  if (action==="magic-reset") {
    state.magic={inventory:magicStartInventory(),selected:[],poured:[],overflow:false,message:"",mistakes:0};
    renderGame();return;
  }
  if (action==="magic-finish") { finishStage(id);return; }
  if (action==="treasure-split") {
    const whole=state.treasure.inventory.find(p=>p.whole);
    if (!whole) return;
    const count=treasureSplitCount(TREASURE.levels[state.treasure.step]);
    const den=count;
    state.treasure.inventory=state.treasure.inventory.filter(p=>p.id!==whole.id);
    for (let i=0;i<count;i++) state.treasure.inventory.push(makePiece(1,den,"分けた水晶"));
    state.treasure.selected=[];
    state.treasure.feedback=count===2?"水晶が半分ずつ、2つになったよ。":"水晶が"+count+"つの同じ大きさになったよ。";
    playTone("tap");renderGame();return;
  }
  if (action==="treasure-compare") {
    const choice=button.dataset.choice;
    if (choice==="a") {
      state.treasure.comparePassed=true;
      state.treasure.feedback="正解！"+fractionHTML({n:1,d:2})+"のほうが大きいね。この石を鍵に使おう。";
      playTone("tap");
    } else {
      state.treasure.mistakes++;
      state.treasure.feedback="びんの中身を思いうかべてみよう。半分と、4つに分けた1つ分。";
      playTone("bad");
    }
    renderGame();return;
  }
  if (action==="treasure-select") {
    const pid=button.dataset.id;
    state.treasure.selected=state.treasure.selected.includes(pid)?state.treasure.selected.filter(x=>x!==pid):state.treasure.selected.concat(pid);
    state.treasure.feedback="選んだかけらを鍵穴にはめてみよう。";state.treasure.overflow=false;renderGame();return;
  }
  if (action==="treasure-place") {
    if (TREASURE.levels[state.treasure.step].compare && !state.treasure.comparePassed) return;
    const chosen=state.treasure.inventory.filter(p=>state.treasure.selected.includes(p.id));
    if (!chosen.length) return;
    const next=add(totalOf(state.treasure.placed),totalOf(chosen));
    const target=TREASURE.levels[state.treasure.step].target;
    if (compare(next,target)>0) {
      state.treasure.overflow=true;
      state.treasure.mistakes++;
      state.treasure.feedback="大きすぎて鍵穴からはみ出したよ。かけらを選びなおそう。";
      playTone("bad");
    } else {
      state.treasure.placed=state.treasure.placed.concat(chosen.map(p=>({n:p.n,d:p.d,label:p.label})));
      state.treasure.inventory=state.treasure.inventory.filter(p=>!state.treasure.selected.includes(p.id));
      state.treasure.selected=[];
      state.treasure.overflow=false;
      state.treasure.feedback=equal(next,target)?"ぴったり！封印がとけそうだよ。":"いい感じ！あと少し。";
      playTone("tap");
    }
    renderGame();return;
  }
  if (action==="treasure-undo") {
    const p=state.treasure.placed.pop();
    if (p) state.treasure.inventory.push(clonePiece(p));
    state.treasure.overflow=false;state.treasure.feedback="ひとつもどしたよ。";renderGame();return;
  }
  if (action==="treasure-open") {
    if (state.treasure.step<TREASURE.levels.length-1) {
      state.treasure.step++;
      state.treasure.inventory=newTreasureInventory(TREASURE.levels[state.treasure.step]);
      state.treasure.selected=[];state.treasure.placed=[];state.treasure.comparePassed=false;state.treasure.feedback="";state.treasure.overflow=false;
      playTone("win");renderGame();
    } else finishStage(id);
    return;
  }
  if (action==="replay-stage") {startStage(id);return;}
}
main.addEventListener("click",event=>{
  const stageButton=event.target.closest("[data-stage]");
  if (stageButton) {startStage(stageButton.dataset.stage);return;}
  const button=event.target.closest("[data-action]");
  if (button) currentAction(button.dataset.action,button);
});
document.querySelector("#mapButton").addEventListener("click",goMap);
document.querySelector("#collectionButton").addEventListener("click",()=>{state.screen="collection";render();});
document.querySelector("#zukanButton").addEventListener("click",()=>{state.screen="zukan";render();});
soundButton.addEventListener("click",()=>{
  progress.sound=!progress.sound;saveProgress();if(progress.sound)playTone("tap");
});
document.querySelector("#resetButton").addEventListener("click",()=>{
  if (!window.confirm("あそんだ記録と宝物をリセットする？")) return;
  localStorage.removeItem(STORAGE_KEY);
  progress.cleared=[];progress.rewards=[];progress.met=[];progress.bond={};progress.plays={};progress.ways=[];progress.stars={};progress.sound=true;
  saveProgress();goMap();
});
saveProgress();
render();
