import type { Episode, Flags } from './episodes.ts'
/** 第七到第十四集。这几集里的选择会被记住，后面演什么、怎么收场，跟着变 */
const bits = (f: Flags) => 'rails:' + (f.has('court') ? '0' : '1') + (f.has('media') ? '0' : '1') + (f.has('emer') ? '010' : '111')
const broke = (f: Flags) => ['court', 'media', 'emer'].filter(k => f.has(k)).length

export const MORE: Episode[] = [
  { id: 'ep7', no: 7, title: '一万个人为什么推不翻一个人', sub: '革命总是突然来的，连参加的人都没料到', ground: '#1a2438', cover: '一万个人\n推不翻\n一个人？', dark: true, hook: '你在等\n第几个人？', short: [['a', 0, 5]], lit: ['collective-action', 'revolution', 'propaganda', 'resource-curse', 'modernization', 'democratization'], segs: [
    { id: 'a', title: '每个人心里有个数', beats: [
      { form: 'square:0', cut: true, cam: { x: 0, z: -43, y: 24, dist: 26, az: 0.35, el: 0.16, fov: 26 }, camDur: 0.01, vo: '楼上这个人，全城没几个人喜欢他。', pause: 0.4, labels: [['ruler', '楼上']] },
      { cam: { x: 0, z: -14, dist: 240, az: 0, el: 0.72 }, vo: '楼下有一万个人。大家一起往前走一步，他就得下台。可二十年了，没有人动。', pause: 0.6, stat: ['1 : 10000', '他和你们', '一万个人'] },
      { cam: { x: 8, z: 21, y: 1, dist: 24, az: -0.3, el: 0.24, fov: 26 }, vo: '因为每个人都在看别人。一个人上街，会被抓走。一万个人上街，抓不过来。', pause: 0.4, you: true, card: ['collective-action', '一个人上街'], lit: ['collective-action'] },
      { cam: { x: 5, z: 18, y: 1, dist: 44, az: 0.2, el: 0.42, fov: 26 }, vo: '所以每个人心里都有个数：外面有多少人了，我才敢去。有人是十个，有人是一千个。极少数的人，是零。', pause: 0.5, labels: [['n10', '十个'], ['n1000', '一千个'], ['n0', '是零']] },
      { vo: '1978 年，社会学家格兰诺维特给它起了个名字，叫门槛。', pause: 0.5, cam: { x: 5, z: 16, dist: 76, az: 0.1, el: 0.6 }, big: [['门槛', '叫门槛']] },
      { form: 'square:3', dur: 2, cam: { x: 5, z: 17, y: 1, dist: 34, az: -0.1, el: 0.36, fov: 26 }, vo: '今天傍晚，有三个人站到广场中间，点起了灯。你的门槛，正好是三。', pause: 0.4, you: true },
    ], choice: { ask: '外面有三个人了。你去吗？', def: 0, opts: [{ t: '去', to: 'b1', set: 'go' }, { t: '再等等', to: 'b2', set: 'wait' }] } },
    { id: 'b1', next: 'c', beats: [
      { form: 'square:4', dur: 1.6, cam: { x: 7, z: 19, y: 1, dist: 26, az: -0.3, el: 0.3, fov: 26 }, vo: '你出了门。你是第四个。', pause: 0.5, you: true },
      { form: 'square:all', dur: 6.4, dye: [6, 18], spread: 0.62, cam: { x: 0, z: -12, dist: 240, az: 0.05, el: 0.78 }, camDur: 5, vo: '有个人一直在等第四个人，他也出门了。然后是第五个，第十个，第一千个。', pause: 1.4 },
      { cam: { x: -4, z: -28, y: 12, dist: 88, az: 1.92, el: 0.34 }, vo: '天黑的时候，广场亮了。没有谁通知过谁。', pause: 0.8, labels: [['ruler', 0.8]] }] },
    { id: 'b2', next: 'c', beats: [
      { cam: { x: 8, z: 20, y: 1, dist: 22, az: 0.3, el: 0.24, fov: 26 }, vo: '你把窗帘拉上了。有个人在等第四个人。他等到天黑，也睡了。', pause: 0.5, you: true },
      { form: 'square:0', dur: 2, cam: { x: 0, z: -4, dist: 214, az: 0, el: 0.76 }, vo: '第二天报纸上说，昨晚有三个人扰乱秩序。广场上，像什么都没有发生过。', pause: 1 }] },
    { id: 'c', title: '只差一个人', beats: [
      { form: 'squares:0', dur: 3.4, cam: { x: 0, z: 4, dist: 214, az: 0, el: 0.86 }, vo: '格兰诺维特算过一笔账。左边一百个人，门槛从零、一、二，一直排到九十九。', pause: 0.3, labels: [['l', '门槛从零']] },
      { cam: { x: 24, z: 10, dist: 118, az: 0.14, el: 0.7 }, vo: '右边也是一百个人，只把那个“一”换成了“二”。', pause: 0.5, labels: [['r', '右边'], ['gap', '换成了']] },
      { form: 'squares:done', dur: 5, dye: [-56, 24], spread: 0.66, cam: { x: -20, z: 6, dist: 160, az: -0.12, el: 0.82 }, vo: '左边，零带动一，一带动二，最后全上街了。', pause: 1 },
      { cam: { x: 18, z: 20, y: 2, dist: 58, az: 0.3, el: 0.42 }, vo: '右边，零一个人站在那儿。没有人是一。', pause: 0.8, labels: [['gap', '没有人是一']] },
      { cam: { x: 0, z: 4, dist: 220, az: 0, el: 0.88 }, vo: '两群人心里想的，几乎一模一样。所以革命总是突然来的，连参加的人自己都没料到。', pause: 0.6, card: ['revolution', '所以革命'], lit: ['revolution'] },
      { form: 'leipzig', dur: 3.6, cam: { x: 0, z: 0, dist: 236, az: 0.1, el: 0.84 }, vo: '1989 年 10 月 9 日，东德的莱比锡。八千名军警守在城里，医院连血浆都备好了。', pause: 0.4, labels: [['police', '军警']] },
      { cam: { x: 0, z: 46, y: 1, dist: 60, az: 0.5, el: 0.36 }, vo: '那天晚上，七万人拿着蜡烛，绕着老城走。没有人开枪。', pause: 0.6, stat: ['70000 人', '一星期前，是两万人', '七万人'] },
      { cam: { x: 0, z: 0, dist: 250, az: -0.15, el: 0.9 }, vo: '一个月以后，柏林墙开了。', pause: 0.8, stat: ['31 天', '从那个晚上，到柏林墙开', '柏林墙'] },
    ], choice: { ask: '换一边。你坐在楼上，最该防什么？', def: 1, right: 1, opts: [{ t: '防他们不满', to: 'e1' }, { t: '防他们互相看见', to: 'e2' }] } },
    { id: 'e1', next: 'f', beats: [{ form: 'square:0', dur: 3, cam: { x: 4, z: -28, y: 12, dist: 88, az: -1.92, el: 0.34 }, vo: '他们一直都不满。光是不满，推不动任何人。想想刚才那盏灯，是怎么传开的。', pause: 0.4 }] },
    { id: 'e2', next: 'f', beats: [{ form: 'square:0', dur: 3, cam: { x: 4, z: -28, y: 12, dist: 88, az: -1.92, el: 0.34 }, vo: '对。不满一直都有。危险的是，他们发现旁边的人也不满。', pause: 0.4 }] },
    { id: 'f', title: '楼上的办法', beats: [
      { form: 'cells', dur: 3.6, cam: { x: 0, z: 0, dist: 270, az: 0.1, el: 0.95 }, vo: '所以要把人隔开。每间屋子里放一个喇叭，反复告诉你：别人都很满意，就你一个人有意见。', pause: 0.4, labels: [['horn', '别人都']], card: ['propaganda', '反复告诉你'], lit: ['propaganda'] },
      { cam: { x: 7, z: 8, y: 2, dist: 46, az: 0.4, el: 0.62 }, vo: '你信不信，都没关系。你以为别人信，就够了。', pause: 0.8 },
      { form: 'oil', dur: 3.4, cam: { x: 0, z: -6, dist: 222, az: -0.1, el: 0.74 }, vo: '要是地底下还有石油，就更省事了。钱从井里来，不从你口袋里来。他用不着收你的税，也就用不着问你的意见。', pause: 0.5, links: [['oil', '钱从井里来'], ['pay', '不从你'], ['tax', '收你的税']], card: ['resource-curse', '也就用不着'], lit: ['resource-curse'] },
      { form: 'parliamentary', dur: 3.4, cam: { x: 0, z: -4, dist: 224, az: 0.1, el: 0.8 }, vo: '那是不是等大家都有钱了，民主自己就会来？学者争了六十多年。有一项研究查了一百多个国家：有钱不一定请得来民主，但民主来了以后，有钱的地方更留得住它。', pause: 0.5, card: ['modernization', '学者争了'], lit: ['modernization'] },
      { form: 'junta', dur: 3.4, cam: { x: 0, z: -8, dist: 208, az: -0.1, el: 0.72 }, vo: '而且，广场上的人赢了，也会回家。2011 年，埃及人用十八天赶走了总统。两年以后，军队又回来了。', pause: 0.5, stat: ['18 天', '赶走一个人', '十八天'], labels: [['generals', '军队又']] },
      { cam: { x: 0, z: 20, dist: 170, az: 0.1, el: 0.6 }, vo: '赶走一个人，是几天的事。换一套规矩，要很多年。', pause: 0.6, card: ['democratization', '换一套规矩'], lit: ['democratization'] },
    ], pick: { outs: ['z1', 'z2'], by: f => f.has('wait') ? 'z2' : 'z1' } },
    { id: 'z1', title: '第二个人', beats: [
      { form: 'square:4', dur: 3.4, cam: { x: 6, z: 18, y: 1, dist: 30, az: -0.2, el: 0.3, fov: 26 }, vo: '那天你出了门，不知道后面还有没有人。', pause: 0.5, you: true },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '所有的广场都是这样开始的。第一个人当然勇敢。可真正让事情变样的，是第二个人。', pause: 2.2, big: [['第二个人', '是第二个人']] }] },
    { id: 'z2', title: '第二个人', beats: [
      { form: 'square:3', dur: 3.4, cam: { x: 7, z: 19, y: 1, dist: 30, az: 0.2, el: 0.3, fov: 26 }, vo: '那天你没去。这不丢人，大多数人都在等。只是你要知道，也有人在等你。', pause: 0.6, you: true },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '一个广场亮不亮，往往不看第一个人，要看第二个人。', pause: 2.2, big: [['第二个人', '第二个人']] }] },
  ] },

  { id: 'ep8', no: 8, title: '民主是怎么被合法拆掉的', sub: '你刚刚当选，四周全是栏杆', ground: '#6f9ab8', cover: '民主怎么\n被合法\n拆掉', hook: '每一步都合法，\n最后没人\n拦得住他', short: [['a', 0, 3], ['b1', 0, 0], ['c', 0, 0]], lit: ['judicial-review', 'rule-of-law', 'press-freedom', 'emergency', 'civil-society', 'tyranny-majority'], segs: [
    { id: 'a', title: '你当选了', beats: [
      { form: 'rails:11111', cut: true, cam: { x: 0, z: 0, y: 7, dist: 24, az: 0.3, el: 0.16, fov: 26 }, camDur: 0.01, vo: '恭喜，你当选了。百分之五十二的人选了你。', pause: 0.5, you: true, stat: ['52%', '你赢了', '百分之五十二'] },
      { cam: { x: 0, z: -2, dist: 200, az: 0, el: 0.78 }, vo: '可你一抬头，四周全是栏杆。', pause: 0.5, you: true },
      { cam: { x: 0, z: -2, dist: 178, az: 0.16, el: 0.76 }, vo: '法院能说你违法。记者天天盯着你。民间团体会上街。反对党等着你出错。还有最高的一道：时间到了，你得走。', pause: 0.5, labels: [['court', '法院能'], ['media', '记者天天'], ['civil', '民间团体'], ['opp', '反对党'], ['term', '时间到了']], card: ['civil-society', '民间团体'], lit: ['civil-society'] },
      { cam: { x: 0, z: -24, y: 4, dist: 86, az: 0.2, el: 0.44 }, vo: '你有件真心想办的事，给穷人盖房子。法案送上去，法院说违宪，退了回来。', pause: 0.4, labels: [['court', '法院说']], card: ['judicial-review', '法院说违宪'], lit: ['judicial-review'] },
    ], choice: { ask: '怎么办？', def: 0, opts: [{ t: '给法院多加几个自己人', to: 'b1', set: 'court' }, { t: '改法案，重新送', to: 'b2' , set: 'amend' }] } },
    { id: 'b1', next: 'c', beats: [
      { form: bits, dur: 2.4, dye: [0, -30], cam: { x: 0, z: -22, y: 2, dist: 110, az: -0.14, el: 0.52 }, vo: '法官从九个加到十五个，新来的六个全是你挑的。议会投了票，完全合法。', pause: 0.4, labels: [['court', '完全合法']] },
      { cam: { x: 0, z: -4, dist: 196, az: -0.1, el: 0.78 }, vo: '房子盖起来了，你的支持率涨了。1937 年，罗斯福也想过这一招，是他自己的党把他拦下的。', pause: 0.5 }] },
    { id: 'b2', next: 'c', beats: [{ cam: { x: 0, z: -14, y: 3, dist: 96, az: -0.3, el: 0.44 }, vo: '你改了三个月，房子少盖了一半。报纸笑你软弱。不过，那道栏杆还在。', pause: 0.6, labels: [['court', '那道栏杆']] }] },
    { id: 'c', title: '第二道栏杆', beats: [
      { cam: { x: 24, z: -10, y: 3, dist: 92, az: 0.5, el: 0.46 }, vo: '第二年，电视台查到你的内阁里有人受贿，连着播了三天。', pause: 0.4, labels: [['media', '电视台']], card: ['press-freedom', '电视台'], lit: ['press-freedom'] },
    ], choice: { ask: '怎么办？', def: 0, opts: [{ t: '让朋友把电视台买下来', to: 'd1', set: 'media' }, { t: '开记者会，把人交出去', to: 'd2', set: 'press' }] } },
    { id: 'd1', next: 'e', beats: [{ form: bits, dur: 2.4, dye: [30, -10], cam: { x: 20, z: -8, y: 2, dist: 112, az: 0.3, el: 0.54 }, vo: '你的朋友按市价买的，没有抓一个记者。主持人还是那几位，只是再也不提这件事了。', pause: 0.8, labels: [['media', '再也不提']] }] },
    { id: 'd2', next: 'e', beats: [{ cam: { x: 12, z: -4, y: 4, dist: 70, az: 0.5, el: 0.36 }, vo: '你站了两个小时，一直在出汗。部长辞职了，你的支持率掉了八个点。第二天，他们又开始查别的事。', pause: 0.6, you: true }] },
    { id: 'e', title: '紧急状态', beats: [
      { cam: { x: 0, z: 2, dist: 206, az: 0.1, el: 0.84 }, vo: '第三年，发了大水。你宣布进入紧急状态，不用经过议会，就能直接下命令。', pause: 0.3, card: ['emergency', '紧急状态'], lit: ['emergency'] },
      { cam: { x: 0, z: 0, y: 6, dist: 46, az: -0.4, el: 0.26, fov: 26 }, vo: '水退了。你发现，直接下命令，真痛快。', pause: 0.4, you: true },
    ], choice: { ask: '紧急权力到期了。', def: 0, opts: [{ t: '再延长一年', to: 'f1', set: 'emer' }, { t: '按时交回去', to: 'f2', set: 'back' }] } },
    { id: 'f1', beats: [
      { form: bits, dur: 2.8, dye: [0, 30], cam: { x: 0, z: 4, dist: 190, az: 0.16, el: 0.8 }, vo: '延了一年，又延了一年。集会要先批准。选举推迟到“条件成熟的时候”。', pause: 0.8, labels: [['civil', '集会'], ['term', '选举推迟']] }], pick: { outs: ['z0', 'z1', 'z2'], by: f => 'z' + (broke(f) === 0 ? 0 : broke(f) === 3 ? 2 : 1) } },
    { id: 'f2', beats: [{ cam: { x: 0, z: 0, y: 6, dist: 40, az: 0.3, el: 0.24, fov: 26 }, vo: '你签了字，把权力交回议会。办公室一下子安静了，每件事又得慢慢商量。', pause: 0.6, you: true }], pick: { outs: ['z0', 'z1', 'z2'], by: f => 'z' + (broke(f) === 0 ? 0 : broke(f) === 3 ? 2 : 1) } },
    { id: 'z0', title: '你输了选举', next: 'g', beats: [
      { form: 'rails:11111', cam: { x: 0, z: 0, dist: 170, az: -0.2, el: 0.7 }, vo: '四年到了，你输了选举。你收拾东西回家，路上有人冲你喊难听的话。', pause: 0.5, labels: [['term', '四年到了']] },
      { cam: { x: 0, z: 0, y: 5, dist: 60, az: 0.2, el: 0.4 }, vo: '可是没有人来抓你。这些栏杆以前拦着你，现在护着你。', pause: 0.8, you: true }] },
    { id: 'z1', title: '留下的缺口', next: 'g', beats: [
      { form: f => broke(f) % 3 ? bits(f) : 'rails:01111', cam: { x: 0, z: 0, dist: 176, az: 0.3, el: 0.62 }, vo: '栏杆上有了缺口。你自己没打算走出去。', pause: 0.5, you: true },
      { cam: { x: 0, z: 0, y: 5, dist: 70, az: -0.4, el: 0.4 }, vo: '可是四年以后，新总统搬了进来。他第一眼看见的，就是你留下的那个缺口。', pause: 0.8 }] },
    { id: 'z2', title: '没有人能说不', next: 'g', beats: [
      { form: 'rails:00000', dur: 2.6, cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.86 }, vo: '反对党还在，只是没人听得见他们说话了。再也没有人能对你说不。', pause: 0.6, labels: [['opp', '没人听得见']] },
      { cam: { x: 0, z: 0, y: 6, dist: 34, az: 0.35, el: 0.2, fov: 26 }, vo: '可也没有人能保证你下台以后平安。你不敢病，不敢老，不敢走。你把自己，也关在里面了。', pause: 1, you: true }] },
    { id: 'g', title: '哪一道', beats: [
      { form: 'rails:11111', dur: 3, cam: { x: 0, z: 0, dist: 216, az: 0.1, el: 0.84 }, vo: '哈佛的两位学者写过：冷战结束以后，民主大多不是被将军推翻的，是被选上来的人，一步一步拆掉的。', pause: 0.5, quote: ['大多数民主的崩溃，不是将军造成的，是民选政府自己造成的', '列维茨基、齐布拉特，2018，大意', '民主大多'], },
      { cam: { x: 0, z: 0, dist: 190, az: -0.15, el: 0.76 }, vo: '法治的意思是，法律也管得住写法律的人。哪怕他有多数人撑腰。', pause: 0.5, card: ['rule-of-law', '法治的意思'], lit: ['rule-of-law'] },
      { cam: { x: 0, z: 34, y: 2, dist: 80, az: 0.2, el: 0.4 }, vo: '因为多数是会换的。栏杆护着的，是哪天变成少数的你。', pause: 0.5, card: ['tyranny-majority', '因为多数'], lit: ['tyranny-majority'] },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '下次有人说，这道栏杆太碍事了。你就问他：拆了以后，拿什么拦住下一个人？', pause: 2.2, big: [['下一个人', '下一个人']] }] },
  ] },

  { id: 'ep9', no: 9, title: '为什么没有世界政府', sub: '一万个人分成九个国家，你是最小的那个', ground: '#1f4852', cover: '为什么\n没有\n世界政府', dark: true, vd: { a0: 1.15, a1: 1.2 }, hook: '有人打你的邻居，\n你帮不帮？', short: [['a', 0, 2], ['c', 0, 1]], lit: ['realism', 'geopolitics', 'balance-of-power', 'deterrence', 'liberal-institutionalism', 'collective-security', 'sanctions', 'hegemony', 'soft-power', 'thucydides-trap', 'constructivism', 'integration'], segs: [
    { id: 'a', title: '没有巨人', beats: [
      { form: 'leviathan', cut: true, cam: { x: 0, z: 0, dist: 385, az: 0, el: 1.1 }, camDur: 0.01, vo: '第一集里，一万个人把棍子交给了一个巨人。', pause: 0.3 },
      { form: 'states', dur: 4, cam: { x: 0, z: 0, dist: 236, az: 0.08, el: 0.88 }, vo: '这一次，把他们分成九个国家。国家和国家之间，没有巨人。出了事，没有警察可以叫。', pause: 0.5, card: ['realism', '没有巨人'], lit: ['realism'] },
      { cam: { x: -14, z: 14, y: 3, dist: 62, az: 0.3, el: 0.46 }, vo: '最小的这个，是你的。左边那个红国，光军队就比你全国的人多。你搬不了家。', pause: 0.4, labels: [['you', '是你的'], ['red', '红国']], you: true, card: ['geopolitics', '你搬不了'], lit: ['geopolitics'] },
    ], choice: { ask: '你怎么活下去？', def: 0, opts: [{ t: '找个大国结盟', to: 'b1', set: 'ally' }, { t: '造一件吓人的武器', to: 'b2', set: 'bomb' }, { t: '跟所有人做生意', to: 'b3', set: 'trade' }] } },
    { id: 'b1', next: 'c', beats: [
      { form: 'states:ally', dur: 2.4, cam: { x: 6, z: 2, dist: 206, az: -0.1, el: 0.8 }, vo: '你和另外三个小国，一起靠向蓝国。红国数了数人头，把军队往回撤了一点。这叫均势。', pause: 0.5, links: [['a1', '靠向蓝国'], ['a2', '靠向蓝国'], ['a3', '往回撤']], card: ['balance-of-power', '这叫均势'], lit: ['balance-of-power'] },
      { cam: { x: 20, z: 0, dist: 150, az: 0.2, el: 0.66 }, vo: '代价是，哪天蓝国要打仗，你也得去。', pause: 0.6 }] },
    { id: 'b2', next: 'c', beats: [
      { form: 'states:bomb', dur: 2.4, cam: { x: -14, z: 12, y: 5, dist: 80, az: 0.35, el: 0.4 }, vo: '你造出来了。红国不敢动你，因为动你太贵。这叫威慑。', pause: 0.4, card: ['deterrence', '这叫威慑'], lit: ['deterrence'], you: true },
      { cam: { x: 2, z: 4, dist: 170, az: -0.1, el: 0.64 }, vo: '麻烦在于，第二年，你的三个邻居也开始造了。', pause: 0.8 }] },
    { id: 'b3', next: 'c', beats: [
      { form: 'states:trade', dur: 2.6, cam: { x: 0, z: 4, dist: 200, az: 0.12, el: 0.8 }, vo: '你修了港口，跟八个国家都签了约。红国的工厂要用你的零件，打你，等于砸自己的锅。', pause: 0.4, card: ['liberal-institutionalism', '签了约'], lit: ['liberal-institutionalism'] },
      { cam: { x: -20, z: 8, dist: 110, az: -0.2, el: 0.6 }, vo: '只是有一天，红国也会拿这口锅来要挟你。', pause: 0.6 }] },
    { id: 'c', title: '红国动手了', beats: [
      { form: 'states:war', dur: 3.2, cam: { x: -40, z: 24, y: 2, dist: 116, az: 0.2, el: 0.6 }, vo: '第三年，红国的军队开进了黄国。', pause: 0.6, links: [['war', '开进']], labels: [['yellow', '黄国']] },
      { cam: { x: -4, z: 14, dist: 206, az: 0.05, el: 0.8 }, vo: '黄国跟你没有同盟，也没有多少生意。它在给每一个国家打电话。', pause: 0.5, links: [['war', 0.2], ['wblue', '每一个'], ['wplum', '每一个'], ['wrust', '国家打']] },
    ], choice: { ask: '电话打到你这儿了。', def: 2, opts: [{ t: '大家一起出兵', to: 'd1', set: 'army' }, { t: '断掉红国的生意', to: 'd2', set: 'cut' }, { t: '看看再说', to: 'd3', set: 'watch' }] } },
    { id: 'd1', next: 'e', beats: [
      { cam: { x: -20, z: 30, y: 2, dist: 110, az: -0.3, el: 0.5 }, vo: '1990 年，伊拉克吞掉科威特，后来就是这么办的：三十多个国家出兵，六个星期，把它打了回去。这叫集体安全。', pause: 0.5, card: ['collective-security', '这叫集体'], lit: ['collective-security'] },
      { cam: { x: 0, z: 0, dist: 220, az: 0, el: 0.86 }, vo: '它管用过，只是不常有。五个常任理事国里有一个说不，就办不成。', pause: 0.6 }] },
    { id: 'd2', next: 'e', beats: [
      { cam: { x: -48, z: 0, y: 3, dist: 100, az: 0.4, el: 0.5 }, vo: '红国的工厂停了一半，银行卡在国外刷不出钱。可它没有停下来，它去找了别的买家。', pause: 0.4, card: ['sanctions', '银行卡'], lit: ['sanctions'] },
      { cam: { x: -10, z: 6, dist: 180, az: 0, el: 0.76 }, vo: '制裁像一根慢慢收紧的绳子。拉绳子的手，也会勒出印子。', pause: 0.6 }] },
    { id: 'd3', next: 'e', beats: [{ form: 'states:war2', dur: 3, cam: { x: -26, z: 22, y: 2, dist: 118, az: 0.1, el: 0.56 }, vo: '你说，这事很复杂。另外几个国家也这么说。后来就没有黄国了。红国的边界，离你又近了一百公里。', pause: 0.8, labels: [['yellow', '后来就']] }] },
    { id: 'e', title: '谁来当老大', beats: [
      { form: 'states:hege', dur: 3, cam: { x: 16, z: 0, dist: 212, az: -0.12, el: 0.78 }, vo: '那要是有一个国家特别强，强到没人敢动手呢？这叫霸权。它护着航线，也定着规矩。', pause: 0.4, labels: [['blue', '这叫霸权']], card: ['hegemony', '这叫霸权'], lit: ['hegemony'] },
      { cam: { x: 52, z: -8, y: 10, dist: 84, az: 0.4, el: 0.42 }, vo: '最省力的办法，是让别人自己想变成你：看你的电影，学你的话，去你那儿念书。这叫软实力。', pause: 0.4, card: ['soft-power', '看你的电影'], lit: ['soft-power'] },
      { cam: { x: 0, z: 0, dist: 218, az: 0.1, el: 0.84 }, vo: '可是老二会长大。修昔底德写过，雅典越来越强，斯巴达越来越怕，仗就躲不开了。', pause: 0.4, labels: [['red', '老二']], card: ['thucydides-trap', '修昔底德'], lit: ['thucydides-trap'] },
      { cam: { x: 0, z: 2, dist: 230, az: 0, el: 0.88 }, vo: '哈佛有人数过十六次这样的交接，十二次打了起来。也就是说，有四次没有。', pause: 0.6, stat: ['16 次里有 4 次', '没有打起来', '有四次'] },
    ], next: 'f' },
    { id: 'f', title: '敌人还是朋友', beats: [
      { form: 'states', dur: 2, cam: { x: 0, z: 0, dist: 196, az: -0.16, el: 0.72 }, vo: '没打起来的那几次，靠的是什么？温特注意到一件怪事：五百件英国核武器，还没有五件朝鲜核武器让美国紧张。', pause: 0.4, quote: ['五百件英国核武器，还没有五件朝鲜核武器让美国紧张', '温特，1995，大意', '五百件英国'] },
      { cam: { x: 0, z: 0, dist: 180, az: 0.1, el: 0.7 }, vo: '炸弹是一样的。不一样的，是把对方当朋友，还是当敌人。这是两国一天一天处出来的。', pause: 0.5, card: ['constructivism', '不一样的'], lit: ['constructivism'] },
      { form: 'states:eu', dur: 3, cam: { x: 5, z: -7, y: 2, dist: 98, az: 0.2, el: 0.58 }, vo: '法国和德国，七十年里打了三次。1951 年，他们签了约，把煤和钢交给一个机构一起管。那是造枪炮用的东西。', pause: 0.4, labels: [['fr', '法国'], ['de', '德国'], ['coal', '煤和钢']], card: ['integration', '交给一个机构'], lit: ['integration'] },
      { cam: { x: 10, z: -4, dist: 160, az: -0.1, el: 0.74 }, vo: '后来，它长成了欧盟。今天谁说这两国要打仗，没有人信。', pause: 0.6 },
    ], pick: { outs: ['z1', 'z2'], by: f => f.has('watch') ? 'z2' : 'z1' } },
    { id: 'z1', title: '轮到你的时候', next: 'g', beats: [
      { form: 'states', dur: 2, cam: { x: -13, z: 14, y: 3, dist: 70, az: -0.2, el: 0.44 }, vo: '第四年，有人在你的边境上集结军队。你拿起电话，对面说：上次黄国出事，你来了。我们也来。', pause: 0.8, you: true }] },
    { id: 'z2', title: '轮到你的时候', next: 'g', beats: [
      { form: 'states:war2', dur: 2, cam: { x: -14, z: 12, y: 2, dist: 72, az: 0.3, el: 0.4 }, vo: '第四年，红国的军队到了你的边境。你给每一个国家打电话。他们说，这事很复杂。', pause: 1, links: [['war', '到了']], labels: [['you', '你的边境']], you: true }] },
    { id: 'g', title: '谁先放下', beats: [
      { form: 'nature', dur: 4, cam: { x: -8, z: 30, y: 1, dist: 40, az: 0.4, el: 0.3 }, vo: '没有巨人的地方，一直就是这样。第一集问过你：手里的棍子，是放下，还是攥紧？', pause: 0.5, you: true },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '国家之间，这道题到今天也没有答案。能做的，是让先放下的那一个，不吃亏。', pause: 2.2, big: [['谁先放下', '先放下']] }] },
  ] },

  { id: 'ep10', no: 10, title: '凭什么听它的', sub: '一个人抬起手，一万个人停了下来', ground: '#1f6b50', cover: '凭什么\n听它的', dark: true, hook: '一个人抬手，\n一万个人\n为什么停？', short: [['a', 0, 1], ['b2', 0, 0], ['c', 0, 1]], lit: ['legitimacy', 'violence-monopoly', 'weber', 'bureaucracy', 'state', 'state-capacity', 'sovereignty'], segs: [
    { id: 'a', title: '你为什么停', beats: [
      { form: 'road', cut: true, cam: { x: 0, z: -29.6, y: 1.1, dist: 19, az: 0.7, el: 0.14, fov: 26 }, camDur: 0.01, vo: '一个穿制服的人抬起手，你停下了。', pause: 0.5, you: true, labels: [['officer', '穿制服']] },
      { cam: { x: 0, z: 12, dist: 232, az: 0.1, el: 0.84 }, vo: '你后面有一万个人，也停下了。他只有一个人，手里什么都没有。', pause: 0.6, stat: ['1 : 10000', '他抬了一下手', '一万个人'] },
    ], choice: { ask: '你为什么停？', def: 1, opts: [{ t: '怕被罚', to: 'b1', set: 'fear' }, { t: '他有这个权', to: 'b2', set: 'right' }, { t: '大家都停了', to: 'b3', set: 'herd' }] } },
    { id: 'b1', next: 'c', beats: [{ cam: { x: 0, z: -20, y: 1, dist: 62, az: -0.4, el: 0.4 }, vo: '怕，是最贵的办法。要让一万个人都怕，得有几千个人天天盯着。那盯人的人，又由谁来盯？', pause: 0.5, you: true }] },
    { id: 'b2', next: 'c', beats: [{ cam: { x: 0, z: -31, y: 1.2, dist: 22, az: -0.6, el: 0.18, fov: 26 }, vo: '你并不认识他，你认的是那身制服。他脱了制服再抬手，你会绕过去。', pause: 0.5, you: true }] },
    { id: 'b3', next: 'c', beats: [{ cam: { x: 0, z: -12, y: 1, dist: 90, az: 0.3, el: 0.44 }, vo: '大多数时候就是这样。所以它看着结实，其实是一万个人互相撑着的。哪天前面有十个人不停了，后面的人也就不停了。', pause: 0.5, you: true }] },
    { id: 'c', title: '强盗和税务员', beats: [
      { cam: { x: 0, z: 4, dist: 200, az: -0.1, el: 0.8 }, vo: '韦伯给国家下过一个定义：在一块地方上，只有它，能合法地使用暴力。', pause: 0.5, quote: ['在一块地方上，只有它能合法地使用暴力', '韦伯，1919，大意', '在一块地方上'], card: ['violence-monopoly', '使用暴力'], lit: ['violence-monopoly', 'state'] },
      { cam: { x: 0, z: -10, dist: 130, az: 0.2, el: 0.6 }, vo: '要紧的是“合法”两个字。强盗也有枪，可没有人觉得，应该给强盗交税。这种“应该”，叫合法性。', pause: 0.5, big: [['应该', '这种']], lit: ['legitimacy'] },
      { form: 'weber3', dur: 3.6, cam: { x: 16, z: -10, dist: 262, az: 0, el: 0.74 }, vo: '它有三种来路。有的因为祖祖辈辈都听他的；有的因为这个人不一样；有的因为，他是按章程上来的。', pause: 0.5, labels: [['trad', '祖祖辈辈'], ['char', '这个人'], ['legal', '按章程']], card: ['weber', '三种来路'], lit: ['weber'] },
    ], next: 'd' },
    { id: 'd', title: '不停的机器', beats: [
      { form: 'post', dur: 3.4, cam: { x: 0, z: -22, dist: 214, az: 0.12, el: 0.7 }, vo: '1918 年 11 月，德国皇帝坐火车逃去了荷兰。', pause: 0.3, labels: [['top', '德国皇帝']] },
      { form: 'post:gone', dur: 2, dye: [0, -66], cam: { x: 0, z: -42, y: 3, dist: 86, az: 0.3, el: 0.5 }, vo: '新政府请官员们照常上班，大多数人留了下来。第二天，机关还是开门。', pause: 0.4, labels: [['top', '新政府'], ['clerk', '机关']], card: ['bureaucracy', '照常上班'], lit: ['bureaucracy'] },
      { cam: { x: 12, z: 26, y: 2, dist: 84, az: -0.3, el: 0.5 }, vo: '坐在上面的人会换，这台机器不停。一道命令，能不能真的走到每条街上，要看它。这叫国家能力。', pause: 0.5, labels: [['mail', '走到每条街']], card: ['state-capacity', '一道命令'], lit: ['state-capacity'] },
      { form: 'border', dur: 3.2, cam: { x: 0, z: 2, y: 1, dist: 84, az: 0.1, el: 0.5 }, vo: '走到边境线，对面也站着一个穿制服的人。过了这条线，这边的就不算数了。', pause: 0.3, labels: [['a', '走到边境线'], ['b', '对面']] },
      { cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.86 }, vo: '一块地方上只有一个说了算，外人不能插手，这叫主权。', pause: 0.5, card: ['sovereignty', '外人不能'], lit: ['sovereignty'] },
      { form: 'nature', dur: 3.6, cam: { x: 0, z: 4, dist: 196, az: 0.15, el: 0.74 }, vo: '也有机器停下来的时候。1991 年，索马里的政府垮了。没有人发身份证，没有人收垃圾，也没有人抓贼。', pause: 0.5 },
    ], choice: { ask: '你来重建。钱只够先办一件事。', def: 0, opts: [{ t: '先办选举', to: 'f1', set: 'vote' }, { t: '先建警察和税务', to: 'f2', set: 'police' }] } },
    { id: 'f1', beats: [
      { form: 'armed', dur: 3.2, cam: { x: 6, z: 0, dist: 262, az: 0.05, el: 0.78 }, vo: '选举办得很热闹。可是输的那一边，没有交枪。1992 年的安哥拉就是这样。投完票，仗又打了十年。', pause: 0.8, labels: [['win', '很热闹'], ['lose', '没有交枪']] }], pick: { outs: ['z1', 'z2', 'z3'], by: f => f.has('fear') ? 'z1' : f.has('herd') ? 'z3' : 'z2' } },
    { id: 'f2', beats: [
      { form: 'junta', dur: 3.2, cam: { x: 0, z: -8, dist: 208, az: 0.05, el: 0.72 }, vo: '路上安全了，税也收上来了。五年以后你说，可以办选举了。警察局长说，再等等。', pause: 0.8 }], pick: { outs: ['z1', 'z2', 'z3'], by: f => f.has('fear') ? 'z1' : f.has('herd') ? 'z3' : 'z2' } },
    { id: 'z1', title: '再听它一天', next: 'h', beats: [{ form: 'road', dur: 3.4, cam: { x: 0, z: -27, y: 1.1, dist: 30, az: 0.5, el: 0.2, fov: 26 }, vo: '你说过，你停下来是因为怕被罚。那么哪一天，罚款的人不在了，你还停不停？', pause: 0.6, you: true }] },
    { id: 'z2', title: '再听它一天', next: 'h', beats: [{ form: 'road', dur: 3.4, cam: { x: 0, z: -27, y: 1.1, dist: 30, az: 0.5, el: 0.2, fov: 26 }, vo: '你说过，你停下来是因为他有这个权。这个权，不在他手上，在你心里。', pause: 0.6, you: true }] },
    { id: 'z3', title: '再听它一天', next: 'h', beats: [{ form: 'road', dur: 3.4, cam: { x: 0, z: -27, y: 1.1, dist: 30, az: 0.5, el: 0.2, fov: 26 }, vo: '你说过，你停下来是因为大家都停了。可大家，也在看你。', pause: 0.6, you: true }] },
    { id: 'h', beats: [{ form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '没有哪个国家，能在每个人背后都站一个警察。它今天还能开门，是因为早上醒来，大家又决定，再听它一天。', pause: 2.2, big: [['再听一天', '再听它']] }] },
  ] },

  { id: 'ep11', no: 11, title: '十一种主义吵一架', sub: '镇上的厂要关了，谁先说？', ground: '#dcc3b4', cover: '十一种\n主义\n吵一架', hook: '厂要关了，\n你先救什么？', short: [['a', 0, 2], ['b', 0, 2], ['b', 9, 9], ['b', 12, 12]], lit: ['liberalism', 'conservatism', 'socialism', 'communism', 'social-democracy', 'nationalism', 'populism', 'anarchism', 'feminism', 'green', 'fascism'], segs: [
    { id: 'a', title: '厂要关了', beats: [
      { form: 'factory', cut: true, cam: { x: 0, z: -52, y: 9, dist: 100, az: 0.4, el: 0.24 }, camDur: 0.01, vo: '镇上这家厂，开了八十年。明天要关了。', pause: 0.4 },
      { cam: { x: 0, z: -10, dist: 214, az: 0.05, el: 0.7 }, vo: '老板说，隔壁国家的工钱只有三分之一。三千个工人，今晚都没睡着。还有厂后面那条河，早就没有鱼了。', pause: 0.5, labels: [['boss', '老板说'], ['workers', '三千个工人'], ['river', '那条河']] },
      { form: 'isms', dur: 4, cam: { x: 0, z: 8, dist: 252, az: 0, el: 0.88 }, vo: '镇上开会，来了十一种主义。每个人只许说一句。', pause: 1, big: [['一人一句', '只许说']] },
    ], next: 'b' },
    { id: 'b', title: '一人一句', beats: [
      { cam: { x: -46, z: -14, y: 2, dist: 84, az: 0.2, el: 0.5 }, vo: '自由主义说，厂是人家的，他有权关。我们要守住的，是谁都不能被逼着干，谁都能开口说话。', pause: 0.3, hi: ['liberalism'], labels: [['liberalism', '自由主义']], card: ['liberalism', '谁都能'], lit: ['liberalism'] },
      { cam: { x: -20, z: -14, y: 2, dist: 80, az: 0.1, el: 0.5 }, vo: '保守主义说，八十年了，我爷爷就在这儿上班。拆掉很快，再长出来很慢。', pause: 0.3, hi: ['conservatism'], labels: [['conservatism', '保守主义']], card: ['conservatism', '拆掉很快'], lit: ['conservatism'] },
      { cam: { x: 18, z: -14, y: 2, dist: 80, az: -0.1, el: 0.5 }, vo: '社会主义说，这厂是大家一起干起来的，凭什么一个人说关就关？', pause: 0.3, hi: ['socialism'], labels: [['socialism', '社会主义']], card: ['socialism', '凭什么'], lit: ['socialism'] },
      { cam: { x: 46, z: -14, y: 2, dist: 80, az: -0.2, el: 0.5 }, vo: '共产主义说，别求老板了。往后就不该再有老板。', pause: 0.3, hi: ['communism'], labels: [['communism', '共产主义']], card: ['communism', '往后'], lit: ['communism'] },
      { cam: { x: -46, z: 18, y: 2, dist: 82, az: 0.2, el: 0.5 }, vo: '社会民主主义说，老板可以留，但是税要多交，董事会里要有工人坐的椅子。', pause: 0.3, hi: ['social-democracy'], labels: [['social-democracy', '社会民主主义']], card: ['social-democracy', '税要多交'], lit: ['social-democracy'] },
      { cam: { x: -18, z: 18, y: 2, dist: 80, az: 0.1, el: 0.5 }, vo: '民族主义问，这些活儿，跑到哪国人手里去了？', pause: 0.3, hi: ['nationalism'], labels: [['nationalism', '民族主义']], card: ['nationalism', '哪国人'], lit: ['nationalism'] },
      { cam: { x: 18, z: 18, y: 2, dist: 80, az: -0.1, el: 0.5 }, vo: '民粹主义说，是上面那帮人，把你们给卖了。', pause: 0.3, hi: ['populism'], labels: [['populism', '民粹主义']], card: ['populism', '上面那帮'], lit: ['populism'] },
      { cam: { x: 46, z: 18, y: 2, dist: 80, az: -0.2, el: 0.5 }, vo: '无政府主义说，老板和政府都请回去，我们自己开。', pause: 0.3, hi: ['anarchism'], labels: [['anarchism', '无政府主义']], card: ['anarchism', '我们自己开'], lit: ['anarchism'] },
      { cam: { x: -30, z: 50, y: 2, dist: 80, az: 0.2, el: 0.5 }, vo: '女性主义说，名单上先被裁的，大半是女工。还有家里做饭带孩子的活儿，谁算过工钱？', pause: 0.3, hi: ['feminism'], labels: [['feminism', '女性主义']], card: ['feminism', '谁算过'], lit: ['feminism'] },
      { cam: { x: 2, z: 50, y: 2, dist: 80, az: 0, el: 0.5 }, vo: '绿色政治说，厂要是留下，河怎么办？', pause: 0.4, hi: ['green'], labels: [['green', '绿色政治']], card: ['green', '河怎么办'], lit: ['green'] },
      { cam: { x: 32, z: 50, y: 2, dist: 74, az: -0.2, el: 0.44 }, vo: '最后站起来的是法西斯主义。它不说厂，它说：别吵了，都听一个人的。', pause: 0.3, hi: ['fascism'], labels: [['fascism', '法西斯主义']], card: ['fascism', '都听'], lit: ['fascism'] },
      { form: 'oneblock', dur: 4, cam: { x: 0, z: -12, dist: 248, az: 0, el: 0.78 }, vo: '前面十种，都想把架吵赢。这一种要取消的，是吵架本身。', pause: 1 },
      { form: 'isms', dur: 3.4, cam: { x: 0, z: 60, y: 2, dist: 90, az: 0.1, el: 0.4 }, vo: '所以，先别散会。钱只够先救一样。轮到你说话了。', pause: 0.4, you: true },
    ], choice: { ask: '你先救什么？', def: 1, opts: [{ t: '厂', to: 'd1', set: 'plant' }, { t: '人', to: 'd2', set: 'people' }, { t: '河', to: 'd3', set: 'river' }, { t: '先查是谁干的', to: 'd4', set: 'who' }] } },
    { id: 'd1', next: 'e', title: '谁站在你旁边', beats: [
      { form: 'isms:plant', dur: 3.4, cam: { x: 0, z: 40, y: 1, dist: 136, az: 0, el: 0.56 }, vo: '站到你旁边的，有保守主义，有社会主义，也有民族主义。他们平时不说话，今天想的是同一个厂。', pause: 0.4, labels: [['conservatism', '保守主义'], ['socialism', '社会主义'], ['nationalism', '民族主义']], you: true },
      { cam: { x: 0, z: 0, dist: 220, az: 0.1, el: 0.76 }, vo: '厂留下来了，靠镇上每年补钱。三年以后，补贴花光了学校的预算。', pause: 0.8 }] },
    { id: 'd2', next: 'e', title: '谁站在你旁边', beats: [
      { form: 'isms:people', dur: 3.4, cam: { x: 0, z: 40, y: 1, dist: 136, az: 0, el: 0.56 }, vo: '站到你旁边的，有社会民主主义，有女性主义，还有一半的自由主义。厂关了，人去学新手艺。', pause: 0.4, labels: [['social-democracy', '社会民主'], ['feminism', '女性主义'], ['liberalism', '自由主义']], you: true },
      { cam: { x: 0, z: 0, dist: 220, az: 0.1, el: 0.76 }, vo: '年轻人找到了活儿。五十五岁往上的，大多没有。镇子安静了很多。', pause: 0.8 }] },
    { id: 'd3', next: 'e', title: '谁站在你旁边', beats: [
      { form: 'isms:river', dur: 3.4, cam: { x: 0, z: 40, y: 1, dist: 136, az: 0, el: 0.56 }, vo: '站到你旁边的，有绿色政治，还有几个爱钓鱼的保守主义者。', pause: 0.4, labels: [['green', '绿色政治'], ['conservatism', '保守主义']], you: true },
      { cam: { x: -40, z: 10, dist: 190, az: 0.2, el: 0.7 }, vo: '五年以后，河里有鱼了。镇上的年轻人，也走得差不多了。', pause: 0.8 }] },
    { id: 'd4', next: 'e', title: '谁站在你旁边', beats: [
      { form: 'isms:who', dur: 3.4, cam: { x: 0, z: 40, y: 1, dist: 136, az: 0, el: 0.56 }, vo: '站到你旁边的，有民粹主义，有民族主义，还有共产主义。三个人的手，指着三个方向。', pause: 0.4, labels: [['populism', '民粹主义'], ['nationalism', '民族主义'], ['communism', '共产主义']], you: true },
      { cam: { x: 0, z: 0, dist: 220, az: 0.1, el: 0.76 }, vo: '会开到半夜，名单越写越长。厂的事，没有人提了。', pause: 0.8 }] },
    { id: 'e', title: '最先看见什么', beats: [
      { cam: { x: 0, z: 10, dist: 246, az: -0.1, el: 0.9 }, vo: '先救哪一样，都会亏欠另外几样。所以这场架吵了两百年，还没有吵完。', pause: 0.6 },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '下次跟人争得脸红，先别急着赢。问问他，也问问自己：这件事里，你最先看见的是什么？', pause: 2.2, big: [['先看见什么', '最先看见']] }] },
  ] },

  { id: 'ep12', no: 12, title: '不改一张票，也能换赢家', sub: '四千张票，赢了六千张', ground: '#d8d4c8', cover: '不改一张票\n也能换\n赢家', vd: { '*': 1.42 }, hook: '四千张票，\n怎么赢\n六千张？', short: [['a', 0, 1], ['b3', 0, 1]], lit: ['gerrymandering', 'electoral-college', 'turnout', 'party-system', 'ranked-choice'], segs: [
    { id: 'a', title: '线由你来画', beats: [
      { form: 'dist:none', cut: true, cam: { x: 0, z: 0, dist: 220, az: 0, el: 0.96 }, camDur: 0.01, vo: '一万张票。蓝的六千，红的四千。谁赢？', pause: 0.6, labels: [['blue', '蓝的'], ['red', '红的']] },
      { cam: { x: 0, z: 0, dist: 200, az: 0.12, el: 0.8 }, vo: '先别急着说蓝。这里要分成五个选区，每个区选出一个人。这几条线，由你来画。', pause: 0.5, card: ['gerrymandering', '这几条线'] },
    ], choice: { ask: '你想要什么结果？', def: 2, opts: [{ t: '公平一点', to: 'b1', set: 'fair' }, { t: '蓝的全赢', to: 'b2', set: 'sweep' }, { t: '让红的赢', to: 'b3', set: 'steal' }] } },
    { id: 'b1', next: 'c', beats: [{ form: 'dist:row', dur: 2.2, cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.94 }, vo: '横着画。蓝的三席，红的两席。六成的票，六成的席位，刚刚好。可你要是蓝的人，心里会有点痒：竖着画，五席就全是我的了。', pause: 0.6, labels: [['dA', '红的两席'], ['dB', '红的两席'], ['dC', '蓝的三席'], ['dD', '蓝的三席'], ['dE', '蓝的三席']], stat: ['3 : 2', '横着画', '蓝的三席'] }] },
    { id: 'b2', next: 'c', beats: [{ form: 'dist:col', dur: 2.2, cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.94 }, vo: '竖着画。每个区里都是六比四，蓝的五席全拿。四千个红，一个席位都没有。票，一张都没有动。', pause: 0.8, labels: [['dA', '六比四'], ['dB', '六比四'], ['dC', '六比四'], ['dD', '六比四'], ['dE', '六比四']], stat: ['5 : 0', '竖着画', '五席全拿'] }] },
    { id: 'b3', next: 'c', beats: [
      { form: 'dist:snake', dur: 2.4, cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.94 }, vo: '那就弯着画。先把一大半蓝的塞进两个区，让他们赢得很浪费。剩下的蓝拆散，每个区里都差一点。', pause: 0.4, labels: [['dA', '塞进两个'], ['dB', '塞进两个'], ['dC', '拆散'], ['dD', '拆散'], ['dE', '拆散']] },
      { cam: { x: 0, z: -4, dist: 180, az: 0.2, el: 0.76 }, vo: '红的三席，蓝的两席。四千票，赢了六千票。', pause: 0.8, stat: ['3 : 2', '红的赢了，票一张没动', '红的三席'] }] },
    { id: 'c', title: '像一条蝾螈', beats: [
      { form: 'dist:snake', dur: 2.2, cam: { x: 24, z: 8, y: 2, dist: 110, az: 0.3, el: 0.62 }, vo: '1812 年，美国马萨诸塞州有个选区，画得弯弯曲曲，像条蝾螈。州长叫杰利，报纸就给它起名叫“杰利蝾螈”。', pause: 0.4, lit: ['gerrymandering'] },
      { cam: { x: 0, z: 0, dist: 220, az: 0, el: 0.92 }, vo: '两百多年了，办法还是那两招：塞一起，拆散开。只是现在，改用电脑画了。', pause: 0.5, card: ['gerrymandering', '还是那两招'] },
      { form: 'college', dur: 3.2, cam: { x: 18, z: -4, dist: 256, az: 0.05, el: 0.78 }, vo: '州界也是线。2016 年，希拉里多拿了两百八十多万票，还是输了。美国总统要一个州一个州地算，在大多数州，多赢一票，和多赢一百万票，一个样。', pause: 0.6, labels: [['blue', '希拉里'], ['red', '还是输了'], ['seatB', '一个州'], ['seatR', '一个州']], card: ['electoral-college', '多赢一票'], lit: ['electoral-college'] },
    ], next: 'd' },
    { id: 'd', title: '不用动线', beats: [
      { form: 'dist:home', dur: 2.8, cam: { x: 0, z: 0, dist: 212, az: -0.08, el: 0.88 }, vo: '还有更省事的，连线都不用动，让一些人别来就行。六千个蓝里，有两千五百个觉得，反正投了也没用。', pause: 0.4, labels: [['off', '两千五百个']], card: ['turnout', '让一些人'], lit: ['turnout'] },
      { cam: { x: 0, z: 0, dist: 190, az: 0.1, el: 0.8 }, vo: '三千五对四千。红的，又赢了。', pause: 0.6, labels: [['blue', '三千五'], ['red', '四千']] },
      { form: 'seats', dur: 3.2, cam: { x: 0, z: -6, dist: 206, az: 0, el: 0.8 }, vo: '规则还决定了，场上能站几个党。每个区只取第一名，小党的票总是白投，久了就只剩两个大的。按票数的比例分席位，小党才活得下来。', pause: 0.6, labels: [['yellow', '小党才']], card: ['party-system', '只取第一名'], lit: ['party-system'] },
    ], choice: { ask: '给你一次机会，只能改一条规则。', def: 1, opts: [{ t: '线交给公民来画', to: 'f1', set: 'commission' }, { t: '投票时排一二三名', to: 'f2', set: 'rank' }, { t: '人人都得来投票', to: 'f3', set: 'must' }] } },
    { id: 'f1', next: 'g', beats: [
      { form: 'dist:row', dur: 2.4, cam: { x: 0, z: 0, dist: 214, az: 0, el: 0.92 }, vo: '加州这么干过：请一群普通公民来画线，政客不许碰。线，规矩多了。', pause: 0.4 },
      { form: 'dist:snake', dur: 2.6, cam: { x: 0, z: 0, dist: 204, az: 0.12, el: 0.86 }, vo: '可是 2025 年，得克萨斯那边先改了线，加州也投了一次票，把国会选区的线暂时拿回来自己画。规矩这种东西，怕的是对面先不守。', pause: 0.8 }] },
    { id: 'f2', next: 'g', beats: [
      { form: 'votes', dur: 2.8, cam: { x: 0, z: 4, dist: 236, az: 0, el: 0.86 }, vo: '你在票上写一二三名。没有人过半，就划掉最后一名，他的票转给第二志愿。', pause: 0.3, labels: [['red', '没有人过半'], ['blue', '没有人过半'], ['yellow', '最后一名']], card: ['ranked-choice', '一二三名'], lit: ['ranked-choice'] },
      { form: 'runoff', dur: 3.2, cam: { x: 0, z: 0, dist: 240, az: 0.06, el: 0.82 }, vo: '喜欢小党的人，再也不怕白投了。澳大利亚用了一百多年。可是第一轮领先的红，最后输了。他的支持者，气得不轻。', pause: 0.8, labels: [['blue', '最后输了'], ['red', '第一轮领先']] }] },
    { id: 'f3', next: 'g', beats: [{ form: 'dist:all', dur: 2.4, cam: { x: 0, z: 0, dist: 210, az: 0, el: 0.86 }, vo: '澳大利亚就是这样，不来投票，要罚二十澳元。投票率一直在九成上下，没人再动脑筋让对手的人待在家里。可也有人说，我不投，本来也是一种表态。', pause: 0.8, stat: ['90.7%', '2025 年澳大利亚大选投票率', '投票率一直'] }] },
    { id: 'g', title: '谁画的', beats: [
      { form: 'dist:snake', dur: 2.4, cam: { x: 0, z: 0, dist: 250, az: 0, el: 1.05 }, vo: '哪一条规则，都有人吃亏。所以开票那天晚上，别光看谁赢了。', pause: 0.5 },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '先看一眼地图，再问一句：这线，是谁画的？', pause: 2.2, big: [['谁画的线', '谁画的']] }] },
  ] },

  { id: 'ep13', no: 13, title: '谁说了算：地方、神，还是钱', sub: '四个山谷，四种话，一部宪法', ground: '#4d8159', cover: '谁说了算：\n地方、神\n还是钱', vd: { '*': 1.35 }, hook: '三个山谷投票，\n淹掉第四个', short: [['a', 0, 1], ['c', 5, 5]], lit: ['unitary', 'federal', 'confederation', 'theocracy', 'one-party', 'oligarchy', 'direct-democracy', 'referendum', 'republic'], segs: [
    { id: 'a', title: '四个山谷', beats: [
      { form: 'valley', cut: true, cam: { x: 0, z: 2, y: 4, dist: 120, az: 0.6, el: 0.3 }, camDur: 0.01, vo: '四个山谷，四种话。今天，他们决定合成一个国家。', pause: 0.4, labels: [['v0', '四种话'], ['v1', '四种话'], ['v2', '四种话'], ['v3', '四种话']] },
      { cam: { x: 0, z: 2, dist: 228, az: 0, el: 0.84 }, vo: '宪法交给你写。第一个问题就很难：小学课本用哪种话，谁说了算？', pause: 0.4, labels: [['cap', '宪法']] },
    ], choice: { ask: '课本的事，谁说了算？', def: 1, opts: [{ t: '首都统一定', to: 'b1', set: 'uni' }, { t: '各个山谷自己定', to: 'b2', set: 'fed' }, { t: '先别急着合', to: 'b3', set: 'con' }] } },
    { id: 'b1', next: 'c', beats: [{ form: 'unitary', dur: 3.2, cam: { x: 0, z: 0, dist: 236, az: 0, el: 0.9 }, vo: '命令从首都发出去，每条街都一样。修路快，办事也快。只是有三个山谷的孩子，上学第一天，听不懂老师说话。', pause: 0.5, links: [['g1', '发出去'], ['g2', '办事也快']], card: ['unitary', '每条街'], lit: ['unitary'] }, { cam: { x: -30, z: 20, dist: 150, az: 0.2, el: 0.7 }, vo: '这叫单一制。法国和日本都是。地方的权力是中央给的，也能收回去。', pause: 0.6 }] },
    { id: 'b2', next: 'c', beats: [{ form: 'federal', dur: 3.2, cam: { x: 0, z: 0, dist: 236, az: 0, el: 0.9 }, vo: '课本各谷自己印，首都只管军队、外交和钱。这条界线写进宪法，谁也不能一个人说改就改。这叫联邦制。', pause: 0.5, links: [['a', '首都只管'], ['b', '谁也不能']], card: ['federal', '写进宪法'], lit: ['federal'] }, { cam: { x: 34, z: -6, y: 2, dist: 90, az: -0.3, el: 0.5 }, vo: '代价是，翻过一座山，考驾照的规矩就换了。出了大事，两边先吵一架：这该归谁管？', pause: 0.6 }] },
    { id: 'b3', next: 'c', beats: [{ form: 'confederation', dur: 3.2, cam: { x: 0, z: 0, dist: 236, az: 0, el: 0.88 }, vo: '大家各管各的，有事派人来开会。美国最早就是这样。国会想收税，得挨个州去求；欠士兵的军饷，发不出来。', pause: 0.5, labels: [['table', '派人来'], ['gov', '各管各的']], card: ['confederation', '派人来开会'], lit: ['confederation'] }, { cam: { x: 0, z: 0, dist: 120, az: 0.3, el: 0.6 }, vo: '撑了八年，他们重写了宪法，改成了联邦。', pause: 0.6, stat: ['1781—1789', '邦联只撑了八年', '撑了八年'] }] },
    { id: 'c', title: '最上面', beats: [
      { form: 'theocracy', dur: 3.4, cam: { x: 0, z: -10, dist: 206, az: 0.08, el: 0.72 }, vo: '横着的分好了，再看竖着的。伊朗有总统，有议会，也真的投票。可是谁能参选，要先过宪监会这一关：十二个人，其中六个，由最高宗教领袖任命。', pause: 0.4, links: [['elect', '真的投票'], ['filter', '先过'], ['appoint', '由最高']], labels: [['supreme', '最高宗教'], ['clergy', '宪监会']], card: ['theocracy', '十二个人'], lit: ['theocracy'] },
      { cam: { x: -14, z: -18, y: 4, dist: 84, az: 0.3, el: 0.44 }, vo: '2024 年总统选举，八十个人报名，放行了六个。', pause: 0.5, stat: ['80 → 6', '报名的人，和放行的人', '放行了'], links: [['filter', 0.4]] },
      { form: 'one-party', dur: 3.4, cam: { x: 0, z: -4, dist: 222, az: -0.08, el: 0.84 }, vo: '一党制里，这一关在党内。谁坐重要的位置，先由党来定，再走国家的程序。', pause: 0.5, links: [['lead', '先由党'], ['state', '国家的程序']], labels: [['party', '一党制里']], card: ['one-party', '先由党'], lit: ['one-party'] },
      { form: 'oligarchy', dur: 3.4, cam: { x: 0, z: -12, dist: 190, az: 0.1, el: 0.66 }, vo: '还有一种，宪法里找不到。桌上没有他们的名牌，可是法案送来之前，他们已经看过了。这叫寡头。', pause: 0.6, labels: [['puppet', '桌上'], ['rich', '他们已经']], links: [['policy', '已经看过']], card: ['oligarchy', '这叫寡头'], lit: ['oligarchy'] },
      { form: 'direct-democracy', dur: 3.6, cam: { x: 0, z: 0, dist: 226, az: 0, el: 0.86 }, vo: '那就谁也不用，直接问所有人。瑞士一年投三四次票。2024 年，他们投票给退休的人多发一个月养老金，通过了。', pause: 0.5, links: [['law', '直接问']], labels: [['yes', '投票给']], stat: ['58.2%', '投了赞成', '通过了'], card: ['direct-democracy', '直接问'], lit: ['direct-democracy'] },
      { form: 'valley', dur: 3.4, cam: { x: 0, z: 2, dist: 214, az: 0.06, el: 0.8 }, vo: '你的四个山谷也来投一次。要不要修一座水坝？有了它，家家有电。只是水会淹掉花谷。', pause: 0.4, labels: [['v3', '花谷']], card: ['referendum', '也来投'], lit: ['referendum'] },
    ], choice: { ask: '票怎么数？', def: 0, opts: [{ t: '四个谷的票加在一起数', to: 'd1', set: 'sum' }, { t: '每个谷分开数，都过半才算', to: 'd2', set: 'each' }] } },
    { id: 'd1', next: 'e', beats: [{ form: 'valley:dam', dur: 3, cam: { x: 30, z: 20, y: 2, dist: 130, az: -0.2, el: 0.6 }, vo: '七成五赞成，通过了。三个山谷亮了灯。第四个山谷，在水底下。', pause: 1, labels: [['v3', '第四个']], stat: ['75%', '赞成', '七成五'] }] },
    { id: 'd2', next: 'e', beats: [{ form: 'valley:dark', dur: 3, cam: { x: 0, z: 2, dist: 210, az: -0.1, el: 0.8 }, vo: '花谷说不，水坝没有修成。花谷还在。那年夏天，四个山谷，天天停电。', pause: 1, labels: [['v3', '花谷还在']] }] },
    { id: 'e', title: '哪一层', beats: [
      { cam: { x: 0, z: 2, dist: 236, az: 0.1, el: 0.94 }, vo: '同样的人，同样的票，换一层来数，结果就反过来。', pause: 0.6 },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '有个古老的词叫“共和”，原来的意思是：国家是大家的事。', pause: 0.6, card: ['republic', '共和'], lit: ['republic'] },
      { cam: { x: 0, z: 0, dist: 420, az: 0.08, el: 1.08 }, vo: '大家的事，也得有人说了算。所以每看到一项权力，就问一句：它该放在哪一层？', pause: 2.2, big: [['哪一层', '哪一层']] }] },
  ] },

  { id: 'ep14', no: 14, title: '孔子和韩非吵了两千年', sub: '人靠不靠得住？古今中外都来答', ground: '#c43a28', cover: '孔子和韩非\n吵了\n两千年', dark: true, focus: 97, vd: { a0: 1.75, a1: 1.45, a4: 1.35 }, hook: '先找好人，\n还是先定规矩？', short: [['a', 0, 4]], lit: ['confucius', 'hanfei', 'aristotle', 'machiavelli', 'huangzongxi', 'locke', 'montesquieu', 'rousseau', 'marx', 'tocqueville', 'arendt', 'rawls'], segs: [
    { id: 'a', title: '人靠不靠得住', beats: [
      { form: 'debate', cut: true, cam: { x: 0, z: -34, y: 11, dist: 176, az: 0, el: 0.2 }, camDur: 0.01, vo: '左边是孔子，右边是韩非。两个人隔着两百多年，从来没有见过面。', pause: 0.3, labels: [['kong', '孔子'], ['han', '韩非']] },
      { cam: { x: 0, z: -10, dist: 238, az: 0, el: 0.72 }, vo: '可他们一直在吵同一件事：人，靠不靠得住？', pause: 0.6, big: [['人靠得住吗', '靠不靠']] },
      { form: 'glyph:仁', dur: 4, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '孔子说，靠得住。上面的人自己站直了，下面的人，谁还敢歪着？', pause: 0.6, quote: ['子帅以正，孰敢不正？', '《论语·颜渊》', '上面的人'], card: ['confucius', '孔子说'], lit: ['confucius'] },
      { form: 'glyph:法', dur: 4, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '韩非说，等圣人来治国，就像饿着肚子等一桌好菜，菜没上来，人先饿死了。把规矩定死，普通人坐上去也管得好。', pause: 0.6, quote: ['抱法处势则治，背法去势则乱', '《韩非子·难势》', '把规矩定死'], card: ['hanfei', '韩非说'], lit: ['hanfei'] },
      { form: 'debate', dur: 3.8, cam: { x: 0, z: 40, y: 2, dist: 90, az: 0, el: 0.34 }, vo: '该你了。你站在正中间。', pause: 0.5, you: true },
    ], choice: { ask: '你站哪一边？', def: 1, opts: [{ t: '先找好人', to: 'b1', set: 'kong' }, { t: '先定规矩', to: 'b2', set: 'han' }] } },
    { id: 'b1', next: 'c', beats: [{ form: 'debate:k', dur: 2.4, cam: { x: -22, z: -12, y: 6, dist: 164, az: 0.24, el: 0.44 }, vo: '你站到了孔子这边。对面马上问你：他要是变了呢？他死了以后呢？', pause: 0.6, you: true, labels: [['han', '对面']] }] },
    { id: 'b2', next: 'c', beats: [{ form: 'debate:h', dur: 2.4, cam: { x: 22, z: -12, y: 6, dist: 164, az: -0.24, el: 0.44 }, vo: '你站到了韩非这边。对面马上问你：规矩是谁定的？定规矩的那个人犯了法，谁来罚他？', pause: 0.6, you: true, labels: [['kong', '对面']] }] },
    { id: 'c', title: '外面的人也在吵', beats: [
      { form: 'glyph:中', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '亚里士多德研究了一百多个城邦，他的答案是，靠中间的人。太富的不肯听别人的，太穷的只会听别人的。', pause: 0.5, card: ['aristotle', '亚里士多德'], lit: ['aristotle'] },
      { form: 'glyph:怕', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '马基雅维利说，别管人应该怎样，看人实际怎样。让人爱你，和让人怕你，要是只能选一个，选怕。', pause: 0.5, card: ['machiavelli', '马基雅维利'], lit: ['machiavelli'] },
      { form: 'glyph:公', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '1663 年，明朝亡了快二十年。黄宗羲写道，天下才是主人，皇帝不过是客人。', pause: 0.5, quote: ['古者以天下为主，君为客', '黄宗羲《明夷待访录》', '天下才是'], card: ['huangzongxi', '黄宗羲'], lit: ['huangzongxi'] },
      { form: 'glyph:约', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '二十多年以后，洛克在英国说，政府是大家请来看门的。它要是偷东西，你们可以辞了它。', pause: 0.5, card: ['locke', '洛克'], lit: ['locke'] },
      { form: 'glyph:分', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '孟德斯鸠问，辞得掉吗？得先把权力拆开，让权力拦住权力。', pause: 0.5, card: ['montesquieu', '孟德斯鸠'], lit: ['montesquieu'] },
      { cam: { x: 0, z: 0, dist: 350, az: 0.12, el: 1.02 }, vo: '卢梭说，光拦着还不够。主人，得自己来开会。', pause: 0.5, card: ['rousseau', '卢梭'], lit: ['rousseau'] },
    ], next: 'd' },
    { id: 'd', title: '看不见的东西', beats: [
      { form: 'glyph:工', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '马克思说，你们吵的都是楼上的事。到楼下看看：机器是谁的，谁在替谁干活？', pause: 0.5, card: ['marx', '马克思'], lit: ['marx'] },
      { form: 'glyph:同', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '托克维尔在美国转了九个月，他怕的是另一样东西：没有人逼你，可是大家都这么想，你就不敢不这么想了。', pause: 0.5, card: ['tocqueville', '托克维尔'], lit: ['tocqueville'] },
      { form: 'glyph:想', dur: 3.8, cam: { x: 0, z: 0, dist: 390, az: 0, el: 1.12 }, vo: '阿伦特坐在法庭里，看着一个把无数人送进死亡营的官员。他不像魔鬼。他只是从来没有想过，自己在干什么。', pause: 0.6, card: ['arendt', '阿伦特'], lit: ['arendt'] },
      { form: 'nature', dur: 3.8, cam: { x: 0, z: 0, dist: 200, az: 0.1, el: 0.8 }, vo: '罗尔斯出了个主意：定规矩的时候，先把眼睛蒙上，谁也不知道自己会生在哪一家。这样定出来的，才公平。', pause: 0.5, card: ['rawls', '罗尔斯'], lit: ['rawls'] },
    ], pick: { outs: ['z1', 'z2'], by: f => f.has('kong') ? 'z1' : 'z2' } },
    { id: 'z1', title: '你的那一边', next: 'e', beats: [{ form: 'debate:k', dur: 3.6, cam: { x: -20, z: -12, y: 6, dist: 176, az: 0.2, el: 0.46 }, vo: '你选了孔子。两千年里，每次规矩坏掉，总有人说：要是有个好人就好了。你没有错。再好的规矩，也要靠人去守。', pause: 0.8, you: true }] },
    { id: 'z2', title: '你的那一边', next: 'e', beats: [{ form: 'debate:h', dur: 3.6, cam: { x: 20, z: -12, y: 6, dist: 176, az: -0.2, el: 0.46 }, vo: '你选了韩非。两千年里，每次好人变坏，总有人说：要是早点立个规矩就好了。你没有错。只是规矩自己，不会站起来。', pause: 0.8, you: true }] },
    { id: 'e', title: '这是一个人', beats: [
      { form: 'zhong', dur: 5, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '这场架，到今天也没有吵完。每一代人，都得重新答一遍。', pause: 0.8 },
      { cam: { x: 34, z: 44, dist: 205, az: 0.05, el: 1.0 }, vo: '第一集开头，我们从一个人，一直退到一万个人。现在，再走回来。', pause: 0.6, you: true },
      { cam: { x: 63.6, z: 88.5, y: 1.15, dist: 12, az: 0.35, el: 0.13, fov: 26 }, vo: '这是一个人。一万个人怎么站，由他，和他旁边的那个人，一起决定。', pause: 2.6, you: true, big: [['人', '这是一个人']] }] },
  ] },
]
