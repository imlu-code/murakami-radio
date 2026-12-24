'use strict';

/* ============================================================
   村上RADIO · 全 95 回数据
   来源:TOKYO FM 官方放送档案 https://www.tfm.co.jp/murakamiradio/report
   [回数, 播出日期, 标题, 详情页路径, 备注]
   ============================================================ */

const BASE = 'https://www.tfm.co.jp/murakamiradio/';
const BILI_COLLECTION = 'https://space.bilibili.com/13290233/lists/50871?type=season';

/* 优先收录 B 站免费整期：404Music 合集 + radiNekooo / TickTackMeow / 玛吉阿米等旧投稿。 */
const BILI_EPISODES = {
  1: 'BV1sU4y1h71m',
  2: 'BV1tq4y1L7Rw',
  3: 'BV1rb4y1i7xy',
  4: 'BV1J341187f7',
  5: 'BV1sb411379d',
  6: 'BV1fu411o7t2',
  7: 'BV1HG4y1A74M',
  8: 'BV1nDY66TECs',
  9: 'BV1PL411F7xR',
  10: 'BV1kL41157Ru',
  11: 'BV1WU4y1f74x',
  12: 'BV1R44y1j7Fs',
  13: 'BV1wS4y1k7St',
  14: 'BV1yT4y1U7hh',
  15: 'BV1Z54y1B7Ww',
  16: 'BV1sa411J7WB',
  17: 'BV1ju41167YU',
  18: 'BV1bV411y7Br',
  19: 'BV1iY411V7ec',
  20: 'BV1By4y1e7UA',
  21: 'BV1Ra411C775',
  22: ['BV1Bi4y1P7gA', 'BV1DZ4y1w7jG'],
  23: 'BV1n94y1Z7yy',
  24: 'BV1Ro4y117UA',
  25: 'BV1if4y1t7cd',
  26: 'BV15q4y1p75T',
  27: 'BV1Bv411P7Mg',
  28: 'BV19h411p75z',
  29: 'BV1gg411K7G8',
  30: 'BV1R34y1971Y',
  31: 'BV1n3411v7VV',
  32: ['BV1Wb4y1H784', 'BV1z44y1j7Yd'],
  33: 'BV1g5411f7z9',
  34: 'BV1eL411T739',
  35: 'BV163411s7FD',
  36: 'BV1WT4y1e7Rt',
  37: 'BV1G3411M7Wy',
  38: 'BV1dS4y1q7Fo',
  39: 'BV1qr4y1g7NA',
  40: 'BV1tW4y117EK',
  41: 'BV19G411V7JH',
  42: 'BV1j14y1a7aW',
  43: 'BV1M14y1L7aU',
  44: 'BV11K41197Gw',
  45: 'BV1Me411w7iy',
  46: 'BV1yY4y1R78n',
  47: 'BV13T411q7VU',
  48: 'BV1Ks4y1J74u',
  49: 'BV1ML411a7px',
  50: 'BV1xo4y1376S',
  51: 'BV1E14y127CH',
  52: 'BV1vc411F7Va',
  53: 'BV1ip4y1E76P',
  54: 'BV1R8411v7a4',
  55: 'BV1Du4y1E7YB',
  56: 'BV1qc411z7dF',
  57: 'BV1A64y1n7jV',
  58: 'BV1q44y1F7sP',
  59: 'BV18r421s7Tj',
  60: 'BV1zx4y1v7Pq',
  61: 'BV1Qs421N7ra',
  63: 'BV1pT421q7uu',
  64: 'BV1DE421N7Xr',
  65: 'BV1q2421Z75w',
  66: 'BV1NjspeZEJi',
  67: 'BV1L3xxeQEks',
  68: 'BV1YU1VY2Evt',
  69: 'BV1AWzbYtEA7',
  70: 'BV1DE68YCEVL',
  71: 'BV1CPFWetEAh',
  72: 'BV15JRwYgEYo',
  73: ['BV1db5QzsEMe', 'BV1SjL3zNEE7'],
  74: 'BV1kBVAzcEhz',
  75: ['BV1M6JqzJEKm', 'BV1ytJBzjE6G'],
  76: 'BV1TTjezeEf4',
  77: 'BV1Eugrz9EN7',
  78: 'BV1DktBzLEjm',
  79: 'BV1p7aJzsEt8',
  80: 'BV1L9xfzrES2',
  81: 'BV1wxsyzrE7f',
  82: 'BV1b3SvBiEaM',
  83: 'BV12WiFBYECF',
  84: 'BV14CFLzuEyi',
  85: 'BV1jbf1BTEip',
  86: 'BV1XwDEBhEMF',
  87: 'BV1s6RvB5Eo6',
  88: 'BV1gyJE69E2q',
  89: 'BV17aTg62EXA',
  90: 'BV1rQ376DEXh',
  91: 'BV1mHtH61Ehp',
  92: 'BV19ja86REJY',
  93: 'BV1dcH56sE6Z',
  94: 'BV1aJ4J6LEUt',
  95: 'BV1JL11zfE9c',
};

