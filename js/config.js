const NAVI_BASE = "https://tt-sensei.github.io/navi-character-/assets/web/fantasy/monsters/";
const BOSS_BASE = "https://tt-sensei.github.io/navi-character-/assets/web/fantasy/monsters/boss/";
const BG_BASE = "https://tt-sensei.github.io/navi-character-/assets/web/fantasy/backgrounds/";
const TREASURE_BASE = "https://tt-sensei.github.io/edu-assets/assets/web/collections/treasure/";
const MATH_BADGE = "https://tt-sensei.github.io/edu-assets/assets/web/badges/math/fraction-sense/badge.webp";

export const NAVIANS = [
  { id:"puru", name:"森ぷる", image:NAVI_BASE+"zako/forest-puru.webp", line:"まんなかを通せるかな？", kind:"森" },
  { id:"honey", name:"ハニードロップベア", image:NAVI_BASE+"zako/honeydrop-bear.webp", line:"ぴったりだと気持ちいいね！", kind:"森" },
  { id:"puddle", name:"みずたまりマドリン", image:NAVI_BASE+"zako/puddle-mudling.webp", line:"ゆっくりでだいじょうぶ！", kind:"水" },
  { id:"slime", name:"ぷるんスライム", image:NAVI_BASE+"zako/purun-little-magic-slime.webp", line:"くっつけるのが得意だよ！", kind:"魔法" },
  { id:"wisp", name:"月あかりウィスプ", image:NAVI_BASE+"zako/moonlit-wisp.webp", line:"よーく見てみよう！", kind:"星" },
  { id:"pebble", name:"ころゴーレム", image:NAVI_BASE+"zako/koro-golem-pebble-golem.webp", line:"ぼくが橋をなおすよ！", kind:"石" },
  { id:"panda", name:"ピーチパフパンダ", image:NAVI_BASE+"zako/peach-puff-panda.webp", line:"どっちが大きいかな？", kind:"森" },
  { id:"drake", name:"プリズムテイルドレイク", image:NAVI_BASE+"zako/prism-tail-drake.webp", line:"分けても形は変わらないよ！", kind:"虹" },
  { id:"snail", name:"レインボーシェル・スネイル", image:NAVI_BASE+"zako/rainbow-shell-snail.webp", line:"あわてず、ぴったり！", kind:"虹" },
  { id:"rabbit", name:"くもあめウサギ", image:NAVI_BASE+"zako/cloud-rain-rabbit.webp", line:"何度でもやりなおせるよ！", kind:"空" },
  { id:"moss", name:"モスこいしゴーレム", image:NAVI_BASE+"zako/moss-pebble-golem.webp", line:"小さくしても、ぜんぶで同じ！", kind:"石" },
  { id:"ram", name:"こいしラム", image:NAVI_BASE+"zako/pebble-ram.webp", line:"あとどれくらいかな？", kind:"石" }
,
  { id:"happa", name:"はっぱリス", image:NAVI_BASE+"zako/happa-squirrel-leafy.webp", line:"はっぱを半分に折ってみよう！", kind:"森" },
  { id:"hinoko", name:"ひのこイモリ", image:NAVI_BASE+"zako/hinoko-ember-newt.webp", line:"あつあつ！でも分けるのは、ゆっくりね。", kind:"火" },
  { id:"kinoko", name:"りんごキノコ", image:NAVI_BASE+"zako/kinoko-apple-mushroom.webp", line:"同じ大きさがそろうと、うれしいね。", kind:"森" },
  { id:"komorin", name:"こもりんナイトバット", image:NAVI_BASE+"zako/komorin-little-night-bat.webp", line:"夜でも、ぴったりが見つかるよ！", kind:"星" },
  { id:"mofu", name:"もふウルフ", image:NAVI_BASE+"zako/mofu-wolf-frost-pup.webp", line:"もふもふ、半分ずつ分けよう！", kind:"雪" },
  { id:"yukimaru", name:"ゆきまるスノーパフ", image:NAVI_BASE+"zako/yukimaru-snow-puff.webp", line:"まるく分けると、みんな笑顔！", kind:"雪" },
  { id:"acorn", name:"どんぐりリーフ", image:NAVI_BASE+"zako/acorn-leafy.webp", line:"どんぐりも、きちんと並べてみよう。", kind:"森" },
  { id:"sakura", name:"さくらスノーパフ", image:NAVI_BASE+"zako/sakura-snow-puff.webp", line:"花びらみたいに、そっと分けよう。", kind:"花" },
  { id:"snowmush", name:"スノーキノコ", image:NAVI_BASE+"zako/snow-mushroom.webp", line:"雪の中でも、大きさをくらべられるよ。", kind:"雪" },
  { id:"starbat", name:"スターバット", image:NAVI_BASE+"zako/star-bat.webp", line:"星のかけらを集めるのが大好き！", kind:"星" },
  { id:"berry", name:"ベリーリーフ", image:NAVI_BASE+"zako/berry-leafy.webp", line:"ベリーは同じ数ずつ分けようね。", kind:"森" },
  { id:"rainybat", name:"雨ふりバット", image:NAVI_BASE+"zako/rainy-bat.webp", line:"雨の日も、ぴったり探しは楽しいよ。", kind:"水" },
  { id:"sunset", name:"サンセットぷる", image:NAVI_BASE+"zako/sunset-puru.webp", line:"夕やけ色に分けると、きれいだね！", kind:"空" },
  { id:"mizutama", name:"みずたまカッパ", image:NAVI_BASE+"zako/mizutama-kappa.webp", line:"水たまりで、量をはかってみよう。", kind:"水" },
  { id:"clover", name:"クローバーマンドラゴラ", image:NAVI_BASE+"zako/clover-mandragora.webp", line:"四つ葉みたいに、4つに分けてみよう！", kind:"森" },
  { id:"coral", name:"コーラルバブルクラブ", image:NAVI_BASE+"zako/coral-bubble-crab.webp", line:"あわあわ、はさみでちょきんと切るよ。", kind:"海" },
  { id:"lantern", name:"ランタンホタル", image:NAVI_BASE+"zako/lantern-firefly.webp", line:"暗いところでも、真ん中が見えるよ！", kind:"光" },
  { id:"honeycomb", name:"ハニカムビー", image:NAVI_BASE+"zako/honeycomb-bee.webp", line:"六角形の部屋は、みんな同じ大きさ！", kind:"森" },
  { id:"bubblefin", name:"バブルフィンカエル", image:NAVI_BASE+"zako/bubblefin-frog.webp", line:"ぴょん！と跳んで、半分を見つけよう。", kind:"水" },
  { id:"sprout", name:"スプラウトシェルカメ", image:NAVI_BASE+"zako/sprout-shell-turtle.webp", line:"ゆっくり並べると、間違えないよ。", kind:"森" },
  { id:"ribbon", name:"リボンテイルねずみ", image:NAVI_BASE+"zako/ribbon-tailed-mouse.webp", line:"リボンを同じ長さに切ってみよう！", kind:"花" },
  { id:"hoshizora", name:"ほしぞらペンギン", image:NAVI_BASE+"zako/hoshizora-penguin.webp", line:"星空の下で、大きさくらべ！", kind:"星" },
  { id:"sango", name:"サンゴタコ", image:NAVI_BASE+"zako/sango-octopus.webp", line:"足がたくさん！分けるのお手伝いをするよ。", kind:"海" },
  { id:"kurage", name:"ゆめクラゲ", image:NAVI_BASE+"zako/yume-kurage.webp", line:"ふわふわ、同じ量に注いでみよう。", kind:"海" },
  { id:"kumowhale", name:"くもクジラ", image:NAVI_BASE+"zako/kumo-whale.webp", line:"大きな体でも、半分は半分だよ。", kind:"空" },
  { id:"matcha", name:"まっちゃタヌキ", image:NAVI_BASE+"zako/matcha-tanuki.webp", line:"お茶を同じ量ずつ、ついであげよう。", kind:"森" },
  { id:"haru", name:"はるツバメ", image:NAVI_BASE+"zako/haru-swallow.webp", line:"春の風に乗って、かけらを運ぶよ！", kind:"空" },
  { id:"nanahoshi", name:"ほしぼしテントウ", image:NAVI_BASE+"zako/nanahoshi-ladybug.webp", line:"星の数だけ、そろえて数えてみよう。", kind:"森" },
  { id:"marshmallow", name:"マシュマロアルパカ", image:NAVI_BASE+"zako/marshmallow-alpaca.webp", line:"ふわふわを半分こすると、もっとふわふわ！", kind:"雲" },
  { id:"nami", name:"なみウミネコ", image:NAVI_BASE+"zako/nami-seagull.webp", line:"波に乗って、ぴったりを探そう！", kind:"海" },
  { id:"tanpopo", name:"たんぽぽワタゲ", image:NAVI_BASE+"zako/tanpopo-fluff-fairy.webp", line:"わたげを同じ数ずつ、とばそうね。", kind:"花" },
  { id:"hikari", name:"ひかりチョウ", image:NAVI_BASE+"zako/hikari-butterfly.webp", line:"光る羽で、真ん中を照らすよ！", kind:"光" },
  { id:"koala", name:"ゆめコアラ", image:NAVI_BASE+"zako/yume-koala.webp", line:"夢の中でも、分け方は同じだよ。", kind:"森" },
  { id:"kamonohashi", name:"ミズノハシ", image:NAVI_BASE+"zako/kamonohashi-platypus.webp", line:"水の中で、量をくらべる名人だよ。", kind:"水" },
  { id:"tane", name:"たねハムスター", image:NAVI_BASE+"zako/tane-hamster.webp", line:"たねを同じ数ずつ、ほっぺに入れるよ！", kind:"森" },
  { id:"onsen", name:"おんせんカピバラ", image:NAVI_BASE+"zako/onsen-capybara.webp", line:"温泉みたいに、なみなみ同じ量！", kind:"水" }
];

