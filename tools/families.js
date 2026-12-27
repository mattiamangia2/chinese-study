/* Word families: one character and the words built with it -> data/families.json
   Usage: node tools/families.js, then tools/pictures.js and tools/strokes.py for new pictures and characters.

   F(character, meaning, picture, words), one word per line:
     word: pieces = meaning | picture | why the pieces make the word
   Pieces are the other parts of the word with their meaning; the family character itself is filled in.
   The picture is written like in tools/pictures.js. Leave it empty to use the word's own picture from there.
   Pinyin and traditional characters come from data/dict.json (or P and T below when the dictionary is not what we want).
   Words from data/words.json with the same character, but not listed here, show up in the app by themselves. */
const fs = require('fs'), path = require('path');
const FAMILIES = [], F = (c, e, pic, text) => FAMILIES.push({ c, e, pic, text });

F('灯', 'light, lamp', 'light-bulb', `
台灯: 台 stand = desk lamp | lamp:desk | A light on a stand, for your desk.
路灯: 路 road = streetlight | lamp:street | The light along the road.
车灯: 车 vehicle = car light | lamp:car | The lights at the front of a car.
红绿灯: 红绿 red + green = traffic light | vertical-traffic-light | A light that turns red and green.
灯塔: 塔 tower = lighthouse | lamp:tower | A tower with a light for ships.
灯笼: 笼 cage, basket = lantern | red-paper-lantern | A light inside a paper "cage".`);
F('车', 'vehicle', 'automobile', `
火车: 火 fire = train | | The first trains burned coal: a fire vehicle.
汽车: 汽 steam, gas = car | sport-utility-vehicle | A vehicle with an engine. 汽油 is petrol.
出租车: 出租 rent out = taxi | | A car you rent for one ride.
公交车: 公交 public transport = bus | bus | The vehicle everybody shares.
自行车: 自行 by oneself = bicycle | bicycle | You move it by yourself, with no engine.
车站: 站 stop, stand = station, bus stop | bus-stop | The place where vehicles stop.`);
F('电', 'electricity', 'high-voltage', `
电话: 话 speech = telephone | | Speech that travels by electricity.
电脑: 脑 brain = computer | | An electric brain.
电视: 视 look at = television | | You look at it, and it runs on electricity.
电影: 影 shadow = film | | Electric shadows on a screen.
电梯: 梯 ladder, stairs = lift, elevator | elevator | Stairs that move by electricity.
电池: 池 pool = battery | battery | A small pool of electricity.`);
F('机', 'machine', 'gear', `
飞机: 飞 fly = plane | | A machine that flies.
手机: 手 hand = mobile phone | | The machine in your hand.
相机: 相 photo, image = camera | camera | A machine for photos (照相 = take a photo).
耳机: 耳 ear = headphones | headphone | A machine for your ears.
机场: 场 open field = airport | | The field where the planes (飞机) land.
司机: 司 be in charge of = driver | man+automobile | The person in charge of the machine.`);
F('店', 'shop', 'convenience-store', `
书店: 书 book = bookshop | books\\|convenience-store | A shop full of books.
花店: 花 flower = flower shop | bouquet\\|convenience-store | A shop that sells flowers.
饭店: 饭 meal = restaurant | | The shop where you buy a meal. It can also be a hotel.
酒店: 酒 alcohol = hotel | hotel | Old inns sold wine and rented rooms.
商店: 商 trade = shop, store | | The general word for a place that trades.
咖啡店: 咖啡 coffee = coffee shop | hot-beverage\\|convenience-store | A shop for coffee.`);
F('学', 'study, learn', 'student+open-book', `
学生: 生 person who studies = student | | A person who learns. 医生 (doctor) ends the same way.
学校: 校 school = school | | The place where you study.
同学: 同 same = classmate | | Someone who studies in the same place as you.
大学: 大 big = university | | The "big" school, after high school.
数学: 数 number = maths | input-numbers+plus | The study of numbers.
学费: 费 fee = tuition fee | graduation-cap+money-bag | The fee you pay to study.`);
F('饭', 'meal, cooked rice', 'steaming-bowl', `
早饭: 早 early = breakfast | | The early meal.
午饭: 午 noon = lunch | bento-box | The meal at noon.
晚饭: 晚 late, evening = dinner | spaghetti | The evening meal.
米饭: 米 rice grain = cooked rice | | Rice grains, cooked and ready to eat.
炒饭: 炒 stir-fry = fried rice | curry-rice | Cooked rice, fried again in the wok.
做饭: 做 make = cook | | To make a meal.`);
F('水', 'water', 'droplet', `
水果: 果 fruit = fruit | | Fruit full of water.
水杯: 杯 cup = water glass | tumbler-glass | A cup for water.
开水: 开 boil (also: open) = boiled water | teapot | Water that has boiled. In China people drink it hot.
汽水: 汽 gas, steam = fizzy drink | cup-with-straw | Water with gas in it.
香水: 香 smells good = perfume | lotion-bottle+cherry-blossom | Water that smells good.
口水: 口 mouth = saliva | drooling-face | The water in your mouth.`);
F('雨', 'rain', 'cloud-with-rain', `
下雨: 下 fall, go down = to rain | | The rain comes down.
大雨: 大 big = heavy rain | | Chinese says "big rain".
小雨: 小 small = light rain | | Chinese says "small rain".
暴雨: 暴 violent = rainstorm | | Rain that hits hard.
雨伞: 伞 umbrella = umbrella | umbrella | The umbrella for the rain. 伞 alone also works.
雨衣: 衣 clothes = raincoat | coat+droplet | Clothes for the rain.`);
F('手', 'hand', 'raised-hand', `
手机: 机 machine = mobile phone | | The machine in your hand.
手表: 表 watch, meter = watch | | The watch you wear near your hand.
手套: 套 cover = gloves | gloves | Covers for your hands.
洗手: 洗 wash = wash your hands | soap+raised-hand | The verb goes first, then the hands.
握手: 握 hold, grip = shake hands | handshake | You hold the other person's hand.
歌手: 歌 song = singer | singer | 手 can also mean a person good at something.`);
F('花', 'flower', 'hibiscus', `
花园: 园 garden = garden | sunflower\\|tulip | A garden with flowers.
花瓶: 瓶 bottle, vase = vase | amphora+tulip | A bottle for flowers.
花茶: 茶 tea = flower tea | teacup-without-handle+blossom | Tea made with flowers, like jasmine.
花生: 生 grow, be born = peanut | peanuts | The peanut grows from a flower that bends into the soil.
雪花: 雪 snow = snowflake | snowflake | A flower made of snow.
爆米花: 爆 burst, 米 grain = popcorn | popcorn | The grain bursts and opens like a flower.`);
F('火', 'fire', 'fire', `
火车: 车 vehicle = train | | The first trains burned coal.
火锅: 锅 pot = hotpot | | A pot that cooks on the fire at your table.
火山: 山 mountain = volcano | volcano | A mountain with fire inside.
火箭: 箭 arrow = rocket | rocket | An arrow that flies with fire.
火鸡: 鸡 chicken = turkey | turkey | A "chicken" with a head as red as fire.
火腿: 腿 leg = ham | meat-on-bone | The leg of the pig, cured until it is red like fire.`);
F('牛', 'cow, ox', 'cow-face', `
牛奶: 奶 milk = milk | | Milk from the cow.
牛肉: 肉 meat = beef | cut-of-meat | Meat from the cow.
牛排: 排 row, slab = steak | cut-of-meat+fork-and-knife | A flat slab of beef.
水牛: 水 water = water buffalo | water-buffalo | The "cow" that loves water.
蜗牛: 蜗 snail = snail | snail | It has two little horns, like a cow.
牛仔: 仔 young man = cowboy | cowboy-hat-face | Cow + boy, the same as in English.`);
F('天', 'day, sky', 'sun-with-face', `
今天: 今 now, this = today | | This day.
明天: 明 bright, next = tomorrow | | The next day, when it gets bright again.
天气: 气 air = weather | | The air in the sky.
春天: 春 spring = spring | cherry-blossom | The spring days.
夏天: 夏 summer = summer | beach-with-umbrella | The summer days.
冬天: 冬 winter = winter | snowman | The winter days.`);
F('门', 'door', 'door', `
出门: 出 go out = leave the house | | You go out of the door.
开门: 开 open = open the door | door+unlocked | Shops also use it to say "we are open".
敲门: 敲 knock = knock on the door | door+raised-fist | You knock, then you wait.
门口: 口 mouth, opening = doorway | door+round-pushpin | The "mouth" of the door.
门票: 票 ticket = entrance ticket | admission-tickets | The ticket that gets you through the door.
热门: 热 hot = popular | fire+chart-increasing | A "hot door": everybody wants to go in.`);
F('球', 'ball', 'sports:mix', `
足球: 足 foot = football | soccer-ball | The ball you play with your feet.
篮球: 篮 basket = basketball | basketball | Same logic as in English.
网球: 网 net = tennis | tennis | The ball goes over a net.
羽毛球: 羽毛 feather = badminton | badminton | The "ball" is made of feathers.
气球: 气 air, gas = balloon | balloon | A ball full of air.
地球: 地 ground, earth = the Earth | globe-showing-europe-africa | The ball we live on.`);
F('肉', 'meat', 'meat-on-bone', `
牛肉: 牛 cow = beef | cow-face+cut-of-meat | Animal + meat. Chinese has no separate word like "beef".
猪肉: 猪 pig = pork | pig-face+bacon | Pig meat. In China 肉 alone usually means pork.
鸡肉: 鸡 chicken = chicken (meat) | chicken+poultry-leg | Chicken meat.
羊肉: 羊 sheep, goat = lamb, mutton | ewe+cut-of-meat | Sheep meat.
烤肉: 烤 roast, grill = barbecue | fire+meat-on-bone | Meat on the grill.
肌肉: 肌 muscle = muscle | flexed-biceps | The "meat" of your own body.`);
F('果', 'fruit', 'red-apple', `
水果: 水 water = fruit | | Fruit full of water.
苹果: 苹 (only used for apple) = apple | | 苹 has no use alone, so learn the two together.
芒果: 芒 (sounds like "mang") = mango | | 芒 copies the sound of "mango".
果汁: 汁 juice = fruit juice | | The juice of the fruit.
糖果: 糖 sugar = sweets, candy | candy | Sugar as small as a fruit.
坚果: 坚 hard = nuts | chestnut | Fruit with a hard shell.`);
F('院', 'public building, courtyard', 'classical-building', `
医院: 医 medicine, cure = hospital | | The building where they cure you.
电影院: 电影 film = cinema | | The building for films.
学院: 学 study = college | | A building where you study.
法院: 法 law = court | | The building of the law.
住院: 住 live, stay = be in hospital | | You stay in the hospital (医院).
出院: 出 go out = leave the hospital | | You go out of the hospital.`);
F('人', 'person', 'bust-in-silhouette', `
家人: 家 home, family = family member | | The people of your home.
老人: 老 old = old person | old-man\\|old-woman | An old person.
客人: 客 guest = guest | bellhop-bell+waving-hand | The person who visits you.
工人: 工 work = worker | construction-worker | A person who works with their hands.
机器人: 机器 machine = robot | robot | A person made of machine parts.
雪人: 雪 snow = snowman | snowman-without-snow | A person made of snow.`);
F('心', 'heart', 'red-heart', `
小心: 小 small = be careful | | Make your heart small and pay attention.
开心: 开 open = happy | grinning-face-with-smiling-eyes | Your heart is open.
担心: 担 carry = worry | worried-face | You carry something heavy in your heart.
伤心: 伤 wound = sad | broken-heart | A wounded heart.
点心: 点 touch lightly = snack, dim sum | dumpling | A small bite that touches the heart.
中心: 中 middle = centre | bullseye | The heart in the middle.`);
F('书', 'book', 'closed-book', `
读书: 读 read = read, study | | To read books, and also to go to school.
书包: 包 bag = school bag | backpack | The bag for your books.
书架: 架 shelf, rack = bookshelf | books+up-arrow | The rack where the books stand.
书桌: 桌 table = desk | desk:table | The table where you read and write.
书店: 店 shop = bookshop | books\\|convenience-store | A shop full of books.
证书: 证 proof = certificate | scroll+check-mark-button | A paper that proves something, like an HSK exam.`);
F('家', 'home, family', 'house-with-garden', `
回家: 回 return = go home | | You return to your home.
搬家: 搬 move, carry = move house | house+delivery-truck | You carry your home somewhere else.
家具: 具 tool, equipment = furniture | couch-and-lamp | The equipment of your home.
大家: 大 big = everybody | busts-in-silhouette+globe-showing-europe-africa | One big family.
画家: 画 paint = painter | artist | 家 also marks an expert in something.
国家: 国 country = country | world-map+house | The home of a whole people.`);
F('上', 'up; go to', 'ball:above', `
上班: 班 work shift = go to work | | You go to your shift.
上课: 课 lesson = go to class | | You go to the lesson.
上学: 学 study = go to school | | You go to study.
上网: 网 net = go online | globe-with-meridians+laptop | You go on the net.
楼上: 楼 floor, building = upstairs | office-building+up-arrow | After a place, 上 means "above".
早上: 早 early = morning | | The early part of the day.`);
F('下', 'down; finish', 'ball:below', `
下班: 班 work shift = finish work | | The shift is over. The opposite of 上班.
下课: 课 lesson = finish class | | The lesson is over. The opposite of 上课.
下雨: 雨 rain = to rain | | The rain comes down.
下雪: 雪 snow = to snow | | The snow comes down.
楼下: 楼 floor, building = downstairs | office-building+down-arrow | After a place, 下 means "below".
下午: 午 noon = afternoon | | The time after noon.`);