/* 仅第 62 回（小澤征爾特别篇）暂未找到免费完整版，保留 B 站充电试看入口。 */
const BILI_PAID_EPISODES = {
  62: 'BV1Jt421F7eo',
};
const biliVideo = bvid => `https://www.bilibili.com/video/${bvid}/`;
const asVideos = item => !item ? [] : (Array.isArray(item) ? item : [item]);
const episodeVideos = e => asVideos(BILI_EPISODES[e.no]);
const paidEpisodeVideos = e => asVideos(BILI_PAID_EPISODES[e.no]);
const biliEmbed = (bvid, reloadKey = 0, autoplay = 0) =>
  `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1&danmaku=0&autoplay=${autoplay ? 1 : 0}&muted=0&v=${reloadKey}`;
const RAW = [
  [95,'2026.11.29','ホワイト・アルバム、ほぼ半分カバー','report/105554'],
  [94,'2026.11.3','翻訳夜話スペシャル ～音楽で仮定法を学ぶ～','report/103238','ゲスト:柴田元幸'],
  [93,'2026.10.25','マイ・フェイバリット・ソングズ＆リスナーメッセージに答えます6','report/102388'],
  [92,'2026.9.27','くたばれ、アカデミー賞','report/99655'],
  [91,'2026.8.30','ひと味違う楽器でほっこりとジャズを','report/97123'],
  [90,'2026.7.26','村上の世間話8','report/93921'],
  [89,'2026.6.28','アナログ・レコードで、ジャズのちょっとこのあたりを… vol.2','report/90887'],
  [88,'2026.5.31','霧の中のジョニー','report/85533'],
  [87,'2026.4.26','掘り出し物ヴォーカル・ナイト','report/53922'],
  [86,'2026.3.29','ジャズで聴くクラシック音楽','report/51942'],
  [85,'2026.2.22','（博士も愛した）素数で聴く音楽','report/50176'],
  [84,'2026.1.25','ラジオネームがお年玉','report/48628'],
  [83,'2025.12.28','ブライアン・ウィルソン・メモリアル','report/46980'],
  [82,'2025.11.30','口笛吹きがんばる','report/44186'],
  [81,'2025.10.26','アナログ・レコードで、ジャズのちょっとこのあたりを…','report/42216'],
  [80,'2025.9.28','マイ・フェイバリットソングズ＆リスナーメッセージに答えます5','report/32033'],
  [79,'2025.8.31','ローラ・ニーロ・ソングブック','report/25866'],
  [78,'2025.7.27','村上の世間話7','report/24567'],
  [77,'2025.6.29','ボブ・ディラン・ソングブック','report/22556'],
  [76,'2025.5.25','ワルツが聴きたい','report/17411'],
  [75,'2025.5.6','村上JAM Vol.3 ～熱く優しい、フュージョンナイト～','report/14959','公開録音'],
  [74,'2025.4.27','マイ・フェイバリットソングズ＆リスナーメッセージに答えます4','report/13594'],
  [73,'2025.3.30','二人の伝説のギタリスト チェット・アトキンスとデュアン・エディ','report/7825'],
  [72,'2025.2.23','村上の一生ものレコード','index_20250223.html'],
  [71,'2025.1.26','村上の世間話6','index_20250126.html'],
  [70,'2024.12.29','ポール・サイモン・ソングブック','index_20241229.html'],
  [69,'2024.11.24','村上の世間話5','index_20241124.html'],
  [68,'2024.10.27','ローリング・ストーンズ・ソングブック','index_20241027.html'],
  [67,'2024.9.29','安井かずみと岩谷時子の世界','index_20240929.html'],
  [66,'2024.8.25','ソウル・インストルメンタル・グループ','index_20240825.html'],
  [65,'2024.7.28','マイ・フェイバリットソングズ＆リスナーメッセージに答えます3','index_20240728.html'],
  [64,'2024.6.30','歌う映画スターたち','index_20240630.html'],
  [63,'2024.5.26','マット・デニス・ソングブック','index_20240526.html'],
  [62,'2024.4.29','小澤征爾さんの遺した音楽を追って','index_20240429.html'],
  [61,'2024.4.28','村上の世間話4','index_20240428.html'],
  [60,'2024.3.31','今夜はダイレクト・カッティング特集','index_20240331.html'],
  [59,'2024.2.25','今日はすべて日本語の歌詞です','index_20240225.html'],
  [58,'2024.1.28','ポップ・ミュージックで英語のお勉強','index_20240128.html'],
  [57,'2023.12.31','いろんなお便りを読みながら大晦日','index_20231231.html'],
  [56,'2023.11.26','秋の夜長はジャズ･クラリネットで','index_20231126.html'],
  [55,'2023.10.29','サージェント・ペパーズ…完全カバー','index_20231029.html'],
  [54,'2023.9.24','村上の世間話3','index_20230924.html'],
  [53,'2023.8.27','お色気女性ヴォーカル特集','index_20230827.html'],
  [52,'2023.7.30','歌うジャズ器楽奏者たち','index_20230730.html'],
  [51,'2023.6.25','再びアナログ・ナイト','index_20230625.html'],
  [50,'2023.5.28','アカペラで行こう','index_20230528.html'],
  [49,'2023.4.30','懐かしのアトランティック・ソウル with スガ シカオ','index_20230430.html','ゲスト:スガ シカオ / 図書館公開収録'],
  [48,'2023.3.26','今夜は、落ち穂拾い','index_20230326.html'],
  [47,'2023.2.26','ペット・サウンズ オールカバー','index_20230226.html'],
  [46,'2023.1.29','1980年代、ヒットソング・オンパレード','index_20230129.html'],
  [45,'2022.12.25','アナログ・レコード年末在庫整理','index_20221225.html'],
  [44,'2022.11.27','ホーギー･カーマイケルをご存じですか？','index_20221127.html'],
  [43,'2022.10.30','マイ・フェイバリットソングズ＆村上さんに聞いてみよう','index_20221030.html'],
  [42,'2022.9.25','村上春樹 presents 山下洋輔トリオ 再乱入ライブ','index_20220925.html'],
  [41,'2022.8.28','いかがなものか、カバー','index_20220828.html'],
  [40,'2022.7.31','猫山さんセレクト・猫づくしの音楽','index_20220731.html'],
  [39,'2022.6.26','村上の世間話2','index_20220626.html'],
  [38,'2022.5.29','ラバー・ソウルの包み方','index_20220529.html'],
  [37,'2022.4.24','和田誠レコード・コレクションより','index_20220424.html','図書館公開収録'],
  [36,'2022.3.27','春よ来い、春待ちソングズ 2022','index_20220327.html'],
  [35,'2022.3.18','戦争をやめさせるための音楽','index_20220318.html','日本民放連賞 準グランプリ'],
  [34,'2022.2.27','今夜はお気楽、バブルガムミュージック','index_20220227.html'],
  [33,'2022.1.30','ジャズ奥渋ストリート','index_20220130.html'],
  [32,'2022.1.10','成人の日スペシャル ～スタン・ゲッツ 音楽を生きる～','index_20220110.html'],
  [31,'2021.12.26','素敵なエレベーター・ミュージック','index_20211226.html'],
  [30,'2021.11.28','村上の世間話','index_20211128.html'],
  [29,'2021.10.31','Music in MURAKAMI ～村上作品に出てくる音楽2～','index_20211031.html'],
  [28,'2021.9.26','モーズ・アリソンを知っていますか？','index_20210926.html'],
  [27,'2021.8.29','Music in MURAKAMI ～村上作品に出てくる音楽～','index_20210829.html'],
  [26,'2021.7.25','夏だ、ビーチだ、サーフィンだ！','index_20210725.html'],
  [25,'2021.6.27','クラシック音楽が元ネタ（ロシア人作曲家編）','index_20210627.html'],
  [24,'2021.5.30','RAY CHARLES SONG BOOK','index_20210530.html'],
  [23,'2021.4.25','花咲くメドレー特集','index_20210425.html'],
  [22,'2021.3.29','MURAKAMI JAM ～いけないボサノヴァ～ レディオスペシャル','index_20210329.html'],
  [21,'2021.2.28','怒涛のセルフカバー','index_20210228.html'],
  [20,'2020.12.31','年越しスペシャル ～牛坂21～','toshikoshisp2020/','年越し特番 / ゲスト:山中伸弥・山極寿一'],
  [19,'2020.12.20','マイ・フェイバリットソングズ＆リスナーメッセージに答えます','index_20201220.html'],
  [18,'2020.10.25','秋のジャズ大吟醸','index_20201025.html'],
  [17,'2020.9.13','5分で聴けちゃうクラシック音楽','index_20200913.html'],
  [16,'2020.8.15','サマースペシャル ～マイ・フェイバリットソングズ＆リスナーメッセージに答えます～','index_20200815.html'],
  [15,'2020.6.14','（あくまで個人的な）特選オールディーズ','index_20200614.html'],
  [14,'2020.5.22','ステイホームスペシャル ～明るいあしたを迎えるための音楽','index_20200522.html','日本民放連賞 最優秀賞'],
  [13,'2020.4.26','言語交換ソングズ','index_20200426.html'],
  [12,'2020.2.23','ジャズが苦手な人のためのジャズ・ヴォーカル特集','index_20200223.html'],
  [11,'2020.2.16','ジャズが不得意な人のためのジャズ・ヴォーカル特集','index_20200216.html'],
  [10,'2019.12.15','冬の炉端で村上SONGS','index_20191215.html'],
  [9,'2019.10.13','歌詞を訳してみました','index_20191013.html'],
  [8,'2019.9.1','村上JAM Special Night②','index_20190901.html','公開録音「MURAKAMI JAM」後編'],
  [7,'2019.8.25','村上JAM Special Night①','index_20190825.html','公開録音「MURAKAMI JAM」前編'],
  [6,'2019.6.16','The Beatle Night','index_20190616.html'],
  [5,'2019.4.21','愛のローラーコースター','index_20190421.html'],
  [4,'2019.2.10','今夜はアナログ・ナイト！','index_20190210.html'],
  [3,'2018.12.16','村上式クリスマス・ソング','index_20181216.html'],
  [2,'2018.10.21','秋の夜長は村上ソングズで','index_20181021.html'],
  [1,'2018.8.5','RUN & SONGS','index_20180805.html','初回放送'],
];