export const ISLANDS = [
  { id:1, title:"わけわけ島", subtitle:"おなじ大きさに分けよう", description:"スーッと切って、おすそわけ！", mechanic:"スワイプでカット", color:"coral", mascot:"puru", scene:"森のくだもの畑", goal:"等分の感覚", bg:BG_BASE+"forest.webp" },
  { id:2, title:"パズル島", subtitle:"分数をつないで橋をかけよう", description:"パーツをならべて、ぴったんこ！", mechanic:"パーツを入れる", color:"blue", mascot:"pebble", scene:"こわれた虹の橋", goal:"分数の合成", bg:BG_BASE+"sky-island.webp" },
  { id:3, title:"くらべる島", subtitle:"どっちが大きい？", description:"びんをならべて、見くらべよう！", mechanic:"タップでくらべる", color:"green", mascot:"panda", scene:"ふしぎなジュース屋さん", goal:"分数の大小・等価", bg:BG_BASE+"town.webp" },
  { id:4, title:"まほうの島", subtitle:"分けたり、くっつけたり", description:"魔法のかけらで、ぴったり調合！", mechanic:"分裂・合体・注ぐ", color:"purple", mascot:"slime", scene:"きらきら調合ラボ", goal:"等価な分数・通分の入口", bg:BG_BASE+"cave.webp" },
  { id:5, title:"たからの島", subtitle:"自分で鍵をつくって宝箱を開けよう", description:"見きわめて、加工して、はめこもう！", mechanic:"分数クラフト", color:"gold", mascot:"drake", scene:"古代の宝物庫", goal:"分数の総まとめ", bg:BG_BASE+"ruins.webp" },
  { id:6, title:"パーティー島", subtitle:"1つ分は 何分の1？", description:"ごちそうを分けて、1つ分を当てよう！", mechanic:"タップでえらぶ", color:"pink", mascot:"marshmallow", scene:"草原のパーティー会場", goal:"単位分数の意味", bg:BG_BASE+"grassland.webp" }
];

