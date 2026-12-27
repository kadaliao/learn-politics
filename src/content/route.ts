export interface Step { t: string; go?: [string, string][]; c: string[] }
/** 二十一天，每天五个概念左右 */
export const ROUTE: Step[] = [
  { t: '为什么要有国家', go: [['看第一集', '#/film/ep1']], c: ['power', 'state', 'state-of-nature', 'social-contract', 'leviathan'] }, { t: '凭什么听它的', go: [['看第十集', '#/film/ep10']], c: ['legitimacy', 'sovereignty', 'violence-monopoly', 'bureaucracy', 'state-capacity'] },
  { t: '看穿一个政体', go: [['看第二集', '#/film/ep2']], c: ['monarchy', 'constitutional-monarchy', 'republic', 'collective-action'] }, { t: '总统和总理', go: [['看第三集', '#/film/ep3']], c: ['parliamentary', 'presidential', 'semi-presidential', 'no-confidence', 'impeachment'] },
  { t: '票怎么数', go: [['看第四集', '#/film/ep4']], c: ['electoral-system', 'plurality', 'two-round', 'proportional', 'ranked-choice'] }, { t: '数法的后果', go: [['去选票实验室', '#/play/ballot'], ['看第十二集', '#/film/ep12']], c: ['duverger', 'party-system', 'coalition', 'gerrymandering', 'turnout'] },
  { t: '人民直接拍板', go: [['坐一次七天的椅子', '#/play/crisis']], c: ['electoral-college', 'referendum', 'direct-democracy'] }, { t: '给巨人套绳子', c: ['constitutionalism', 'separation-of-powers', 'judicial-review', 'rule-of-law', 'veto-player'] },
  { t: '条文以外的护栏', go: [['看第八集', '#/film/ep8']], c: ['press-freedom', 'civil-society', 'tyranny-majority', 'emergency'] }, { t: '独裁者的失眠', go: [['看第五集', '#/film/ep5']], c: ['personalist', 'dictators-dilemma', 'selectorate', 'succession', 'propaganda'] },
  { t: '威权的几种样子', go: [['当一回侦探', '#/play/detective']], c: ['one-party', 'junta', 'theocracy', 'oligarchy', 'competitive-authoritarian'] }, { t: '中央和地方', go: [['去立宪工坊', '#/play/constitution'], ['看第十三集', '#/film/ep13']], c: ['unitary', 'federal', 'confederation'] },
  { t: '左和右是怎么来的', go: [['看第十一集', '#/film/ep11']], c: ['liberalism', 'conservatism', 'socialism', 'communism', 'social-democracy'] }, { t: '更激烈的主张', c: ['nationalism', 'fascism', 'populism', 'anarchism', 'feminism', 'green'] },
  { t: '国家为什么会变', go: [['走一遍两百年', '#/world'], ['看第七集', '#/film/ep7']], c: ['democratization', 'backsliding', 'revolution', 'coup', 'modernization', 'resource-curse'] }, { t: '国与国之间没有警察', go: [['看第九集', '#/film/ep9']], c: ['realism', 'liberal-institutionalism', 'constructivism', 'balance-of-power', 'security-dilemma'] },
  { t: '不打仗的办法', c: ['thucydides-trap', 'deterrence', 'collective-security', 'sanctions', 'soft-power'] }, { t: '看懂 2026', go: [['看第六集', '#/film/ep6']], c: ['hegemony', 'international-law', 'geopolitics', 'integration'] },
  { t: '最早想这些事的人', go: [['看第十四集', '#/film/ep14']], c: ['confucius', 'hanfei', 'plato', 'aristotle', 'machiavelli'] }, { t: '写下契约的人', go: [['抽一次签', '#/play/veil']], c: ['hobbes', 'locke', 'montesquieu', 'rousseau', 'tocqueville'] }, { t: '最后五个人，然后讲给朋友听', c: ['marx', 'weber', 'arendt', 'rawls', 'huangzongxi'] },
]