const EPS = RAW.map(([no, date, title, path, note]) => ({
  no, date, title, path,
  note: note || '',
  year: +date.slice(0, 4),
}));
const LATEST = EPS.reduce((a, b) => (b.no > a.no ? b : a));

/* 按标题关键词打标签(全部来自官方标题本身) */
const TAG_DEFS = [
  [/ソングブック|SONG BOOK/i, 'Songbook'],
  [/カバー/, '翻唱'],
  [/ジャズ/, '爵士'],
  [/クラシック/, '古典'],
  [/アナログ|レコード|カッティング/, '黑胶'],
  [/ビートルズ|BEATLE|ラバー・ソウル|ペット・サウンズ|ペパーズ|ホワイト・アルバム/i, '披头士'],
  [/ソウル/, '灵魂乐'],
  [/世間話/, '世間話'],
  [/フェイバリット|お便り|リスナー|ラジオネーム|聞いてみよう/, '听众来信'],
  [/JAM|図書館/i, '公开录音'],
  [/ライブ/, '现场演出'],
  [/スペシャル|年越し|成人の日|戦争を/, '特别篇'],
  [/翻訳|訳してみ|英語|仮定法/, '翻译'],
  [/ボサノヴァ/, '波萨诺瓦'],
  [/クリスマス/, '圣诞'],
  [/猫/, '猫'],
  [/RUN & SONGS|走る/i, '跑步'],
];
EPS.forEach(e => {
  e.tags = [];
  for (const [re, t] of TAG_DEFS) if (re.test(e.title)) e.tags.push(t);
  e.tags = e.tags.slice(0, 3);
});