// 島の守り手（ボス）。バトル相手ではなく、島をクリアすると仲間になる存在。
export const BOSSES = [
  { island:1, name:"こだいトレント", image:BOSS_BASE+"ancient-treant.webp", line:"森の実りを、みんなで分け合うのが好きじゃ。" },
  { island:2, name:"プリズムクリスタルゴーレム", image:BOSS_BASE+"prism-crystal-golem.webp", line:"虹の橋を直してくれて、ありがとう！" },
  { island:3, name:"ベリーイノシシキング", image:BOSS_BASE+"berry-boar-king.webp", line:"ベリーの量くらべは、わしに任せろ！" },
  { island:4, name:"夢見ネコメイジ", image:BOSS_BASE+"dream-cat-mage.webp", line:"魔法の調合、とっても上手だったにゃ。" },
  { island:5, name:"おうごんカブト皇帝", image:BOSS_BASE+"golden-kabuto-emperor.webp", line:"宝物庫の鍵を作るとは、見事じゃ！" },
  { island:6, name:"ぜんまいクジャク", image:BOSS_BASE+"clockwork-peacock.webp", line:"パーティー大好き！みんなが集まると、羽がもっときらめくんだ！" }
];

export const SPLIT_MISSIONS = [
  { parts:2, name:"はんぶんこ", prompt:"ふたりに、おなじ大きさで分けてあげよう。", helper:"まんなかをスーッと切ってみよう！", people:2 },
  { parts:3, name:"3つにわけよう", prompt:"こんどは3人におすそわけ。ぜんぶ同じ大きさにできるかな？", helper:"同じ向きに、スーッと2回切ってみよう！", people:3 },
  { parts:4, name:"4つにわけよう", prompt:"今度は4人におすそわけ。ぜんぶ同じ大きさにできるかな？", helper:"一度切った向きと、ちがう向きにも切ってみよう！", people:4 },
  { parts:6, name:"6つにわけよう", prompt:"こんどは6人におすそわけ。ぜんぶ同じ大きさにできるかな？", helper:"3つに分けてから、まんなかでもう1回切る手もあるよ！", people:6 },
  { parts:8, name:"8つにわけよう", prompt:"さいごは8人におすそわけ。ぜんぶ同じ大きさにできるかな？", helper:"4つに分けてから、まんなかでもう1回切ってみよう！", people:8 }
];