// syllable by syllable, where the dictionary is missing the word or gives another reading
const P = { 咖啡店: 'ka1 fei1 dian4', 水杯: 'shui3 bei1', 花茶: 'hua1 cha2' }, T = { 出租车: '出租車', 咖啡店: '咖啡店', 水杯: '水杯', 花茶: '花茶' };
const HEAD = { 灯: 'deng1', 车: 'che1', 电: 'dian4', 机: 'ji1', 店: 'dian4', 学: 'xue2', 饭: 'fan4', 水: 'shui3', 雨: 'yu3', 手: 'shou3', 花: 'hua1', 火: 'huo3', 牛: 'niu2', 天: 'tian1', 门: 'men2', 球: 'qiu2',
  肉: 'rou4', 果: 'guo3', 院: 'yuan4', 人: 'ren2', 心: 'xin1', 书: 'shu1', 家: 'jia1', 上: 'shang4', 下: 'xia4' };

function parse() {
  return FAMILIES.map(({ c, e, pic, text }) => ({
    c, e, pic, words: text.trim().split('\n').map(line => {
      const [head, spec, why] = line.split(/(?<!\\)\|/).map(x => x.trim().replace(/\\\|/g, '|'));
      const m = head.match(/^(\S+): (.+) = (.+)$/); if (!m) throw new Error('cannot read: ' + line);
      const [, s, pieces, en] = m, gloss = {};
      pieces.split(/, (?=[㐀-鿿])/).forEach(p => { const g = p.match(/^([㐀-鿿]+) (.+)$/); gloss[g[1]] = g[2].replace(' + ', ' and '); });
      // cut the word into its pieces, in order
      const parts = []; let rest = s;
      while (rest) {
        const k = rest.startsWith(c) ? c : Object.keys(gloss).find(g => rest.startsWith(g));
        if (!k) throw new Error('no piece for ' + rest + ' in ' + s);
        parts.push(k === c ? { n: c.length } : { n: k.length, e: gloss[k] }); rest = rest.slice(k.length);
      }
      if (parts.filter(p => !p.e).length !== 1) throw new Error(c + ' should be in ' + s + ' once');
      return { s, e: en, parts, why, spec };
    }),
  }));
}
module.exports = { parse };