/* 标签着色(手记用色) */
const TAG_CLASS = {
  '爵士': 'c-blue', '古典': 'c-blue', '披头士': 'c-blue',
  '翻译': 'c-gold', '世間話': 'c-gold', '跑步': 'c-gold',
  '翻唱': 'c-green', '灵魂乐': 'c-green', '波萨诺瓦': 'c-green', '听众来信': 'c-green',
  '黑胶': 'c-brown', 'Songbook': 'c-brown', '猫': 'c-brown',
  '公开录音': 'c-red', '现场演出': 'c-red', '特别篇': 'c-red', '圣诞': 'c-red',
};

/* ---------------- 基础工具 ---------------- */
const $ = s => document.querySelector(s);
const list = $('#list'), empty = $('#empty'), q = $('#q'),
      countEl = $('#count'), yearsEl = $('#years'), sortBtn = $('#sort');
const player = $('#episodeFrame');
const nowTitle = $('#nowTitle');
const nowMeta = $('#nowMeta');
const nowBili = $('#nowBili');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = { q: '', year: 'all', desc: true };
let activeNo = LATEST.no;
let activeBvid = episodeVideos(LATEST)[0] || paidEpisodeVideos(LATEST)[0] || '';
let activeIndex = 0;
let activePaid = false;
let reloadKey = 0;
let searchTimer = 0;

