import { useEffect } from 'react'
import { show } from './scene.ts'
const A = ({ h, c }: { h: string; c: string }) => <a className="txt" href={h} target="_blank" rel="noreferrer">{c}</a>
export function Credits() {
  useEffect(() => { show('zhong', { cam: { x: 0, z: 0, dist: 470, az: 0, el: 1.2 } }) }, [])
  return <main className="page cred"><h1>来源</h1><p className="lead">这里用到的数据、声音和字，以及它们各自靠不靠得住。</p>
    <h2>政体颜色</h2><p>来自 V-Dem 研究所的 Regimes of the World 分类，经 <A h="https://ourworldindata.org/grapher/political-regime" c="Our World in Data" /> 整理，CC BY 4.0，1789 到 2025 年。这是专家打分得出的学术分类，每年会修订，也有国家和学者不认同。换一家机构，个别国家的颜色会不一样。1900 年以前很多地方没有数据。</p>
    <h2>人口与位置</h2><p>2023 年人口来自 <A h="https://ourworldindata.org/grapher/population" c="Our World in Data" /> 汇总的联合国、HYDE、Gapminder 数据。小人站在 <A h="https://www.geonames.org/" c="GeoNames" />（CC BY 4.0）城市表里的城市附近，按人口抽样。地区单列沿用数据来源的统计口径，不表示对主权归属的立场。陆地轮廓来自 Natural Earth，公有领域，图上没有画国界。</p>
    <h2>制度形式</h2><p>整理自维基百科的 <A h="https://en.wikipedia.org/wiki/List_of_countries_by_system_of_government" c="各国政体列表" />，CC BY-SA 4.0，取于 2026 年 12 月。几个特殊的例子做了手工调整，比如瑞士、伊朗、阿富汗。</p>
    <h2>时事</h2><p>“2026 年的大事”里的十六条，每条都对照新闻来源核过一遍，底下列了链接，资料截至 2026 年 12 月 26 日。各国页面里“2026 年的变化”多数只核对过新闻摘要，引用前请点开来源再看一遍。“今天的新闻”取自各家媒体公开的 RSS，只列标题、出处和原文链接，概念标签是按关键词自动贴的，会有贴错的时候。</p>
    <h2>六部短片</h2><p>人群由这个网页实时演算。旁白是合成语音（Gemini TTS，Charon 音色），不是真人。配乐是石坂奎子（Kimiko Ishizaka）演奏的巴赫《哥德堡变奏曲》，来自 <A h="https://commons.wikimedia.org/wiki/Category:Open_Goldberg_Variations" c="Open Goldberg Variations" />，CC0。选它是因为一个主题变出三十种样子，低音线始终没换，和这一万个人是同一个道理。</p>
    <h2>图与字</h2><p>插画由图像模型生成，画风借自 1930 年代维也纳的图像统计运动。标题字是汇文明朝体，按作者声明可以自由转发和嵌入，不能单独售卖。引文是朱雀仿宋，正文是思源黑体、思源宋体和 Jost，都用 SIL OFL 1.1 许可。</p>
    <h2>还要提醒一句</h2><p>每种政体都被画成了一张图，图一定比真实简单。真实的国家大多是几张图叠在一起。遇到图和现实对不上的地方，先相信现实。</p></main>
}