// パズル島のおかわり問題。遊んだ回数（plays）に応じて 1→2→3→4→5→6→1… と決まった順に切り替わる（運なし）。
// 各回のパーツは、目標を2通り以上の作りかたで組める構成にすること。
export const BRIDGE_ROUNDS = [
  {
    target:{n:3,d:4},
    prompt:"ナビアンたちがわたれるように、橋を3/4までなおそう！",
    pieces:[{n:1,d:4},{n:1,d:4},{n:1,d:4},{n:1,d:2},{n:1,d:2}],
    tip:"1/4を3つならべてもいいし、1/2と1/4をくっつけても3/4になるよ。橋の長さを見ながら考えよう。"
  },
  {
    target:{n:2,d:3},
    prompt:"ナビアンたちがわたれるように、橋を2/3までなおそう！",
    pieces:[{n:1,d:3},{n:1,d:3},{n:1,d:6},{n:1,d:6},{n:1,d:2}],
    tip:"1/3を2つでも、1/2と1/6でも2/3になるよ。いろいろな作りかたを探してみよう。"
  },
  {
    target:{n:5,d:6},
    prompt:"ナビアンたちがわたれるように、橋を5/6までなおそう！",
    pieces:[{n:1,d:2},{n:1,d:3},{n:1,d:3},{n:1,d:6},{n:1,d:6}],
    tip:"1/2と1/3で5/6。1/3と1/3と1/6でも5/6になるよ。橋の長さを見ながら考えよう。"
  },
  {
    target:{n:1,d:2},
    prompt:"ナビアンたちがわたれるように、橋を1/2までなおそう！",
    pieces:[{n:1,d:4},{n:1,d:4},{n:1,d:2},{n:1,d:8},{n:1,d:8}],
    tip:"1/2をそのまま置いてもいいし、1/4を2つでも、1/4と1/8と1/8でも1/2になるよ。"
  },
  {
    target:{n:5,d:8},
    prompt:"ナビアンたちがわたれるように、橋を5/8までなおそう！",
    pieces:[{n:1,d:2},{n:1,d:4},{n:1,d:4},{n:1,d:8},{n:1,d:8}],
    tip:"1/2と1/8で5/8。1/4と1/4と1/8でも5/8になるよ。橋の長さを見ながら考えよう。"
  },
  {
    target:{n:7,d:8},
    prompt:"ナビアンたちがわたれるように、橋を7/8までなおそう！",
    pieces:[{n:1,d:2},{n:1,d:4},{n:1,d:4},{n:1,d:8},{n:1,d:8},{n:1,d:8}],
    tip:"1/2と1/4と1/8で7/8。1/4と1/4と、1/8を3つでも7/8になるよ。いろいろ探してみよう。"
  }
];
export const BRIDGE_GAME = BRIDGE_ROUNDS[0];