function playEpisode(e, index = 0, paid = false) {
  const videos = paid ? paidEpisodeVideos(e) : episodeVideos(e);
  if (!videos.length) return false;
  const bvid = videos[index];
  activeNo = e.no;
  activeBvid = bvid;
  activeIndex = index;
  activePaid = paid;
  player.src = biliEmbed(activeBvid, ++reloadKey, 1);
  player.title = paid ? `第${e.no}回 ${e.title} 试看` : `第${e.no}回 ${e.title} 整期`;
  nowTitle.textContent = `第 ${e.no} 回 · ${e.title}${paid ? '（试看）' : ''}${videos.length > 1 ? `（第 ${index + 1} / ${videos.length} 段）` : ''}`;
  nowMeta.textContent = paid
    ? `${e.date} · B 站充电专属，未充电只能试看`
    : `${e.date} · B 站免费整期`;
  nowMeta.classList.toggle('paid-meta', paid);
  nowBili.href = biliVideo(bvid);
  nowBili.hidden = false;
  markActive();
  const listen = document.getElementById('listen');
  if (listen) listen.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  return true;
}

/* 播放状态只改受影响的那一行，不重建整个目次 */
function markActive() {
  list.querySelectorAll('.row.is-active').forEach(r => r.classList.remove('is-active'));
  const row = document.getElementById('ep-' + activeNo);
  if (row && list.contains(row)) row.classList.add('is-active');
  list.querySelectorAll('.play[data-no]').forEach(btn => {
    const on = +btn.dataset.no === activeNo && +btn.dataset.i === activeIndex && (btn.dataset.paid === '1') === activePaid;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
    if (on) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
}

function visible() {
  const qn = state.q.trim().toLowerCase();
  const arr = EPS.filter(e => {
    if (state.year !== 'all' && e.year !== +state.year) return false;
    if (!qn) return true;
    const hay = [String(e.no), e.date, e.title, e.note, e.tags.join(' ')].join(' ').toLowerCase();
    return hay.includes(qn);
  });
  arr.sort((a, b) => (state.desc ? b.no - a.no : a.no - b.no));
  return arr;
}

/* ---------------- 目次渲染 ---------------- */
function render() {
  const arr = visible();
  list.textContent = '';
  for (const e of arr) {
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'row' + (e.no === activeNo ? ' is-active' : '');
    row.id = 'ep-' + e.no;

    const num = document.createElement('div');
    num.className = 'ep-num';
    const no = document.createElement('span');
    no.className = 'no';
    no.textContent = String(e.no).padStart(2, '0');
    const date = document.createElement('span');
    date.className = 'ep-date';
    date.textContent = e.date;
    num.append(no, date);

    const main = document.createElement('div');
    main.className = 'main';
    const t = document.createElement('div');
    t.className = 'etitle';
    t.lang = 'ja';
    t.textContent = e.title;

    const videos = episodeVideos(e);
    const paidVideos = paidEpisodeVideos(e);
    const meta = document.createElement('div');
    meta.className = 'emeta';
    e.tags.forEach(tag => {
      const s = document.createElement('span');
      s.className = 'tag ' + (TAG_CLASS[tag] || '');
      s.textContent = tag;
      meta.append(s);
    });
    if (e.note) {
      const n = document.createElement('span');
      n.className = 'note';
      n.textContent = e.note;
      meta.append(n);
    }
    if (!videos.length && paidVideos.length) {
      const p = document.createElement('span');
      p.className = 'tag c-gold';
      p.textContent = '充电专属';
      meta.append(p);
    }
    main.append(t, meta);

    const actions = document.createElement('div');
    actions.className = 'actions';
    const makePlay = (label, active, titleText, onClick, no, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'play' + (active ? ' active' : '');
      btn.dataset.no = String(no);
      btn.dataset.i = String(index);
      btn.setAttribute('aria-pressed', String(active));
      if (active) btn.setAttribute('aria-current', 'true');
      const mark = document.createElement('span');
      mark.className = 'play-mark';
      mark.setAttribute('aria-hidden', 'true');
      btn.append(mark, document.createTextNode(label));
      btn.title = titleText;
      btn.setAttribute('aria-label', titleText);
      btn.addEventListener('click', onClick);
      return btn;
    };
    if (videos.length) {
      videos.forEach((bvid, index) => {
        const isCurrent = e.no === activeNo && index === activeIndex && !activePaid;
        const label = videos.length > 1 ? `播放 ${index + 1}` : '播放整期';
        const titleText = videos.length > 1
          ? `在本页播放第${e.no}回第${index + 1}段整期`
          : `在本页播放第${e.no}回整期`;
        actions.append(makePlay(label, isCurrent, titleText, () => playEpisode(e, index), e.no, index));
      });
    } else if (paidVideos.length) {
      paidVideos.forEach((bvid, index) => {
        const isCurrent = e.no === activeNo && index === activeIndex && activePaid;
        const label = paidVideos.length > 1 ? `试看 ${index + 1}` : '试看';
        const titleText = `第${e.no}回是 B 站充电专属；未充电时只能试看，完整播放需在 B 站充电`;
        const btn = makePlay(label, isCurrent, titleText, () => playEpisode(e, index, true), e.no, index);
        btn.dataset.paid = '1';
        btn.classList.add('paid');
        actions.append(btn);
      });
    } else {
      const listen = document.createElement('a');
      listen.className = 'play missing';
      listen.href = BILI_COLLECTION;
      listen.target = '_blank';
      listen.rel = 'noopener';
      listen.textContent = '暂无整期 ↗';
      listen.title = '这一回暂未收录免费整期，去 B 站合集或搜索整期资源';
      listen.setAttribute('aria-label', `第${e.no}回 暂无整期视频`);
      actions.append(listen);
    }
    const detail = document.createElement('a');
    detail.className = 'detail-link';
    detail.href = BASE + e.path;
    detail.target = '_blank';
    detail.rel = 'noopener';
    detail.textContent = '曲目报道 ↗';
    detail.title = 'TOKYO FM 官方详情页：文字报道与唱片信息，不含音频';
    detail.setAttribute('aria-label', `第${e.no}回 ${e.date} ${e.title} · 打开官方曲目报道`);
    actions.append(detail);

    row.append(num, main, actions);
    li.append(row);
    list.append(li);
  }
  countEl.textContent = `显示 ${arr.length} / ${EPS.length} 回`;
  empty.hidden = arr.length > 0;
}

/* ---------------- 筛选 / 排序 ---------------- */
const years = [...new Set(EPS.map(e => e.year))].sort();
const mkChip = (label, val, on) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.dataset.y = val;
  if (on) b.classList.add('on');
  b.setAttribute('aria-pressed', String(!!on));
  return b;
};
yearsEl.append(mkChip('全部', 'all', true));
years.forEach(y => yearsEl.append(mkChip(String(y), String(y), false)));
const allChip = yearsEl.querySelector('button');
if (allChip) allChip.setAttribute('aria-current', 'true');

function setYearChip(active) {
  yearsEl.querySelectorAll('button').forEach(x => {
    const on = x === active;
    x.classList.toggle('on', on);
    x.setAttribute('aria-pressed', String(on));
    if (on) x.setAttribute('aria-current', 'true');
    else x.removeAttribute('aria-current');
  });
}

yearsEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  state.year = b.dataset.y;
  setYearChip(b);
  render();
});