if (require.main === module) {
  const root = path.join(__dirname, '..'), read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f)));
  const dict = read('dict.json'), own = new Map(read('words.json').map(w => [w.s, w])), missing = [];
  const out = parse().map(f => ({
    c: f.c, t: dict.find(d => d[0] === f.c && d[2] === HEAD[f.c])[1], p: HEAD[f.c], e: f.e,
    words: f.words.map(w => {
      const d = dict.find(x => x[0] === w.s);
      if (!d && !P[w.s]) { missing.push(w.s); return w; }
      const p = P[w.s] || d[2].toLowerCase(), t = T[w.s] || (own.get(w.s) || {}).t || d[1];
      if (p.split(' ').length !== w.s.length || t.length !== w.s.length) throw new Error('pinyin or traditional does not fit ' + w.s);
      return { s: w.s, t, p, e: w.e, parts: w.parts, why: w.why };
    }),
  }));
  if (missing.length) { console.error('Not in the dictionary, add to P and T:', missing.join(' ')); process.exit(1); }
  fs.writeFileSync(path.join(root, 'data/families.json'), JSON.stringify(out));
  const n = out.flatMap(f => f.words.map(w => w.s));
  console.log(out.length, 'families,', new Set(n).size, 'words,', new Set(n.filter(s => own.has(s))).size, 'already in the word list');
}
