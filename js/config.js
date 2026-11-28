const NAVI_BASE = "https://tt-sensei.github.io/navi-character-/assets/web/fantasy/monsters/";
const TREASURE_BASE = "https://tt-sensei.github.io/edu-assets/assets/web/collections/treasure/";
const MATH_BADGE = "https://tt-sensei.github.io/edu-assets/assets/web/badges/math/fraction-sense/badge.webp";

export const NAVIANS = [
  { id:"puru", name:"もりぷる", image:NAVI_BASE+"zako/forest-puru.webp", line:"まんなかを通せるかな？", kind:"森" },
  { id:"honey", name:"はちみつベア", image:NAVI_BASE+"zako/honeydrop-bear.webp", line:"ぴったりだと気持ちいいね！", kind:"森" },
  { id:"puddle", name:"ぽたぽた", image:NAVI_BASE+"zako/puddle-mudling.webp", line:"ゆっくりでだいじょうぶ！", kind:"水" },
  { id:"slime", name:"ぷるりん", image:NAVI_BASE+"zako/purun-little-magic-slime.webp", line:"くっつけるのが得意だよ！", kind:"魔法" },
  { id:"wisp", name:"月あかり", image:NAVI_BASE+"zako/moonlit-wisp.webp", line:"よーく見てみよう！", kind:"星" },
  { id:"pebble", name:"ころりん", image:NAVI_BASE+"zako/koro-golem-pebble-golem.webp", line:"ぼくが橋をなおすよ！", kind:"石" },
  { id:"panda", name:"ももぱん", image:NAVI_BASE+"zako/peach-puff-panda.webp", line:"どっちが大きいかな？", kind:"森" },
  { id:"drake", name:"にじドラ", image:NAVI_BASE+"zako/prism-tail-drake.webp", line:"分けても形は変わらないよ！", kind:"虹" },
  { id:"snail", name:"にじかたつむり", image:NAVI_BASE+"zako/rainbow-shell-snail.webp", line:"あわてず、ぴったり！", kind:"虹" },
  { id:"rabbit", name:"くもラビ", image:NAVI_BASE+"zako/cloud-rain-rabbit.webp", line:"何度でもやりなおせるよ！", kind:"空" },
  { id:"moss", name:"こけゴーレム", image:NAVI_BASE+"zako/moss-pebble-golem.webp", line:"小さくしても、ぜんぶで同じ！", kind:"石" },
  { id:"ram", name:"いしひつじ", image:NAVI_BASE+"zako/pebble-ram.webp", line:"あとどれくらいかな？", kind:"石" }
];

export const ISLANDS = [
  { id:1, title:"わけわけ島", subtitle:"おなじ大きさに分けよう", description:"スーッと切って、おすそわけ！", mechanic:"スワイプでカット", color:"coral", mascot:"puru", scene:"森のくだもの畑", goal:"等分の感覚" },
  { id:2, title:"パズル島", subtitle:"分数をつないで橋をかけよう", description:"パーツをならべて、ぴったんこ！", mechanic:"パーツを入れる", color:"blue", mascot:"pebble", scene:"こわれた虹の橋", goal:"分数の合成" },
  { id:3, title:"くらべる島", subtitle:"どっちが大きい？", description:"びんをならべて、見くらべよう！", mechanic:"タップでくらべる", color:"green", mascot:"panda", scene:"ふしぎなジュース屋さん", goal:"分数の大小・等価" },
  { id:4, title:"まほうの島", subtitle:"分けたり、くっつけたり", description:"魔法のかけらで、ぴったり調合！", mechanic:"分裂・合体・注ぐ", color:"purple", mascot:"slime", scene:"きらきら調合ラボ", goal:"等価な分数・通分の入口" },
  { id:5, title:"たからの島", subtitle:"自分で鍵をつくって宝箱を開けよう", description:"見きわめて、加工して、はめこもう！", mechanic:"分数クラフト", color:"gold", mascot:"drake", scene:"古代の宝物庫", goal:"分数の総まとめ" }
];

export const SPLIT_MISSIONS = [
  { parts:2, name:"はんぶんこ", prompt:"ふたりに、おなじ大きさで分けてあげよう。", helper:"まんなかをスーッと切ってみよう！", people:2 },
  { parts:4, name:"4つにわけよう", prompt:"今度は4人におすそわけ。ぜんぶ同じ大きさにできるかな？", helper:"一度切った向きと、ちがう向きにも切ってみよう！", people:4 }
];

export const BRIDGE_GAME = {
  target:{n:3,d:4},
  prompt:"ナビアンたちがわたれるように、橋を3/4までなおそう！",
  pieces:[{n:1,d:4},{n:1,d:4},{n:1,d:4},{n:1,d:2},{n:1,d:2}]
};

export const COMPARE_ROUNDS = [
  { a:{n:1,d:3}, b:{n:1,d:5}, answer:"a", prompt:"どちらのびんに、ジュースがたくさん入っている？", explain:"びんの大きさは同じ。3つに分けた1つ分は、5つに分けた1つ分より大きいんだね。" },
  { a:{n:1,d:2}, b:{n:2,d:4}, answer:"same", prompt:"この2つのびんは、どちらが多い？", explain:"半分と、4つに分けた2つ分。分け方はちがっても、入っている量は同じだね。" },
  { a:{n:2,d:3}, b:{n:3,d:5}, answer:"a", prompt:"こんどは、どちらが多いかな？", explain:"同じ大きさの全体にそろえて見ると、2/3のほうが少し大きいよ。" }
];

export const TREASURE = {
  levels:[
    { title:"はじめの宝箱", target:{n:3,d:4}, prompt:"鍵穴の形は3/4。水晶を4つに分けて、3つはめよう。", inventory:[{n:1,d:1,label:"大きな水晶",whole:true}] },
    { title:"石碑の宝箱", target:{n:5,d:6}, prompt:"まず、1/2と1/4の大きさをくらべよう。大きいほうと1/3で鍵をつくろう。", inventory:[{n:1,d:2,label:"半分の石"},{n:1,d:4,label:"小さな石"},{n:1,d:3,label:"三つ分の石"}], compare:true },
    { title:"古代のボス宝箱", target:{n:5,d:4}, prompt:"1より大きな鍵が必要だ！水晶を分けて、5/4をつくろう。", inventory:[{n:1,d:1,label:"大水晶",whole:true},{n:1,d:2,label:"半分の石"},{n:1,d:4,label:"小さな石"}], boss:true }
  ]
};

export const REWARDS = [
  { id:"gold", name:"金のコイン", image:TREASURE_BASE+"common/gold-coin/badge.webp" },
  { id:"key", name:"ふしぎな鍵", image:TREASURE_BASE+"common/silver-key/badge.webp" },
  { id:"chest", name:"宝箱", image:TREASURE_BASE+"rare/treasure-chest/badge.webp" },
  { id:"gem", name:"きらめく宝石", image:TREASURE_BASE+"common/gem-shard/badge.webp" },
  { id:"crown", name:"クリスタルの王冠", image:TREASURE_BASE+"super-rare/crystal-crown/badge.webp" }
];

export const FRACTION_BADGE = MATH_BADGE;
export const getNavian = (id) => NAVIANS.find(n => n.id === id) || NAVIANS[0];
export const getIsland = (id) => ISLANDS.find(s => s.id === Number(id));