q.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { state.q = q.value; render(); }, 120);
});

function updateSortLabel() {
  sortBtn.textContent = state.desc ? '新 → 旧' : '旧 → 新';
  sortBtn.setAttribute('aria-pressed', String(state.desc));
  sortBtn.setAttribute('aria-label', state.desc ? '当前新的在前，点击改为旧的在前' : '当前旧的在前，点击改为新的在前');
}
updateSortLabel();
sortBtn.addEventListener('click', () => {
  state.desc = !state.desc;
  updateSortLabel();
  render();
});

/* ---------------- 刻度盘时间轴 ---------------- */
(function buildDial() {
  const host = $('#dialHost');
  if (!host) return;
  const dial = document.createElement('div');
  dial.className = 'dial';
  const seen = new Set();
  for (const e of [...EPS].sort((a, b) => a.no - b.no)) {
    if (!seen.has(e.year)) {
      seen.add(e.year);
      const y = document.createElement('span');
      y.className = 'ylab';
      y.textContent = e.year;
      dial.append(y);
    }
    const t = document.createElement('a');
    t.className = 'tick';
    t.href = '#ep-' + e.no;
    t.dataset.no = String(e.no);
    t.title = `第${e.no}回 · ${e.date} · ${e.title}`;
    t.setAttribute('aria-label', `跳到第${e.no}回 ${e.date}`);
    dial.append(t);
  }
  host.append(dial);
})();

