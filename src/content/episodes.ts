import type { Cam } from '../stage/form.ts'
import { geo } from './world.ts'
import { MORE } from './episodes-more.ts'
const G = (lon: number, lat: number, dist: number, az = 0, el = 0.8): Cam => { const [x, z] = geo(lon, lat); return { x, z, dist, az, el } }
/** 一路上做过的选择，影响后面演什么 */
export type Flags = Set<string>
/** 提示点：旁白说到这个词时触发；数字表示这一拍开始后的秒数 */
export type Cue = string | number
export interface Beat {
  vo?: string; pause?: number; /** 无旁白时的时长 */ len?: number
  form?: string | ((f: Flags) => string); dur?: number; /** 变化从哪一点漫开，漫得多开（0.28 是平常走位） */ dye?: [number, number]; spread?: number
  cam?: Cam; camDur?: number; cut?: boolean
  hi?: string[] | null; links?: [string, Cue][]; labels?: [string, Cue][] | 'all'
  big?: [string, Cue][]; card?: [string, Cue]; quote?: [string, string, Cue]; stat?: [string, string, Cue]; lit?: string[]; you?: boolean
}
export interface Option { t: string; to?: string; href?: string; lit?: string; /** 选了它就记下一笔 */ set?: string }
export interface Choice { ask: string; opts: Option[]; /** 逐个看完再继续 */ hub?: boolean; def: number; right?: number }
export interface Seg { id: string; title?: string; beats: Beat[]; choice?: Choice; next?: string; /** 按之前的选择决定接哪一段 */ pick?: { outs: string[]; by: (f: Flags) => string } }
export interface Episode { id: string; no: number; title: string; sub: string; ground: string; segs: Seg[]; lit: string[]; /** 视频封面上的断行 */ cover?: string; dark?: boolean; /** 竖版短视频取哪几拍 */ short?: [seg: string, from: number, to: number][]; hook?: string; /** 竖版封面里图的横向位置，百分比 */ focus?: number; /** 竖版里镜头再退多少倍，横着铺开的画面用；键是“段+第几拍”，* 是全集 */ vd?: Record<string, number>; /** 竖版里标签用小字 */ tiny?: boolean }

