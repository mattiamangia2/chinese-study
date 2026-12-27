/* Draws the little picture for each word: img/pics/*.webp + data/pictures.json (word -> file name).
   Emoji art: Fluent Emoji by Microsoft (MIT). The calendars, dots and box-and-ball scenes are drawn here.
   Usage: npm pack @iconify-json/fluent-emoji && tar xzf iconify-json-fluent-emoji-*.tgz
          node tools/pictures.js package/icons.json        (needs playwright)

   How to write a picture:
     'cat'              one emoji
     'house+left-arrow' big emoji with a small badge in the corner
     'man|woman'        two side by side
     'day:-1' 'week:0' 'month:1' 'year:1'   calendar strip, 0 = now
     'ball:front'       where the ball is compared to the box
     'dots:7'           a number
     'lamp:desk'        lamps, for the word families
   Pictures for word families are listed in tools/families.js; a word that is also here keeps this picture.
   A word that is not here (mostly grammar particles) gets a plain tile in the app. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');

const PICS = {
  工作: 'briefcase', 会: 'light-bulb+check-mark-button', 说: 'speaking-head', 中文: 'left-speech-bubble+mahjong-red-dragon', 可以: 'thumbs-up', 能: 'flexed-biceps',
  想: 'thought-balloon', 喝: 'person-standing+cup-with-straw', 茶: 'teacup-without-handle', 现在: 'mantelpiece-clock+down-arrow', 点: 'three-oclock', 分: 'stopwatch',
  明天: 'day:1', 天气: 'sun-behind-rain-cloud', 怎么样: 'thinking-face+red-question-mark', 这: 'backhand-index-pointing-down', 本: 'closed-book+keycap-1', 书: 'closed-book', 她: 'woman',
  在: 'round-pushpin', 学: 'student+open-book', 学校: 'school', 做: 'hammer-and-wrench', 中国: 'flag:cn', 菜: 'shallow-pan-of-food',
  买: 'shopping-cart', 不少: 'books+plus', 衣服: 't-shirt', 坐: 'seat', 飞机: 'airplane', 火车: 'locomotive', 来: 'person-walking+left-arrow', 不错: 'thumbs-up+slightly-smiling-face',
  对不起: 'person-bowing', 没关系: 'ok-hand', 爷爷: 'old-man', 外公: 'old-man+womans-hat', 奶奶: 'old-woman', 外婆: 'old-woman+womans-hat', 祖父母: 'old-man|old-woman',
  小心: 'warning', 开车: 'automobile+wheel', '孩子(们)': 'boy|girl', 今年: 'year:0', 去年: 'year:-1', 明年: 'year:1', 这个月: 'month:0', 上个月: 'month:-1', 下个月: 'month:1',
  这个星期: 'week:0', 上个星期: 'week:-1', 下个星期: 'week:1', 今天: 'day:0', 昨天: 'day:-1', 后天: 'day:2', 早上: 'sunrise-over-mountains', 上午: 'sun-behind-small-cloud+ten-oclock', 下午: 'sun+three-oclock',
  晚上: 'cityscape-at-dusk', 夜晚: 'night-with-stars', 上: 'ball:above', 下: 'ball:below', 桌子: 'desk:table', 椅子: 'chair', 桌椅: 'desk:set', 上课: 'teacher', 下课: 'school+bell',
  '上车 / 下车': 'bus-stop', 口: 'mouth', 家: 'house-with-garden', 人: 'person-standing', 哥哥: 'man+up-arrow', 弟弟: 'boy+down-arrow', 姐姐: 'woman+up-arrow', 妹妹: 'girl+down-arrow',
  大哥: 'man+1st-place-medal', 二哥: 'man+2nd-place-medal', 小弟: 'baby', 读: 'open-book+speaking-head', 写: 'writing-hand', 汉字: 'han', 字: 'han', 同学: 'man-student|woman-student',
  多大: 'birthday-cake+red-question-mark', 几岁: 'child+red-question-mark', 岁: 'birthday-cake', 火锅: 'pot-of-food', 日: 'tear-off-calendar', 水果: 'grapes|red-apple', 苹果: 'red-apple', 蛋糕: 'shortcake',
  有事: 'clipboard', 出去: 'door+right-arrow', 逛逛: 'shopping-bags|person-walking', 请: 'palm-up-hand', 什么: 'red-question-mark', 分钟: 'timer-clock', 多少: 'abacus+red-question-mark', 钱: 'money-bag',
  杯子: 'tumbler-glass', 杯: 'glass-of-milk+keycap-1', 瓶: 'bottle-with-popping-cork+keycap-1', 出租车: 'taxi', 车: 'automobile', 出租: 'key+label', 租车: 'automobile+key', 电话: 'telephone', 手机: 'mobile-phone', 智能手机: 'mobile-phone+sparkles',
  电脑: 'laptop', 电视: 'television', 电影: 'clapper-board', 电影院: 'cinema', 看: 'eyes', '看见 / 看到': 'eyes+check-mark-button', 儿子: 'boy', 女儿: 'girl', 饭店: 'fork-and-knife-with-plate',
  超市: 'shopping-cart|convenience-store', 市场: 'leafy-green|coin', 商店: 'department-store', 辆: 'automobile+keycap-1', 台: 'laptop+keycap-1', 找: 'magnifying-glass-tilted-left', 找到: 'magnifying-glass-tilted-left+check-mark-button',
  老师: 'teacher', 医生: 'health-worker', 工程师: 'construction-worker', 建筑师: 'triangular-ruler|house', 主管: 'office-worker+crown', 员工: 'office-worker', 失业: 'briefcase+cross-mark', 新: 'new-button',
  圣诞: 'christmas-tree', 圣诞节: 'santa-claus', 快乐: 'partying-face', 什么时候: 'spiral-calendar+red-question-mark', 旅游: 'luggage', 眼睛: 'eyes', 觉得: 'thinking-face', 前: 'ball:front', 前面: 'ball:front', 后: 'ball:back', 后面: 'ball:back',
  电子产品商店: 'laptop|department-store', 为什么: 'thinking-face+white-question-mark', 只: 'cat+keycap-1', 里: 'ball:in', 外面: 'ball:out', 左边: 'ball:left', 见: 'handshake', 跑得快: 'person-running+dashing-away',
  热: 'hot-face', 冷: 'cold-face', 身体: 'person-standing+red-heart', 件: 't-shirt+keycap-1', 这儿: 'round-pushpin+down-arrow', 您: 'index-pointing-at-the-viewer+crown', 睡觉: 'person-in-bed', 睡: 'sleeping-face', 做饭: 'cooking',
  披萨: 'pizza', 学生: 'student', 大学: 'graduation-cap', 下雨: 'cloud-with-rain', 小雨: 'cloud-with-rain+droplet', 大雨: 'umbrella-with-rain-drops+sweat-droplets', 暴雨: 'cloud-with-rain+high-voltage', 下雪: 'cloud-with-snow',
  东西: 'package', 多: 'dots:10', 少: 'dots:2', 一点儿: 'pinching-hand', 几个: 'dots:3', 忙: 'technologist+sweat-droplets', 水: 'droplet', 米饭: 'cooked-rice', 猫: 'cat',
  服装店: 'dress|department-store', 喜欢: 'smiling-face-with-hearts', 漂亮: 'sparkles|rose', 打电话: 'telephone-receiver+speech-balloon', 给: 'wrapped-gift+right-arrow', 送: 'wrapped-gift|delivery-truck', 读书: 'open-book',
  '快…了': 'hourglass-not-done', 到: 'chequered-flag', 计划: 'spiral-notepad', 看望: 'house+waving-hand', 家人: 'man|woman|child', 首先: 'keycap-1', 然后: 'keycap-2', 最后: 'keycap-3+chequered-flag', 回家: 'house+left-arrow-curving-right',
  小时: 'hourglass-done', 一起: 'busts-in-silhouette+plus', 朋友: 'people-hugging', 女朋友: 'woman+two-hearts', 上学: 'backpack', 多吃点儿: 'steaming-bowl+plus', 汉语: 'left-speech-bubble+mahjong-red-dragon', 一般般: 'neutral-face',
  一些: 'dots:4', 听见: 'ear', 最: 'trophy', 北京: 'shinto:beijing', 意大利: 'flag:it', 英国: 'flag:gb', 马德里: 'flag:es', 巴黎: 'flag:fr', 新加坡: 'flag:sg', 上海: 'cityscape', 眯: 'squinting-face-with-tongue', 目: 'eye',
  玩: 'video-game', 好玩: 'beaming-face-with-smiling-eyes+video-game', 最好: '1st-place-medal', 游泳: 'person-swimming', 旧: 'derelict-house', 离: 'ball:gap', 近: 'ball:near', 远: 'ball:far', 烫: 'hot-beverage+fire',
  不要: 'person-gesturing-no', 别: 'prohibited', 在我家: 'house-with-garden+round-pushpin', 运动: 'sports:mix', 踢足球: 'soccer-ball+running-shoe', 打篮球: 'person-bouncing-ball', 教室: 'desk:class', 他们: 'busts-in-silhouette',
  介绍: 'handshake+speech-balloon', 推荐: 'star+thumbs-up', 服务: 'bellhop-bell', '对…说': 'speaking-head|bust-in-silhouette', 次: 'repeat-button', 跟: 'plus', 和: 'plus', 酒: 'wine-glass', 果汁: 'beverage-box', 西瓜汁: 'watermelon|cup-with-straw',
  西瓜: 'watermelon', 橙汁: 'tangerine|cup-with-straw', 草莓: 'strawberry', 草莓汁: 'strawberry|cup-with-straw', 蓝莓: 'blueberries', 芒果: 'mango', 椰子: 'coconut', 代替: 'counterclockwise-arrows-button', 跳: 'kangaroo', 跳舞: 'woman-dancing',
  踩: 'footprints', 坏: 'broken-chain', 破: 'jeans+adhesive-bandage', 宠物: 'dog-face|cat-face', 黄: 'yellow-circle', 红: 'red-circle', 蓝: 'blue-circle', 红色: 'red-square', 黄色: 'yellow-square', 绿色: 'green-square', 颜色: 'artist-palette',
  T恤: 't-shirt', 宾馆: 'hotel', 公司: 'office-building', 企业: 'office-building+chart-increasing', 外企: 'office-building+globe-with-meridians', 错: 'cross-mark', 公斤: 'balance-scale', 斤: 'balance-scale+pinching-hand', 希望: 'crossed-fingers', 班: 'student|student|student',
  好吃: 'face-savoring-food', 应该: 'index-pointing-up', 准备: 'backpack+check-mark-button', 第一: '1st-place-medal', 第二: '2nd-place-medal', 第二天: 'day:1', 时间: 'alarm-clock', 唱歌: 'microphone+musical-notes', 云: 'cloud', 起得早: 'rooster+sunrise',
  上班: 'person-walking+office-building', 下班: 'person-walking+house', 开始: 'play-button', 起床: 'person-in-bed+alarm-clock', 每: 'repeat-button', 哪: 'left-right-arrow+red-question-mark', 种: 'card-index-dividers', 动物: 'panda', 用: 'wrench', 香蕉: 'banana', 中: 'ball:middle',
  好久不见: 'people-hugging+hourglass-done', 减肥: 'balance-scale+down-arrow', 跑步: 'person-running', 跑酷: 'person-cartwheeling', 跑圈: 'person-running+repeat-button', 报纸: 'newspaper', 份: 'newspaper+keycap-1', 凌晨: 'crescent-moon+four-oclock',
  生病: 'face-with-thermometer', 洗: 'soap', 早饭: 'pancakes|glass-of-milk', 从: 'ball:from', 办公室: 'desktop-computer|chair', 休息: 'couch-and-lamp', 休息一下: 'couch-and-lamp+stopwatch', 醒来: 'yawning-face+alarm-clock', 星期六: 'cal:SAT', 星期一: 'cal:MON',
  你们: 'busts-in-silhouette+index-pointing-at-the-viewer', 我们: 'busts-in-silhouette+backhand-index-pointing-down', 晴天: 'sun', 阴天: 'cloud|cloud', 问: 'raised-hand+red-question-mark', 答: 'speech-balloon+check-mark-button', 太好了: 'party-popper',
  出来: 'ball:comeout', 进来: 'ball:comein', 进去: 'ball:goin', 上去: 'ball:goup', 下来: 'ball:comedown', 出门: 'door+person-walking', 出口: 'door+green-square', 医院: 'hospital', 住院: 'hospital+person-in-bed', 出院: 'hospital+smiling-face-with-smiling-eyes', 吃药: 'pill',
  好多了: 'smiling-face-with-smiling-eyes+chart-increasing', 高: 'giraffe', 重: 'elephant', 长: 'straight-ruler+left-right-arrow', 多久: 'hourglass-not-done+red-question-mark', 米: 'straight-ruler', 投资: 'chart-increasing+money-bag', 老家: 'house-with-garden+red-heart', 知道: 'light-bulb',
  一会儿: 'stopwatch', 累: 'weary-face', 精神: 'brain', 收音机: 'radio', 好莱坞: 'clapper-board+star', 电视剧: 'television+performing-arts', 胡萝卜: 'carrot', 老狐狸: 'fox', 毛孩子: 'dog-face+red-heart', 姑娘: 'girl', 好着呢: 'smiling-face-with-sunglasses', 羊肉: 'ewe+meat-on-bone',
  机场: 'airplane-departure', 拿: 'pinched-fingers', 慢: 'snail', 线: 'thread', 丝: 'ribbon', 手表: 'watch', 块: 'cheese-wedge+keycap-1', 专卖店: 'department-store+label', 手机店: 'mobile-phone|department-store', 张: 'page-facing-up+keycap-1', 羊毛: 'ewe+yarn', 叫: 'megaphone', 问题: 'red-question-mark+speech-balloon',
  收到: 'open-mailbox-with-raised-flag', 喝完: 'cup-with-straw+check-mark-button', 开: 'unlocked', 关: 'locked', 千: 'num:1000', 牛奶: 'glass-of-milk', 房间: 'bed', 外语: 'speech-balloon+globe-showing-europe-africa', 学院: 'classical-building+graduation-cap', 法院: 'classical-building+balance-scale',
  丈夫: 'man+ring', 妻子: 'woman+ring', 老公: 'man+red-heart', 老婆: 'woman+red-heart', 住在: 'house+round-pushpin', 恭喜发财: 'red-envelope', 自由泳: 'man-swimming', 蛙泳: 'person-swimming+frog', 我: 'bust-in-silhouette+backhand-index-pointing-down', 你: 'index-pointing-at-the-viewer', 他: 'man', 它: 'dog',
  是: 'heavy-equals-sign', 有: 'open-hands+red-apple', 没有: 'open-hands+cross-mark', 去: 'person-walking-facing-right+right-arrow', 吃: 'chopsticks+steaming-bowl', 好: 'thumbs-up', 不: 'cross-mark', 没: 'cross-mark', 那: 'backhand-index-pointing-left', 那儿: 'round-pushpin+right-arrow', 哪里: 'world-map+red-question-mark',
  请问: 'person-raising-hand+red-question-mark', 天: 'sun-with-face', 爸爸: 'man+baby', 妈妈: 'woman+baby', 两: 'dots:2', 几: 'input-numbers+red-question-mark', 咖啡: 'hot-beverage', 狗: 'dog', 月: 'full-moon', 星期: 'week:0', 年: 'year:0', 牛肉: 'cut-of-meat', 穿: 'coat', 脱: 'coat+down-arrow',
  等: 'hourglass-not-done', 怎么: 'thinking-face', 这个: 'backhand-index-pointing-down+package', 那个: 'backhand-index-pointing-left+package', 谢谢: 'folded-hands',
  一: 'dots:1', 二: 'dots:2', 三: 'dots:3', 四: 'dots:4', 五: 'dots:5', 六: 'dots:6', 七: 'dots:7', 八: 'dots:8', 九: 'dots:9', 十: 'dots:10', 零: 'dots:0',
};
// words up to HSK 3 that are not in the lectures yet: the picture is the 5th field in tools/hsk/words*.txt
for (const f of fs.readdirSync(path.join(__dirname, 'hsk')).filter(f => f.startsWith('words')).sort())
  for (const l of fs.readFileSync(path.join(__dirname, 'hsk', f), 'utf8').split('\n')) {
    const p = l.split('|'), pic = p.slice(4, -3).join('|');
    if (p.length > 7 && pic && !PICS[p[0]]) PICS[p[0]] = pic;
  }
// pictures for the topic covers on the Write tab
const COVERS = { clothes: 't-shirt', shopping: 'shopping-bags', home: 'house', city: 'cityscape', tech: 'mobile-phone', feelings: 'smiling-face-with-hearts', nature: 'mountain', culture: 'red-paper-lantern', describe: 'rainbow',
  basics: 'waving-hand', verbs: 'person-running', timeframe: 'spiral-calendar', quantity: 'abacus', rules: 'puzzle-piece', food: 'steaming-bowl', objects: 'package', family: 'man|woman|child', activity: 'person-bouncing-ball',
  place: 'world-map', position: 'ball:above', learn: 'books', work: 'briefcase', body: 'flexed-biceps', weather: 'sun-behind-rain-cloud', questions: 'red-question-mark', manners: 'folded-hands', travel: 'airplane', sport: 'soccer-ball', colours: 'artist-palette',
  people: 'busts-in-silhouette', drinks: 'bubble-tea', animals: 'panda', holidays: 'red-envelope', China: 'flag:cn' };

// word families: a picture for every main character and for the words that have none above
const FAMS = require('./families.js').parse(), HEADS = {}, FAM = {};
for (const f of FAMS) { HEADS[f.c] = f.pic; for (const w of f.words) if (!PICS[w.s]) FAM[w.s] = FAM[w.s] || w.spec; }
const ALL = [PICS, COVERS, HEADS, FAM].flatMap(o => Object.values(o));

/* ---------- drawing ---------- */
const lib = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const NAVY = '#1d4c94', PALE = '#d5e2f3', RED = '#e5484d';
let uid = 0;
function emoji(name, x, y, s) {
  let ic = lib.icons[name];
  if (!ic && lib.aliases && lib.aliases[name]) ic = lib.icons[lib.aliases[name].parent];
  if (!ic) throw new Error('no emoji called ' + name);
  const n = 'u' + (uid++) + '_';
  const body = ic.body.replace(/id="([^"]+)"/g, `id="${n}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${n}$1)`).replace(/href="#([^"]+)"/g, `href="#${n}$1"`);
  return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 ${ic.width || 32} ${ic.height || 32}">${body}</svg>`;
}
const rect = (x, y, w, h, f, r = 4, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const text = (t, x, y, s, f = '#fff') => `<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-weight="700" font-size="${s}" fill="${f}" text-anchor="middle">${t}</text>`;
function strip(kind, off) {
  // three (or four) calendar pages; "now" has a navy pin under it, the one we mean is red
  const offs = off === 2 ? [0, 1, 2] : off === -2 ? [-2, -1, 0] : [-1, 0, 1];
  return offs.map((o, i) => {
    const x = 3 + i * 32, on = o === off, c = on ? RED : '#aebfd6';
    const y = on ? 26 : 32, h = on ? 42 : 34;
    let g = rect(x, y, 30, h, '#fff', 5, `stroke="${c}" stroke-width="2.4"`) + `<path d="M${x} ${y + 10}v-5a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v5z" fill="${c}"/>`;
    const [cols, rows] = { day: [1, 1], week: [7, 1], month: [5, 3], year: [4, 3] }[kind], W = 24, H = h - 17;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const cw = W / cols, ch = kind === 'week' ? 9 : H / rows, oy = kind === 'week' ? (H - 9) / 2 : 0;
      g += rect(x + 3 + k * cw + .5, y + 13 + oy + r * ch + .5, cw - 1, ch - 1, on ? '#f8b9bb' : PALE, 1.2);
    }
    if (o === 0) g += `<path d="M${x + 15} 73l6 8h-12z" fill="${NAVY}"/>`;
    return g;
  }).join('');
}
function dots(n) {
  let g = '';
  for (let i = 0; i < 10; i++) { const x = 14 + (i % 5) * 18, y = 38 + (i / 5 | 0) * 24; g += i < n ? `<circle cx="${x}" cy="${y}" r="8" fill="${RED}"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2.2" fill="#fff9"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#c3d0e2" stroke-width="2"/>`; }
  return g;
}
function ball(where) {
  const box = (x, y, s = 40, open) => `<g>${rect(x, y, s, s, open ? '#f6e3c5' : '#e9b872', 4, 'stroke="#b07c33" stroke-width="2.5"')}${open ? '' : `<path d="M${x + s / 2 - 5} ${y + 1}h10v${s * .35}l-5-3-5 3z" fill="#c98f42"/>`}</g>`;
  const b = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${RED}"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .25}" fill="#fffb"/>`;
  const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 + 10 * Math.cos(a + d)} ${y2 + 10 * Math.sin(a + d)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/><path d="M${p(2.5)}L${x2 + 4 * Math.cos(a)} ${y2 + 4 * Math.sin(a)}L${p(-2.5)}" fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; };
  // the little navy person shows where the speaker stands: 来 = towards me, 去 = away from me
  const me = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="${NAVY}"/><path d="M${x - 9} ${y + 20}a9 11 0 0 1 18 0z" fill="${NAVY}"/>`;
  const line = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}M${x1} ${y - 5}v10M${x2} ${y - 5}v10" stroke="${NAVY}" stroke-width="3" stroke-linecap="round"/>`;
  const steps = `<path d="M8 86V74H32V60H56V46H92V86z" fill="#f6e3c5" stroke="#b07c33" stroke-width="2.5" stroke-linejoin="round"/>`;
  return {
    above: () => box(30, 44) + b(50, 30), below: () => box(30, 14) + b(50, 70),
    front: () => box(24, 22, 46) + b(62, 66, 15), back: () => b(62, 30, 15) + box(24, 32, 46),
    in: () => box(22, 24, 56, true) + b(50, 62, 14), out: () => box(8, 28, 46, true) + b(76, 62, 13),
    left: () => box(48, 30) + b(26, 58, 13), middle: () => box(4, 34, 30) + box(66, 34, 30) + b(50, 52, 12),
    gap: () => box(4, 26, 30) + b(84, 45) + line(40, 68, 70), near: () => box(18, 30, 40) + b(72, 59), far: () => box(3, 38, 24) + b(90, 54, 7) + line(33, 78, 54),
    from: () => box(6, 30, 40) + arrow(56, 50, 88, 50),
    comeout: () => box(4, 26, 44, true) + b(20, 50, 9) + arrow(34, 50, 62, 50) + me(84, 42), comein: () => box(44, 18, 52, true) + me(80, 40) + b(12, 50, 9) + arrow(26, 50, 56, 50),
    goin: () => box(56, 26, 40, true) + me(12, 42) + b(32, 50, 8) + arrow(44, 50, 74, 50), goup: () => steps + me(17, 53) + b(39, 50, 7) + arrow(46, 38, 66, 20),
    comedown: () => steps + b(76, 36, 9) + arrow(60, 26, 38, 42) + me(18, 53),
  }[where]();
}
const FLAGS = {
  it: rect(8, 24, 28, 52, '#009246', 0) + rect(36, 24, 28, 52, '#fff', 0) + rect(64, 24, 28, 52, '#ce2b37', 0),
  fr: rect(8, 24, 28, 52, '#0055a4', 0) + rect(36, 24, 28, 52, '#fff', 0) + rect(64, 24, 28, 52, '#ef4135', 0),
  es: rect(8, 24, 84, 13, '#c60b1e', 0) + rect(8, 37, 84, 26, '#ffc400', 0) + rect(8, 63, 84, 13, '#c60b1e', 0),
  sg: rect(8, 24, 84, 26, '#ed2939', 0) + rect(8, 50, 84, 26, '#fff', 0) + '<circle cx="26" cy="37" r="9" fill="#fff"/><circle cx="30" cy="37" r="8" fill="#ed2939"/>' + [0, 1, 2, 3, 4].map(i => star(37 + 5.5 * Math.sin(i * 1.2566), 37 - 5.5 * Math.cos(i * 1.2566), 2.4, '#fff')).join(''),
  gb: rect(8, 24, 84, 52, '#012169', 0) + '<path d="M8 24L92 76M92 24L8 76" stroke="#fff" stroke-width="11"/><path d="M8 24L92 76M92 24L8 76" stroke="#c8102e" stroke-width="4"/><path d="M50 24V76M8 50H92" stroke="#fff" stroke-width="17"/><path d="M50 24V76M8 50H92" stroke="#c8102e" stroke-width="10"/>',
  cn: rect(8, 24, 84, 52, '#de2910', 0) + star(24, 39, 9, '#ffde00') + star(41, 29, 3, '#ffde00') + star(46, 36, 3, '#ffde00') + star(46, 45, 3, '#ffde00') + star(41, 51, 3, '#ffde00'),
};
function star(cx, cy, r, f) { return `<polygon fill="${f}" points="${[...Array(10)].map((_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .4 : r; return `${cx + q * Math.sin(a)},${cy - q * Math.cos(a)}`; }).join(' ')}"/>`; }
const TABLE = '<path d="M18 44h10v40h-8zM72 44h10l-2 40h-8z" fill="#a86f2d"/><rect x="6" y="32" width="88" height="14" rx="5" fill="#d99a4e"/><rect x="6" y="32" width="88" height="6" rx="3" fill="#ebb876"/>';
const LIGHT = '#ffd45e', BEAM = '#ffe9a8';
function lamp(kind) {
  const line = (d, w = 5) => `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return {
    desk: () => `<path d="M46 40L84 47L92 82H40z" fill="${BEAM}"/>` + rect(12, 82, 48, 8, NAVY) + line('M34 82L18 52L44 26') + `<circle cx="18" cy="52" r="5" fill="${RED}"/><circle cx="64" cy="43" r="8" fill="${LIGHT}"/><path d="M42 39C44 18 62 8 76 17S88 38 87 47z" fill="${RED}"/>`,
    street: () => `<path d="M36 90L47 52H65L88 90z" fill="#7d8899"/><path d="M57 56v7M59 68v8M61 81v8" stroke="#fff" stroke-width="3"/><path d="M46 20H74L92 90H30z" fill="${BEAM}" opacity=".6"/>` + line('M18 90V28C18 16 26 12 36 12H46') + rect(42, 7, 36, 10, NAVY) + `<path d="M46 17H74a14 7 0 0 1-28 0z" fill="${LIGHT}"/>`,
    car: () => `<path d="M24 60L2 48V84zM76 60L98 48V84z" fill="${BEAM}"/>` + rect(20, 72, 14, 16, '#3a4352') + rect(66, 72, 14, 16, '#3a4352') + `<path d="M30 24H70L80 48H20z" fill="${RED}"/><path d="M34 29H66L72 47H28z" fill="#cfe6fb"/>` + rect(14, 46, 72, 32, RED, 8) + rect(38, 60, 24, 9, '#a92c33', 3) + `<circle cx="26" cy="61" r="9" fill="#fff"/><circle cx="26" cy="61" r="6.5" fill="${LIGHT}"/><circle cx="74" cy="61" r="9" fill="#fff"/><circle cx="74" cy="61" r="6.5" fill="${LIGHT}"/>`,
    tower: () => `<path d="M54 26L98 10V44z" fill="${BEAM}"/><path d="M38 36H60L68 84H30z" fill="#fff" stroke="#aebfd6" stroke-width="2"/><path d="M36.3 46H61.7L64 60H34zM32 72H66L68 84H30z" fill="${RED}"/>` + rect(39, 18, 20, 16, LIGHT, 2, `stroke="${NAVY}" stroke-width="2.5"`) + rect(33, 33, 32, 5, NAVY, 2) + `<path d="M34 19L49 6L64 19z" fill="${NAVY}"/><path d="M8 86q7-7 14 0t14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#4a90d9" stroke-width="5" stroke-linecap="round"/>`,
  }[kind]();
}
const SPECIAL = {
  day: v => strip('day', +v), week: v => strip('week', +v), month: v => strip('month', +v), year: v => strip('year', +v), dots: v => dots(+v), ball, lamp,
  flag: v => `<clipPath id="fl"><rect x="8" y="24" width="84" height="52" rx="6"/></clipPath><g clip-path="url(#fl)">${FLAGS[v]}</g><rect x="8" y="24" width="84" height="52" rx="6" fill="none" stroke="#0002" stroke-width="1.5"/>`,
  cal: v => rect(14, 14, 72, 72, '#fff', 10, 'stroke="#aebfd6" stroke-width="3"') + `<path d="M14 38V24a10 10 0 0 1 10-10h52a10 10 0 0 1 10 10v14z" fill="${RED}"/>` + text(v, 50, 70, 26, NAVY),
  num: v => rect(6, 28, 88, 44, NAVY, 10) + text(v, 50, 61, 32),
  // 字 / 汉字: a practice square with the character 字 drawn from its strokes
  han: () => rect(14, 14, 72, 72, '#fff', 6, `stroke="${NAVY}" stroke-width="3"`) + `<path d="M50 14V86M14 50H86" stroke="#aebfd6" stroke-width="1.5" stroke-dasharray="4 3"/><g transform="translate(20 73.5) scale(.0586 -.0586)">${JSON.parse(fs.readFileSync(path.join(root, 'data/strokes/字.json'))).strokes.map(d => `<path d="${d}" fill="#1b1d22"/>`).join('')}</g>`,
  shinto: () => emoji('red-paper-lantern', 4, 30, 40) + emoji('classical-building', 32, 14, 66), // Beijing
  sports: () => emoji('soccer-ball', 6, 8, 44) + emoji('basketball', 50, 8, 44) + emoji('tennis', 28, 48, 44),
  desk: v => ({
    table: () => TABLE,
    set: () => `<g transform="translate(0 16) scale(.68)">${TABLE}</g>` + emoji('chair', 50, 30, 52),
    class: () => rect(10, 12, 80, 44, '#2f6b4f', 4, 'stroke="#b07c33" stroke-width="4"') + `<path d="M24 28h34M24 40h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + emoji('chair', 14, 58, 32) + emoji('chair', 54, 58, 32),
  })[v](),
};
function draw(spec) {
  const m = spec.match(/^([a-z]+)(?::(.+))?$/);
  if (m && SPECIAL[m[1]]) return SPECIAL[m[1]](m[2]);
  if (spec.includes('|')) {
    const p = spec.split('|');
    if (p.length === 2) return emoji(p[0], 0, 12, 56) + emoji(p[1], 44, 32, 56);
    return emoji(p[0], 0, 6, 52) + emoji(p[1], 48, 6, 52) + emoji(p[2], 27, 48, 48);
  }
  const [a, b] = spec.split('+');
  return b ? emoji(a, 2, 2, 78) + emoji(b, 58, 58, 40) : emoji(a, 6, 6, 88);
}
(async () => {
  const bad = []; // report every wrong emoji name at once
  for (const s of ALL) try { draw(s); } catch (e) { bad.push(s + ' (' + e.message + ')'); }
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const words = JSON.parse(fs.readFileSync(path.join(root, 'data/words.json'))), have = new Set(words.map(w => w.s));
  for (const k of Object.keys(PICS)) if (!have.has(k)) console.log('not a word in the app:', k);
  const out = path.join(root, 'img/pics'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const name = s => s.replace(/:-/g, '_minus').replace(/[^a-zA-Z0-9]+/g, '_');
  const specs = [...new Set(ALL)];
  const b = await chromium.launch(), pg = await b.newPage();
  for (const s of specs) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100" width="240" height="240">${draw(s)}</svg>`;
    const data = await pg.evaluate(async svg => {
      const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode();
      const c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86);
    }, svg);
    fs.writeFileSync(path.join(out, name(s) + '.webp'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await b.close();
  const map = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, name(v)]));
  fs.writeFileSync(path.join(root, 'data/pictures.json'), JSON.stringify({ words: map(PICS), topics: map(COVERS), heads: map(HEADS), fam: map(FAM) }));
  console.log(specs.length, 'pictures;', words.filter(w => PICS[w.s]).length, 'of', words.length, 'words. Without:', words.filter(w => !PICS[w.s]).map(w => w.s).join(' '));
})();