// まほうの島のおかわり問題。橋と同じく plays で決まった順に切り替わる。
// 初期かけらは、分ける・くっつける操作でその目標に届く構成にすること。
export const MAGIC_ROUNDS = [
  {
    target:{n:3,d:4},
    pieces:[{n:1,d:2,label:"半分"},{n:1,d:4,label:"四分の一"},{n:1,d:4,label:"四分の一"}],
    tip:"1/2を2つに分けると、1/4が2つできるよ。分けても、もとの量は変わらないんだ。"
  },
  {
    target:{n:2,d:3},
    pieces:[{n:1,d:3,label:"三分の一"},{n:1,d:3,label:"三分の一"},{n:1,d:2,label:"半分"}],
    tip:"1/3を2つ合わせると2/3になるよ。かけらをタップで選んで、注いでみよう。"
  },
  {
    target:{n:5,d:6},
    pieces:[{n:1,d:2,label:"半分"},{n:1,d:3,label:"三分の一"},{n:1,d:6,label:"六分の一"}],
    tip:"1/2と1/3を合わせると5/6になるよ。大きさのちがうかけらを組み合わせよう。"
  },
  {
    target:{n:1,d:2},
    pieces:[{n:1,d:4,label:"四分の一"},{n:1,d:4,label:"四分の一"},{n:1,d:2,label:"半分"}],
    tip:"半分をそのまま注いでもいいし、四分の一を2つ合わせても半分になるよ。"
  },
  {
    target:{n:3,d:8},
    pieces:[{n:1,d:4,label:"四分の一"},{n:1,d:8,label:"八分の一"},{n:1,d:2,label:"半分"}],
    tip:"四分の一と八分の一で3/8になるよ。半分を2つに分けると、四分の一が作れるよ。"
  },
  {
    target:{n:7,d:8},
    pieces:[{n:1,d:2,label:"半分"},{n:1,d:4,label:"四分の一"},{n:1,d:8,label:"八分の一"}],
    tip:"半分と四分の一と八分の一、ぜんぶ合わせると7/8になるよ。大きいかけらから注いでみよう。"
  }
];