export const EPISODES: Episode[] = [
  { id: 'ep1', no: 1, title: '一万个人的难题', sub: '为什么要有国家，又为什么要怕它', ground: 'red', cover: '一万个人\n的难题', dark: true, hook: '手里的棍子，\n放不放？', short: [['a', 0, 6]], lit: ['state-of-nature', 'hobbes', 'leviathan', 'social-contract', 'constitutionalism'], segs: [
    { id: 'a', title: '人、从、众', next: '', beats: [
      { form: 'zhong', cut: true, cam: { x: 63.6, z: 88.5, y: 1.15, dist: 12, az: 0.35, el: 0.13, fov: 26 }, camDur: 0.01, vo: '这是一个人。', pause: 0.7, big: [['人', 0.2]], you: true },
      { cam: { x: 34, z: 44, dist: 205, az: 0.05, el: 1.0 }, vo: '往后退。原来他站在一个“人”字里。', pause: 0.4, you: true },
      { cam: { x: 2, z: 40, dist: 290, az: 0, el: 1.08 }, vo: '再退一步，两个人，一个跟着一个，念“从”。', pause: 0.3, big: [['从', '念']] },
      { cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '三个人，就成了“众”。', pause: 0.8, big: [['众', '就成了']] },
      { cam: { x: 0, z: 0, dist: 425, az: -0.16, el: 1.05 }, vo: '一个人；一个人听另一个人的；一大群人要一起过日子。政治学要回答的，全在这三个字里。', pause: 0.6 },
      { form: 'nature', dur: 4.2, cam: { x: 0, z: 0, dist: 190, az: 0.1, el: 0.75 }, vo: '先想象什么都没有。没有警察，没有法院，没有户口。一万个人，散在一片平地上。', pause: 0.4, lit: ['state-of-nature'] },
      { cam: { x: -8, z: 30, y: 1, dist: 26, az: 0.5, el: 0.2, fov: 26 }, vo: '你不一定想害人。可你不知道旁边那个人怎么想，他手里有根棍子。', pause: 0.3, card: ['state-of-nature', '可你不知道'], you: true },
    ], choice: { ask: '你手里也有一根。放下，还是攥紧？', def: 1, opts: [{ t: '放下', to: 'b1' }, { t: '攥紧', to: 'b2' }] } },
    { id: 'b1', next: 'c', beats: [{ cam: { x: -10, z: 32, y: 1, dist: 17, az: -0.3, el: 0.22, fov: 26 }, vo: '你放下了。旁边的人看了一眼，没有放。今晚睡觉，你会一直睁着一只眼。', pause: 0.3, you: true }, { cam: { x: -10, z: 28, y: 1, dist: 60, az: -0.1, el: 0.35 }, vo: '他不是坏人。换成你，你也未必敢先放。', pause: 0.5, you: true }] },
    { id: 'b2', next: 'c', beats: [{ cam: { x: -10, z: 32, y: 1, dist: 17, az: -0.3, el: 0.22, fov: 26 }, vo: '你攥紧了。旁边的人看见，也攥紧了。你们谁都没想打架，可谁也不敢背过身去。', pause: 0.3, you: true }, { cam: { x: 0, z: 10, dist: 160, az: 0.1, el: 0.6 }, vo: '一万个人都这么想，一万个人就都睡不着。', pause: 0.5 }] },
    { id: 'c', title: '巨人站起来了', next: '', beats: [
      { cam: { x: 0, z: 0, dist: 210, az: -0.1, el: 0.85 }, vo: '霍布斯管这叫“所有人对所有人的战争”。不是天天在打，是随时可能打。', pause: 0.5, quote: ['所有人对所有人的战争', '霍布斯，1651', '所有人对'], lit: ['hobbes'] },
      { form: 'leviathan', dur: 5.2, cam: { x: 0, z: 0, dist: 385, az: 0, el: 1.1 }, vo: '他的办法很吓人，也很聪明：大家在同一天，把棍子交给同一个人。', pause: 1.4 },
      { cam: { x: 0, z: -44, dist: 190, az: 0.12, el: 0.95 }, vo: '看，巨人站起来了。他的身体，就是你们自己。霍布斯给他起了个名字，叫利维坦。', pause: 0.4, card: ['leviathan', '霍布斯给他'], lit: ['leviathan', 'social-contract'] },
      { cam: { x: 0, z: 10, dist: 330, az: 0, el: 1.08 }, vo: '从此你不用怕邻居了。代价是，所有人都得怕他。', pause: 0.4 },
    ], choice: { ask: '那么，谁来管住这个巨人？', def: 1, opts: [{ t: '靠他自觉', to: 'd1' }, { t: '给他拴根绳子', to: 'd2' }, { t: '隔几年换一个', to: 'd3' }] } },
    { id: 'd1', next: 'e', beats: [{ cam: { x: 0, z: -58, dist: 110, az: 0.2, el: 0.8 }, vo: '柏拉图想过这条路：让最有智慧的人当王。问题是，你怎么保证他明天还有智慧？', pause: 0.5, card: ['plato', '柏拉图'], lit: ['plato'] }] },
    { id: 'd2', next: 'e', beats: [{ form: 'presidential', dur: 4.4, cam: { x: 0, z: -8, dist: 220, el: 0.78, az: 0 }, vo: '洛克和孟德斯鸠选的也是这条：写一部宪法，把权力拆成几份，让它们互相扯着。', pause: 0.6, card: ['constitutionalism', '写一部宪法'], links: [['veto', '互相'], ['impeach', '互相'], ['review', '扯着']], lit: ['constitutionalism'] }] },
    { id: 'd3', next: 'e', beats: [{ form: 'parliamentary', dur: 4.4, cam: { x: 0, z: -6, dist: 210, el: 0.8, az: 0 }, vo: '这就是选举。它不保证选出好人，它保证能把坏人换掉。', pause: 0.6, card: ['ballot', 0.8], links: [['elect', '选举'], ['unmake', '换掉']] }] },
    { id: 'e', title: '换一种站法', beats: [
      { form: 'constitutional-monarchy', dur: 3.4, cam: { x: 0, z: -6, dist: 220, el: 0.82, az: -0.1 }, vo: '三百多年来，各国给出的答案都不一样。有的把巨人绑得紧，', pause: 0.3, lit: ['constitutional-monarchy'] },
      { form: 'monarchy', dur: 3.2, cam: { x: 0, z: -6, dist: 210, el: 0.74, az: 0.15 }, vo: '有的绑得松，', pause: 1.6 },
      { form: 'personalist', dur: 3.2, cam: { x: 0, z: -4, dist: 215, el: 0.8, az: -0.12 }, vo: '有的干脆没绑。', pause: 1.6 },
      { form: 'zhong', dur: 5, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '人还是这一万个人，变的只是他们怎么站。这种站法，就叫政体。', pause: 2.2, big: [['政体', '就叫']] }] },
  ] },
  { id: 'ep2', no: 2, title: '六个问题，看穿一个政体', sub: '带着这六问，去看任何一个国家', ground: 'ochre', cover: '六个问题\n看穿一个\n政体', vd: { b3: 1.3 }, hook: '看一个国家，\n先问怎么下台', short: [['a', 0, 1], ['b', 0, 4], ['c', 4, 4]], lit: ['monarchy', 'parliamentary', 'presidential', 'competitive-authoritarian', 'power'], segs: [
    { id: 'a', title: '别看名字', beats: [
      { form: 'monarchy', cut: true, cam: { x: 0, z: -4, dist: 260, az: 0.5, el: 0.6 }, camDur: 0.01, vo: '看一个国家，别先看它叫什么。', pause: 0.2 },
      { cam: { x: 0, z: -6, dist: 230, az: 0.2, el: 0.75 }, vo: '朝鲜的国名里有“民主主义”，也有“共和国”。名字是自己起的，不算数。要问六个问题。', pause: 0.6, big: [['六问', '六个问题']] },
      { cam: { x: 0, z: -8, y: 14, dist: 70, az: 0.3, el: 0.42 }, vo: '第一问，谁说了算？在绝对君主制里，答案站在最高处。', pause: 0.5, stat: ['第一问', '谁说了算', '第一问'], hi: ['king'], labels: [['king', '答案']], links: [['order', '最高处']], lit: ['monarchy', 'power'] },
      { cam: { x: 0, z: -4, dist: 215, az: 0, el: 0.76 }, vo: '第二问，怎么上台？国王靠出生。', pause: 0.3, stat: ['第二问', '怎么上台', '第二问'], labels: [['king', '国王']] },
      { form: 'parliamentary', dur: 3.2, cam: { x: 0, z: -6, dist: 205, el: 0.78, az: 0 }, vo: '总理靠在议会里凑够一半人。', pause: 0.9, links: [['make', 3.1]], labels: [['pm', 3]], stat: ['第二问', '怎么上台', 0] },
      { form: 'presidential', dur: 3.2, cam: { x: 0, z: -6, dist: 218, el: 0.78, az: 0 }, vo: '总统靠全国人投票。', pause: 1.7, links: [['voteP', 3.0]], labels: [['president', 2.8]], stat: ['第二问', '怎么上台', 0] },
      { form: 'junta', dur: 3.2, cam: { x: 0, z: -8, dist: 205, el: 0.7, az: 0 }, vo: '将军，靠坦克。', pause: 2.2, links: [['coup', 3.0]], labels: [['generals', 2.8]], stat: ['第二问', '怎么上台', 0], lit: ['junta'] },
    ], next: 'b' },
    { id: 'b', title: '怎么下台', beats: [
      { cam: { x: 0, z: -20, dist: 120, az: 0.3, el: 0.5 }, vo: '第三问最要紧：怎么下台？', pause: 0.4, stat: ['第三问', '怎么下台', '第三问'] },
      { cam: { x: 0, z: -14, dist: 150, az: 0.1, el: 0.55 }, vo: '哲学家波普尔说过，评判一套制度，别问它能不能选出好人，要问它能不能不流血地赶走坏人。', pause: 0.5, quote: ['能不能不流血地赶走坏人', '波普尔，大意', '能不能不流血'] },
      { form: 'parliamentary', dur: 3.2, cam: { x: 0, z: -12, dist: 170, el: 0.72, az: 0 }, vo: '议会制里，一次投票就够了。', pause: 1.2, links: [['unmake', 3.1]], labels: [['pm', 2.8]], stat: ['第三问', '怎么下台', 0], lit: ['parliamentary'] },
      { form: 'presidential', dur: 3.2, cam: { x: 0, z: -8, dist: 205, el: 0.76, az: 0 }, vo: '总统制里，要么等任期到头，要么弹劾。', pause: 0.9, links: [['impeach', 3.1]], labels: [['president', 2.8]], stat: ['第三问', '怎么下台', 0], lit: ['presidential', 'impeachment'] },
      { form: 'personalist', dur: 3.2, cam: { x: 0, z: -14, dist: 150, el: 0.62, az: 0.1 }, vo: '在这里，你只能等他死。', pause: 1.6, labels: [['leader', 2.8]], stat: ['第三问', '怎么下台', 0] },
    ], next: 'c' },
    { id: 'c', title: '箭头往哪指', beats: [
      { form: 'presidential', dur: 3.4, cam: { x: 0, z: -8, dist: 212, el: 0.78, az: 0 }, vo: '第四问，谁能说不？看箭头。箭头越是来回交错，一个人就越难乱来，事情也越难办成。', pause: 0.6, stat: ['第四问', '谁能说不', '第四问'], links: [['veto', '来回'], ['impeach', '来回'], ['review', '交错']], labels: [['president', 3], ['congress', 3], ['court', 3]] },
      { cam: { x: -12, z: 38, y: 1, dist: 30, az: 0.2, el: 0.24, fov: 26 }, vo: '第五问，你能做什么？找到那个红色的人，那是你。', pause: 0.3, stat: ['第五问', '你能做什么', '第五问'], you: true },
      { cam: { x: 0, z: -2, dist: 200, az: 0, el: 0.72 }, vo: '在有的队形里，你手上有一支箭头，通向上面。在有的队形里，所有箭头都朝着你来。', pause: 0.5, links: [['voteP', '通向上面'], ['voteC', '通向上面']], you: true, stat: ['第五问', '你能做什么', 0] },
      { cam: { x: 0, z: -4, dist: 235, az: -0.25, el: 0.8 }, vo: '第六问，死穴在哪？没有哪种制度不会坏。君主制坏在继承，总统制坏在僵局，议会制坏在散伙，独裁坏在没人敢说真话。', pause: 0.6, stat: ['第六问', '死穴在哪', '第六问'] },
      { form: 'competitive-authoritarian', dur: 4.2, cam: { x: 0, z: 10, dist: 260, az: 0.6, el: 1.2 }, vo: '来试试。有个国家，几年投一次票，票也是真投的。可执政党从来没输过，主要的电视台都归他的朋友。', pause: 0.3 },
    ], choice: { ask: '这是什么？', def: 2, right: 2, opts: [{ t: '民主国家', to: 'x1' }, { t: '一党制', to: 'x2' }, { t: '竞争性威权', to: 'x3' }] } },
    { id: 'x1', next: 'd', beats: [{ cam: { x: 0, z: 0, dist: 230, az: 0.3, el: 0.9 }, vo: '有投票，不等于有人可能输。你漏了第三问。', pause: 0.4 }] },
    { id: 'x2', next: 'd', beats: [{ cam: { x: 0, z: 0, dist: 230, az: 0.3, el: 0.9 }, vo: '反对党是合法的，也真的在参选，所以不是一党制。问题出在场地上。', pause: 0.4 }] },
    { id: 'x3', next: 'd', beats: [{ cam: { x: 0, z: 0, dist: 230, az: 0.3, el: 0.9 }, vo: '对。比赛是真的，场地是斜的。', pause: 0.4 }] },
    { id: 'd', title: '斜的场地', beats: [
      { cam: { x: 0, z: -12, y: 6, dist: 165, az: 0, el: 0.32 }, vo: '政治学家叫它“竞争性威权”。看这个坡，它的秘密都在这里。', pause: 0.8, labels: [['boss', '看这个坡'], ['weak', '看这个坡'], ['media', '秘密']], links: [['own', '秘密'], ['press', '秘密']], card: ['poster-competitive-authoritarian', '竞争性威权'], lit: ['competitive-authoritarian'] },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '以后看到任何一个国家，先把这六个问题摆出来。答完，你已经比大多数人看得清楚了。', pause: 2 }] },
  ] },
  { id: 'ep3', no: 3, title: '总统和总理，谁更大', sub: '别看头衔，看谁能让谁下台', ground: 'blue', cover: '总统和\n总理，\n谁更大', dark: true, vd: { '*': 1.3 }, hook: '总统和总理，\n到底谁更大？', short: [['a', 0, 5]], lit: ['parliamentary', 'presidential', 'semi-presidential', 'no-confidence', 'impeachment'], segs: [
    { id: 'a', title: '你手里有几张票', beats: [
      { form: 'semi-presidential', cut: true, cam: { x: -2, z: 2, y: 6, dist: 80, az: 0, el: 0.4 }, camDur: 0.01, vo: '美国有总统，没有总理。德国两个都有，管事的是总理。法国两个都有，两个都管事。', pause: 0.2, labels: [['president', 1], ['pm', 1]] },
      { cam: { x: -2, z: 2, y: 5, dist: 110, az: 0.4, el: 0.45 }, vo: '到底谁更大？', pause: 0.6, big: [['谁更大', 0.2]] },
      { form: 'parliamentary', dur: 3.8, cam: { x: 0, z: -4, dist: 210, el: 0.8, az: 0 }, vo: '先看你手里的票。议会制里，你只投一张，选议员。议员们凑够一半，推出总理。', pause: 0.6, links: [['elect', '选议员'], ['make', '推出']], labels: [['people', '你只投'], ['gov', '凑够'], ['pm', '推出']], lit: ['parliamentary'] },
      { cam: { x: 0, z: -16, y: 2, dist: 110, el: 0.6, az: 0.15 }, vo: '所以总理是议会生的。议会能把他推上去，也能把他收回来。', pause: 0.6, links: [['make', '推上去'], ['unmake', '收回来']], labels: [['pm', 0]], card: ['no-confidence', '收回来'], lit: ['no-confidence'] },
      { form: 'presidential', dur: 3.8, cam: { x: 0, z: -6, dist: 218, el: 0.78, az: 0 }, vo: '总统制里，你投两张。一张选总统，一张选国会。两边都说：我是人民选的。', pause: 0.5, links: [['voteP', '选总统'], ['voteC', '选国会']], labels: [['president', '选总统'], ['congress', '选国会']], lit: ['presidential'] },
      { cam: { x: 0, z: -14, dist: 170, el: 0.6, az: -0.1 }, vo: '于是，谁也开除不了谁。', pause: 0.6, links: [['veto', 0.3], ['impeach', 0.6]] },
    ], choice: { ask: '你是政府首脑，预算案没通过。你在哪个国家？', def: 0, hub: true, opts: [{ t: '议会制国家', to: 'b1' }, { t: '总统制国家', to: 'b2' }] }, next: 'c' },
    { id: 'b1', beats: [{ form: 'parliamentary', dur: 3.4, cam: { x: 0, z: -12, dist: 165, el: 0.7, az: 0 }, vo: '预算都过不了，说明多数人不跟你了。按惯例，你得辞职，或者请求解散议会，让选民重新选。几个星期，僵局就有结果。', pause: 0.7, links: [['unmake', 3.2], ['dissolve', '解散议会'], ['elect', '重新选']], labels: [['pm', 3]] }] },
    { id: 'b2', beats: [{ form: 'presidential', dur: 3.4, cam: { x: 0, z: -10, dist: 195, el: 0.7, az: 0 }, vo: '你不用辞职，国会也不用。钱没批下来，一部分政府部门只好关门。2025 年秋天，美国联邦政府停摆了四十三天，创了纪录。', pause: 0.7, links: [['veto', 3.1], ['impeach', 3.3]], labels: [['president', 3], ['congress', 3]], stat: ['43 天', '美国联邦政府停摆，2025', '四十三天'], card: ['separation-of-powers', 1] }] },
    { id: 'c', title: '两个方向盘', beats: [
      { cam: { x: 0, z: 0, dist: 230, el: 0.85, az: 0.2 }, vo: '一个散伙太快，一个散不了伙。这就是两种制度各自的代价。', pause: 0.6 },
      { form: 'semi-presidential', dur: 3.8, cam: { x: 0, z: -4, dist: 212, el: 0.8, az: 0 }, vo: '那法国呢？选民直接选出总统，总统任命总理，可总理还得过议会这一关。', pause: 0.6, links: [['voteP', '选出总统'], ['appoint', '任命总理'], ['censure', '议会这一关']], labels: [['president', '选出总统'], ['pm', '任命总理'], ['parl', '议会']], lit: ['semi-presidential'] },
      { cam: { x: -3, z: 0, y: 6, dist: 90, el: 0.45, az: 0.1 }, vo: '自己的党占了多数，总统说了算。对手占了多数，总理的腰杆就硬了，这叫“共治”。同一部宪法，两种活法。', pause: 0.6, labels: [['president', 0], ['pm', '总理的腰杆']], card: ['poster-semi-presidential', '共治'] },
      { cam: { x: 0, z: -4, dist: 200, el: 0.8, az: -0.1 }, vo: '2026 年底，埃塞俄比亚把总理改叫总统。可他还是由议会选出，也能被议会赶走。名字变了，机制没变。', pause: 0.6 },
      { form: 'zhong', dur: 4.6, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '所以，到底谁更大？别看头衔，看谁能让谁下台。', pause: 2.2, big: [['谁能让谁下台', '看谁能']] }] },
  ] },
  { id: 'ep4', no: 4, title: '同一堆选票，三个赢家', sub: '一张票都没改，结果全变了', ground: 'stone', cover: '同一堆\n选票，\n三个赢家', vd: { '*': 1.5 }, hook: '同一堆选票，\n三个赢家', short: [['a', 0, 2], ['b1', 0, 0], ['b2', 0, 1]], lit: ['electoral-system', 'plurality', 'two-round', 'proportional', 'coalition', 'duverger'], segs: [
    { id: 'a', title: '一万张票', beats: [
      { form: 'votes', cut: true, cam: { x: 2, z: 10, dist: 335, az: 0.3, el: 0.7 }, camDur: 0.01, vo: '一万个人，今天要选一个人。', pause: 0.3 },
      { cam: { x: 2, z: 6, dist: 310, az: 0, el: 0.9 }, vo: '四千人穿红，三千五百人穿蓝，两千五百人穿黄。', pause: 0.4, labels: [['red', 0.2], ['blue', '三千五'], ['yellow', '两千五']], hi: null },
      { cam: { x: 2, z: 6, dist: 296, az: -0.05, el: 0.95 }, vo: '记住一件事：接下来谁也没有改主意，一张票都没有变。变的只是怎么数。', pause: 0.4, labels: [['red', 0], ['blue', 0], ['yellow', 0]], big: [['怎么数', '怎么数']], lit: ['electoral-system'] },
    ], choice: { ask: '规则由你来定。怎么才算赢？', def: 0, hub: true, opts: [{ t: '谁最多谁赢', to: 'b1' }, { t: '必须过半', to: 'b2' }, { t: '按比例分席位', to: 'b3' }] }, next: 'c' },
    { id: 'b1', title: '谁最多谁赢', beats: [
      { form: 'plural', dur: 3.6, cam: { x: 0, z: 2, dist: 300, el: 0.8, az: 0 }, vo: '红色四千票，最多，当选。简单，痛快。', pause: 0.7, labels: [['win', 3]], card: ['plurality', 1.5], lit: ['plurality'] },
      { cam: { x: 0, z: 10, dist: 268, el: 0.68, az: 0.12 }, vo: '可是看看两边。六千个人没有选他。英国、印度、美国国会，都在用这条规则。', pause: 0.6, labels: [['lose', '六千']] }] },
    { id: 'b2', title: '必须过半', beats: [
      { form: 'runoff', dur: 4.2, cam: { x: 0, z: 5, dist: 300, el: 0.86, az: 0 }, vo: '没人过半，就留下前两名，再投一次。穿黄衣服的人得挑一边：两千人走向蓝色，五百人走向红色。', pause: 0.6, card: ['two-round', '再投一次'], lit: ['two-round'] },
      { cam: { x: 14, z: 5, dist: 262, el: 0.78, az: -0.1 }, vo: '蓝色五千五，反超了。2026 年的巴西总统选举就是这样：第一轮落后的人，第二轮赢了。', pause: 0.7, labels: [['red', 0], ['blue', 0]] }] },
    { id: 'b3', title: '按比例分', beats: [
      { form: 'seats', dur: 4, cam: { x: 0, z: -4, dist: 215, el: 0.8, az: 0 }, vo: '一百个席位，红四十，黄二十五，蓝三十五。谁都不过半。', pause: 0.6, labels: [['red', '红四十'], ['yellow', '黄二十五'], ['blue', '蓝三十五']], card: ['proportional', 0.6], lit: ['proportional'] },
      { cam: { x: 0, z: -16, dist: 130, el: 0.62, az: 0 }, vo: '红想上台，要拉上黄。蓝想上台，也要拉上黄。最小的那个党，成了说了算的人。', pause: 0.4, links: [['r2y', '红想'], ['b2y', '蓝想']], labels: [['yellow', 0]], hi: ['yellow'], lit: ['coalition'] },
      { cam: { x: 0, z: -6, dist: 190, el: 0.76, az: 0.12 }, vo: '2026 年的以色列，得票第一的党就没能组成政府。', pause: 0.7 }] },
    { id: 'c', title: '规则改变人', beats: [
      { form: 'votes', dur: 4, cam: { x: 2, z: 6, dist: 310, az: 0, el: 0.92 }, vo: '同一群人，同一堆票，三种结果。', pause: 0.5, labels: [['red', 2.8], ['blue', 2.8], ['yellow', 2.8]] },
      { cam: { x: 2, z: 6, dist: 290, az: 0.08, el: 0.88 }, vo: '所以选举制度几乎是最难改的规则，因为有权改它的人，正是靠它选上来的。', pause: 0.6 },
      { cam: { x: 50, z: 20, y: 1, dist: 70, az: -0.3, el: 0.4 }, vo: '规则还会反过来改变人。在谁最多谁赢的国家，穿黄衣服的人投几次就明白了：我的票总是白投。', pause: 0.3, hi: ['yellow'] },
      { form: 'twoparty', dur: 4, cam: { x: 0, z: 10, dist: 290, az: 0, el: 0.9 }, vo: '下一次，他们提前换了衣服。', pause: 1.8 },
      { cam: { x: 0, z: 10, dist: 280, az: -0.1, el: 0.85 }, vo: '于是只剩下两种颜色。法国人杜瓦杰发现了这件事，所以它叫杜瓦杰定律。', pause: 0.5, card: ['duverger', '杜瓦杰发现'], lit: ['duverger'] },
      { cam: { x: -14, z: 10, dist: 310, az: 0, el: 1.0 }, vo: '下次听到“人民选择了他”，多问一句：用的是哪种数法？', pause: 2, big: [['哪种数法', '哪种数法']] }] },
  ] },
  { id: 'ep5', no: 5, title: '独裁者也睡不着', sub: '三件让强人失眠的事', ground: 'char', cover: '独裁者\n也睡不着', dark: true, hook: '人人都怕他，\n他为什么\n睡不着？', short: [['a', 0, 3], ['b', 0, 0]], lit: ['personalist', 'dictators-dilemma', 'selectorate', 'succession', 'competitive-authoritarian'], segs: [
    { id: 'a', title: '第一件：掌声', beats: [
      { form: 'personalist', cut: true, cam: { x: 0, z: -20, y: 16, dist: 34, az: 0.25, el: 0.22, fov: 26 }, camDur: 0.01, vo: '所有人都怕他。他应该是全国睡得最香的人。', pause: 0.3 },
      { cam: { x: 0, z: -6, dist: 215, az: 0, el: 0.8 }, vo: '其实正相反。有三件事让他睡不着。', pause: 0.5, big: [['三件事', '三件事']], lit: ['personalist'] },
      { cam: { x: 18, z: -30, y: 1, dist: 46, az: -0.7, el: 0.3 }, vo: '第一件，他不知道你在想什么。广场上所有人都在鼓掌，谁是真心，谁在演，他分不出来。掌声越响，他越怀疑。', pause: 0.5, card: ['dictators-dilemma', '谁是真心'], hi: ['cheer'], lit: ['dictators-dilemma'] },
      { cam: { x: 0, z: -20, y: 10, dist: 120, az: -0.2, el: 0.5 }, vo: '1989 年 12 月，罗马尼亚的齐奥塞斯库在广场上演讲，听到了嘘声。四天以后，他被处决。', pause: 0.6, stat: ['4 天', '从嘘声到倒台', '四天以后'] },
    ], next: 'b' },
    { id: 'b', title: '第二件：身边的人', beats: [
      { cam: { x: 0, z: -20, y: 7, dist: 52, az: 0.5, el: 0.5 }, vo: '第二件，他离不开身边那几个人。再强的人，也没法一个人守住所有的门。将军，警察头子，管钱的人，少一个都不行。', pause: 0.4, hi: ['leader', 'family', 'guard'], labels: [['family', '身边那几个'], ['guard', '将军']], links: [['buy', '少一个']] },
    ], choice: { ask: '你就是他。国库里还剩最后一笔钱，给谁？', def: 1, opts: [{ t: '给将军们', to: 'b1' }, { t: '给老百姓修医院', to: 'b2' }] } },
    { id: 'b1', next: 'c', beats: [{ cam: { x: 0, z: -20, y: 6, dist: 64, az: -0.4, el: 0.4 }, vo: '钱进了三十个人的口袋。今晚你睡得着。外面的日子更难过了，可他们进不了这座楼。', pause: 0.6, hi: ['leader', 'family', 'guard'], links: [['buy', 0.4]] }] },
    { id: 'b2', next: 'c', beats: [{ cam: { x: 0, z: -4, dist: 190, az: 0.1, el: 0.7 }, vo: '医院修起来了，街上有人夸你。可将军们少拿了一份。', pause: 0.3 }, { form: 'junta', dur: 3.6, cam: { x: 0, z: -8, dist: 200, el: 0.7, az: 0 }, vo: '第二天早上，电视台换了一个人播音。', pause: 1.4, labels: [['generals', 2.8]], links: [['coup', 3]], card: ['coup', '换了一个人'], lit: ['coup'] }] },
    { id: 'c', title: '三十个人，三千万人', beats: [
      { form: 'personalist', dur: 3.6, cam: { x: 0, z: -18, y: 4, dist: 110, az: 0.2, el: 0.6 }, vo: '政治学家管这叫“选择人团”。靠三十个人掌权，发钱最划算。', pause: 0.6, card: ['selectorate', '选择人团'], lit: ['selectorate'] },
      { form: 'parliamentary', dur: 3.6, cam: { x: 0, z: 0, dist: 220, az: 0, el: 0.8 }, vo: '靠三千万张票掌权，钱不够分，只好去修路、办学校，因为这些人人都能用。', pause: 0.6, links: [['elect', '三千万张票']] },
      { cam: { x: -10, z: 34, y: 1, dist: 70, az: 0.2, el: 0.4 }, vo: '好政策不一定来自好人。有时候，它只是来自人多。', pause: 0.8, big: [['来自人多', '来自人多']] },
    ], next: 'd' },
    { id: 'd', title: '第三件：接班', beats: [
      { form: 'monarchy', dur: 3.8, cam: { x: 0, z: -8, y: 12, dist: 90, az: 0.35, el: 0.45 }, vo: '第三件，谁来接班。指定一个，他可能等不及。不指定，大家就抢。', pause: 0.6, card: ['succession', '指定一个'], lit: ['succession'], hi: ['king', 'court'] },
      { cam: { x: 0, z: -4, dist: 200, az: 0, el: 0.74 }, vo: '这个难题不挑体制。2026 年 3 月，伊朗最高领袖在空袭中身亡，八十八名教士推选出的新领袖，是他的儿子。', pause: 0.6 },
      { form: 'competitive-authoritarian', dur: 3.8, cam: { x: 0, z: -10, dist: 200, el: 0.62, az: 0 }, vo: '所以很多强人会留下选举，留下议会，留下反对党，只是把场地弄斜。他需要听到一点真话，又不想付真话的价钱。', pause: 0.7, labels: [['boss', '把场地'], ['weak', '把场地']], links: [['own', '真话的价钱'], ['press', '真话的价钱']], lit: ['competitive-authoritarian'] },
      { form: 'personalist', dur: 3.8, cam: { x: 0, z: -20, y: 15, dist: 60, az: -0.2, el: 0.3 }, vo: '下次看到一个好像坚不可摧的人，别问他有多强。问他今晚怕谁。', pause: 2.2, big: [['他今晚怕谁', '问他今晚']] }] },
  ] },
  { id: 'ep6', no: 6, title: '用政治学看 2026', sub: '六条新闻背后的六个道理', ground: 'night', cover: '用政治学\n看 2026', vd: { a1: 1.7, a2: 1.4 }, tiny: true, hook: '2026 年的\n新闻，\n在说什么？', short: [['a', 0, 2], ['b', 2, 3]], lit: ['backsliding', 'two-round', 'separation-of-powers', 'international-law', 'veto-player', 'security-dilemma'], segs: [
    { id: 'a', title: '世界是一万个人', beats: [
      { form: 'world', cut: true, cam: { x: -20, z: -6, dist: 90, az: 0.2, el: 0.7 }, camDur: 0.01, vo: '如果世界是一万个人，这里的每个人就代表八十一万人。', pause: 0.4, stat: ['1 : 810,000', '一个小人代表的人数', '八十一万'] },
      { cam: { x: 0, z: 2, dist: 345, az: 0, el: 1.12 }, vo: '衣服的颜色，是学者给他们国家的归类。', pause: 0.5 },
      { form: 'columns', dur: 5, cam: { x: 0, z: 22, dist: 350, az: 0, el: 0.95 }, vo: '让他们按颜色重新站队。按 2025 年的数据，每四个人里差不多有三个，生活在被归为威权的国家。', pause: 0.8, labels: [['c0', '每四个人'], ['c1', '每四个人'], ['c2', '被归为'], ['c3', '被归为']], stat: ['73%', '生活在威权国家的人口，V-Dem 2025', '差不多有三个'] },
      { form: 'worldnews', dur: 5, cam: { x: 0, z: 2, dist: 345, az: 0, el: 1.12 }, vo: '带着这张图，看六条新闻。', pause: 1.6 },
    ], next: 'b' },
    { id: 'b', title: '四月到十一月', beats: [
      { cam: G(19, 47, 74, 0.1), camDur: 2.6, vo: '四月，匈牙利。欧尔班执政十六年之后，输掉了选举。新政府拿到三分之二以上的席位，转身就开始修宪。', pause: 0.3, labels: [['hungary', 0.6]], lit: ['backsliding'] },
      { cam: G(19, 47, 60, -0.15, 0.7), vo: '用来修复法治的，正是前任用过的那把钥匙。', pause: 0.7, labels: [['hungary', 0]], card: ['constitutionalism', 0.4] },
      { cam: G(-52, -15, 100, 0.1), camDur: 3, vo: '十月，巴西。第一轮落后的人，在第二轮赢了。规则多问了一句话，答案就变了。', pause: 0.7, labels: [['brazil', 1.4]], card: ['two-round', '规则多问'], lit: ['two-round'] },
      { cam: G(-90, 36, 100, -0.1), camDur: 2.6, vo: '十一月，美国。总统的党丢掉了国会两院，总统照样坐在白宫。换成议会制国家，他多半已经下台了。', pause: 0.7, labels: [['usa', 1]], card: ['separation-of-powers', '换成议会制'], lit: ['separation-of-powers'] },
    ], next: 'c' },
    { id: 'c', title: '国与国之间', beats: [
      { cam: G(94, 21, 80, 0.1), camDur: 3.4, vo: '同一个月，海牙的国际法院作出裁定，缅甸须为针对罗兴亚人的灭绝种族行为负责。判决有约束力，可是国际法院没有警察。', pause: 0.7, labels: [['myanmar', 1.6]], card: ['international-law', '可是国际法院'], lit: ['international-law'] },
      { cam: G(-74, 40.7, 66, -0.1, 0.75), camDur: 3.2, vo: '十二月，纽约。联合国投了十一轮意向票，选不出新的秘书长，只好先请人看守两个月。五个国家，每一家手里都有一个“不”字。', pause: 0.7, labels: [['un', 1.6]], card: ['veto-player', '五个国家'], lit: ['veto-player'] },
      { cam: G(31, 49.5, 66, 0.12, 0.75), camDur: 3.4, vo: '圣诞节，乌克兰。四十八小时的停火，大规模的空袭少了，可双方都说对方先违了规。想停火的人不少，谁也不敢先相信对方。', pause: 0.7, labels: [['ukraine', 1.4]], card: ['security-dilemma', '谁也不敢'], lit: ['security-dilemma'] },
    ], choice: { ask: '六条新闻，哪一条你想往深里看？', def: 3, opts: [{ t: '匈牙利', href: '#/world/news/hungary-supermajority-amendment' }, { t: '联合国', href: '#/world/news/un-caretaker-secretary-general' }, { t: '乌克兰', href: '#/world/news/russia-ukraine-christmas-truce' }, { t: '先看完', to: 'd' }] } },
    { id: 'd', title: '不只看热闹', beats: [
      { cam: { x: 0, z: 2, dist: 345, az: 0, el: 1.12 }, vo: '新闻每天都在换，背后的道理没有几个。', pause: 0.5 },
      { form: 'zhong', dur: 5, cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, vo: '认得这几个，你看到的就不再只是热闹。', pause: 2.4, big: [['看门道', '不再只是']] }] },
  ] },
  ...MORE,
]
export const episode = (id: string) => EPISODES.find(e => e.id === id)!
/** 某个概念在哪一集、哪一段被讲到 */
export const taughtIn = (cid: string) => { for (const e of EPISODES) for (const s of e.segs) for (let i = 0; i < s.beats.length; i++) if (s.beats[i].lit?.includes(cid)) return { ep: e, seg: s.id, beat: i }; return null }