/* ---------------- 首屏 / 统计数字：由数据生成，避免与 EPS 不同步 ---------------- */
(function hydrate() {
  const total = EPS.length;
  const free = Object.keys(BILI_EPISODES).length;
  const firstYear = Math.min(...EPS.map(e => e.year));
  const lastYear = Math.max(...EPS.map(e => e.year));
  const put = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  put('statTotal', String(total));
  put('statFree', String(free));
  put('statRange', `${firstYear} — ${lastYear}`);
  put('archiveCount', String(free));
  put('listStamp', `ALL ${total} PROGRAMS`);
  nowTitle.textContent = `第 ${LATEST.no} 回 · ${LATEST.title}`;
  const latestVideos = episodeVideos(LATEST);
  if (latestVideos.length) {
    nowBili.href = biliVideo(latestVideos[0]);
    nowMeta.textContent = `${LATEST.date} · B 站免费整期`;
  }
})();

/* ---------------- 深链：#ep-60 等 ---------------- */
function showEpisodeAnchor(no, behavior = 'auto') {
  let el = document.getElementById('ep-' + no);
  if (!el) {
    clearTimeout(searchTimer);
    state.q = '';
    state.year = 'all';
    q.value = '';
    setYearChip(allChip);
    render();
    el = document.getElementById('ep-' + no);
  }
  if (el) el.scrollIntoView({ behavior, block: 'start' });
}
function scrollToHash(behavior = 'auto') {
  const h = location.hash || '';
  if (!h.startsWith('#ep-')) return;
  const no = h.slice(4);
  if (!/^\d+$/.test(no)) return;
  showEpisodeAnchor(no, behavior);
}
window.addEventListener('hashchange', () => scrollToHash(reduceMotion.matches ? 'auto' : 'smooth'));
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[href^="#ep-"]');
  if (!a) return;
  const no = a.getAttribute('href').slice(4);
  if (!/^\d+$/.test(no)) return;
  ev.preventDefault();
  history.replaceState(null, '', '#ep-' + no);
  showEpisodeAnchor(no, reduceMotion.matches ? 'auto' : 'smooth');
});
if (location.hash) setTimeout(() => scrollToHash('auto'), 60);

render();