export const COMPARE_ROUNDS = [
  { a:{n:1,d:3}, b:{n:1,d:5}, answer:"a", prompt:"どちらのびんに、ジュースがたくさん入っている？", explain:"びんの大きさは同じ。3つに分けた1つ分は、5つに分けた1つ分より大きいんだね。" },
  { a:{n:1,d:2}, b:{n:2,d:4}, answer:"same", prompt:"この2つのびんは、どちらが多い？", explain:"半分と、4つに分けた2つ分。分け方はちがっても、入っている量は同じだね。" },
  { a:{n:2,d:3}, b:{n:3,d:5}, answer:"a", prompt:"こんどは、どちらが多いかな？", explain:"同じ大きさの全体にそろえて見ると、2/3のほうが少し大きいよ。" },
  { a:{n:1,d:4}, b:{n:1,d:3}, answer:"b", prompt:"この2つのびんは、どちらが多いかな？", explain:"4つに分けた1つ分より、3つに分けた1つ分のほうが大きいんだね。分ける数が少ないと、1つ分は大きくなるよ。" },
  { a:{n:3,d:4}, b:{n:6,d:8}, answer:"same", prompt:"分け方がちがう2つのびん。量はどうかな？", explain:"4つに分けた3つ分と、8つに分けた6つ分。分け方はちがっても、入っている量は同じだね。" },
  { a:{n:5,d:6}, b:{n:3,d:4}, answer:"a", prompt:"さいごのくらべっこ！どちらが多い？", explain:"同じ大きさの全体にそろえて見ると、5/6のほうが大きいよ。あと少しで全体いっぱいだね。" }
];

// パーティー島の問題セット。遊んだ回数（plays）に応じて 1→2→3→1… と決まった順に切り替わる（運なし）。
// kind:"A" は「色つきの1つ分は何分の1か」を choices（分母の候補）から選ぶ問題。
// kind:"B" は「1/target はどっちか」を foods（分け方のちがう2つの食べ物）から選ぶ問題。正解は parts===target の1つだけにすること。
// piece は色を付ける1つ分の位置（ピザ・パンは左上から数えた番号、のみものは下から数えた番号）。
export const PARTY_SETS = [
  [
    { kind:"A", food:"pizza", parts:4, piece:1, choices:[3,4,6], explain:"ピザを4つに分けた1つ分は、1/4だね。" },
    { kind:"A", food:"drink", parts:2, piece:0, choices:[2,3,4], explain:"のみものを2つに分けた1つ分は、1/2。はんぶんだね。" },
    { kind:"B", target:3, foods:[{food:"pizza",parts:4,piece:0},{food:"bread",parts:3,piece:2}], explain:"パンは3つに分けているから、1つ分は1/3。ピザは4つに分けているから1/4だね。" },
    { kind:"A", food:"bread", parts:6, piece:3, choices:[4,6,8], explain:"パンを6つに分けた1つ分は、1/6だね。" },
    { kind:"B", target:2, foods:[{food:"drink",parts:2,piece:1},{food:"bread",parts:4,piece:0}], explain:"のみものは2つに分けているから、1つ分は1/2。パンは4つに分けているから1/4だね。" }
  ],
  [
    { kind:"A", food:"bread", parts:3, piece:2, choices:[2,3,4], explain:"パンを3つに分けた1つ分は、1/3だね。" },
    { kind:"A", food:"pizza", parts:8, piece:5, choices:[4,6,8], explain:"ピザを8つに分けた1つ分は、1/8。細かく分けると、1つ分は小さくなるね。" },
    { kind:"B", target:4, foods:[{food:"drink",parts:6,piece:2},{food:"pizza",parts:4,piece:3}], explain:"ピザは4つに分けているから、1つ分は1/4。のみものは6つに分けているから1/6だね。" },
    { kind:"A", food:"drink", parts:6, piece:2, choices:[3,6,8], explain:"のみものを6つに分けた1つ分は、1/6だね。" },
    { kind:"B", target:8, foods:[{food:"bread",parts:8,piece:6},{food:"pizza",parts:6,piece:1}], explain:"パンは8つに分けているから、1つ分は1/8。ピザは6つに分けているから1/6だね。" }
  ],
  [
    { kind:"A", food:"pizza", parts:2, piece:1, choices:[2,3,4], explain:"ピザを2つに分けた1つ分は、1/2。はんぶんこだね。" },
    { kind:"A", food:"bread", parts:8, piece:6, choices:[4,6,8], explain:"パンを8つに分けた1つ分は、1/8だね。" },
    { kind:"B", target:6, foods:[{food:"pizza",parts:6,piece:4},{food:"drink",parts:3,piece:0}], explain:"ピザは6つに分けているから、1つ分は1/6。のみものは3つに分けているから1/3だね。" },
    { kind:"A", food:"drink", parts:4, piece:1, choices:[3,4,6], explain:"のみものを4つに分けた1つ分は、1/4だね。" },
    { kind:"B", target:3, foods:[{food:"drink",parts:3,piece:2},{food:"bread",parts:2,piece:0}], explain:"のみものは3つに分けているから、1つ分は1/3。パンは2つに分けているから1/2だね。" }
  ]
];

