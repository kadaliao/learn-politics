import { concept } from './concepts.ts'
import { COUNTRIES } from './world.ts'
/** 新闻里出现这些词，就挂到对应的概念上 */
const K: [string, RegExp][] = [
  ['coup', /政变|兵变|\bcoup\b|mutiny/i], ['junta', /军政府|军方接管|\bjunta\b|military (government|rule)/i], ['impeachment', /弹劾|impeach/i], ['no-confidence', /不信任(投票|动议)|倒阁|no[- ]confidence|confidence vote/i],
  ['coalition', /联合政府|组阁|执政联盟|coalition (government|talks|deal|partner)/i], ['referendum', /公投|referendum|plebiscite/i], ['two-round', /第二轮投票|决选|run-?off/i], ['electoral-system', /大选|选举|选票|\belections?\b|\bvoters?\b|ballot/i],
  ['judicial-review', /违宪|宪法法院|最高法院|supreme court|constitutional court/i], ['constitutionalism', /修宪|宪法|constitution(al)?\b/i], ['emergency', /紧急状态|戒严|宵禁|state of emergency|martial law|curfew/i], ['separation-of-powers', /国会.{0,8}(总统|白宫)|政府停摆|shutdown|congress.{0,20}(trump|president)/i],
  ['international-law', /国际法院|国际刑事法院|战争罪|人道法|\bICJ\b|\bICC\b|war crimes?|international law/i], ['collective-security', /安理会|维和|北约|\bNATO\b|security council|peacekeep/i], ['deterrence', /核武|威慑|弹道导弹|nuclear (weapon|deterr|test)|ballistic/i], ['security-dilemma', /停火|休战|ceasefire|truce/i],
  ['sanctions', /制裁|sanction/i], ['integration', /欧盟|欧洲联盟|东盟|\bEU\b|European Union|ASEAN/i], ['populism', /民粹|populis/i], ['nationalism', /民族主义|分离主义|nationalis|separatis/i], ['protest', /抗议|示威|罢工|protest|demonstrat|\bstrikes?\b (over|by|against)/i],
  ['media-freedom', /新闻自由|记者.{0,6}(被捕|被杀|遇害)|press freedom|journalists? (killed|jailed|arrest)/i], ['corruption', /贪腐|腐败|贿|corruption|brib|graft/i], ['succession', /继任|接班|successor|succession/i], ['revolution', /革命|起义|uprising|revolution/i], ['welfare-state', /养老金|社保|福利|pension|welfare/i], ['immigration', /难民|移民|refugee|migrants?/i], ['trade', /关税|贸易战|tariff|trade war/i],
]
const ALIAS: Record<string, string> = { protest: 'collective-action', 'media-freedom': 'press-freedom', corruption: 'state-capacity', immigration: 'nationalism', trade: 'interdependence', sanctions: 'power' }
export const TAGS = K.map(([id, r]) => [concept(id) ? id : ALIAS[id], r] as [string, RegExp]).filter(([id]) => id && concept(id))
export const tagsOf = (t: string) => [...new Set(TAGS.filter(([, r]) => r.test(t)).map(([id]) => id))].slice(0, 3)
const NAMES = COUNTRIES.flatMap(c => { const zh = c.zh.replace(/^中国(香港|澳门)$/, '$1').replace('地区', ''), more: Record<string, RegExp> = { USA: /美国|特朗普|白宫|\bUS\b|\bU\.S\.|Trump|Washington/, GBR: /英国|\bUK\b|Britain|British/, RUS: /俄罗斯|俄军|普京|Russia|Putin/, UKR: /乌克兰|泽连斯基|Ukrain/, CHN: /中国|北京|\bChina\b|Beijing/, PRK: /朝鲜|平壤|North Korea/, KOR: /韩国|首尔|South Korea/, IRN: /伊朗|德黑兰|\bIran/, ISR: /以色列|\bIsrael/, PSE: /巴勒斯坦|加沙|Gaza|Palestin/, COD: /刚果（金）|刚果民主|DR Congo/, OMN: /阿曼(?!达)|\bOman\b/, NER: /尼日尔|\bNiger\b/, IND: /印度(?!尼西亚)|\bIndia\b/, GIN: /几内亚(?!比绍)|^Guinea\b/, DOM: /多米尼加共和国|Dominican Republic/, MLI: /马里(?!兰|奥|亚|乌)|\bMali\b/, TCD: /乍得|\bChad\b/, GEO: /格鲁吉亚|第比利斯|Tbilisi/, JOR: /约旦(?!河)|Amman/, CUB: /古巴|\bCuba\b/ }
  return [[c.iso, more[c.iso] ?? new RegExp(zh.replace(/[（）]/g, '.') + '|\\b' + c.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b')] as [string, RegExp]] })
export const placeOf = (t: string) => { let b: string | null = null, at = 1e9; for (const [iso, r] of NAMES) { const m = r.exec(t); if (m && m.index < at) { at = m.index; b = iso } } return b }