export const TREASURE = {
  levels:[
    { title:"はじめの宝箱", target:{n:3,d:4}, prompt:"鍵穴の形は3/4。水晶を4つに分けて、3つはめよう。", inventory:[{n:1,d:1,label:"大きな水晶",whole:true}] },
    { title:"水辺の宝箱", target:{n:2,d:3}, prompt:"鍵穴の形は2/3。水晶を3つに分けて、2つはめよう。", inventory:[{n:1,d:1,label:"大きな水晶",whole:true}], splitInto:3 },
    { title:"石碑の宝箱", target:{n:5,d:6}, prompt:"まず、1/2と1/4の大きさをくらべよう。大きいほうと1/3で鍵をつくろう。", inventory:[{n:1,d:2,label:"半分の石"},{n:1,d:4,label:"小さな石"},{n:1,d:3,label:"三つ分の石"}], compare:true },
    { title:"星空の宝箱", target:{n:7,d:8}, prompt:"1/2と1/4と1/8を組み合わせて、7/8の鍵をつくろう。", inventory:[{n:1,d:2,label:"半分の石"},{n:1,d:4,label:"小さな石"},{n:1,d:8,label:"細い石"},{n:1,d:8,label:"細い石"}] },
    { title:"古代のボス宝箱", target:{n:5,d:4}, prompt:"1より大きな鍵が必要だ！水晶を分けて、5/4をつくろう。", inventory:[{n:1,d:1,label:"大水晶",whole:true},{n:1,d:2,label:"半分の石"},{n:1,d:4,label:"小さな石"}], boss:true }
  ]
};

export const REWARDS = [
  { id:"gold", name:"金のコイン", image:TREASURE_BASE+"common/gold-coin/badge.webp" },
  { id:"key", name:"ふしぎな鍵", image:TREASURE_BASE+"common/silver-key/badge.webp" },
  { id:"chest", name:"宝箱", image:TREASURE_BASE+"rare/treasure-chest/badge.webp" },
  { id:"gem", name:"きらめく宝石", image:TREASURE_BASE+"common/gem-shard/badge.webp" },
  { id:"crown", name:"クリスタルの王冠", image:TREASURE_BASE+"super-rare/crystal-crown/badge.webp" },
  { id:"goblet", name:"金のゴブレット", image:TREASURE_BASE+"common/royal-goblet/badge.webp" }
];

export const FRACTION_BADGE = MATH_BADGE;
export const getNavian = (id) => NAVIANS.find(n => n.id === id) || NAVIANS[0];
export const getIsland = (id) => ISLANDS.find(s => s.id === Number(id));
export const getBoss = (islandId) => BOSSES.find(b => b.island === Number(islandId));
