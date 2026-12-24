import assert from 'node:assert/strict'
import test from 'node:test'
import { TOOL_GROUPS } from '../api/hidden-tools.js'

const EXPECTED_RESEARCH_LINKS = [
  ['高盛研究报告', 'https://www.goldmansachs.com/insights/reports'],
  ['摩根大通全球研究', 'https://www.jpmorgan.com/insights/global-research'],
  ['摩根士丹利观点', 'https://www.morganstanley.com/insights'],
  ['美国银行市场策略', 'https://business.bofa.com/en-us/content/market-strategies-insights.html'],
  ['花旗研究', 'https://www.citigroup.com/global/insights/tags/citi-research'],
  ['瑞银全球研究', 'https://www.ubs.com/global/en/investment-bank/insights-and-data.html'],
  ['巴克莱研究观点', 'https://www.ib.barclays/our-insights.html'],
  ['德意志银行研究', 'https://www.dbresearch.com/'],
  ['汇丰全球投资研究', 'https://www.business.hsbc.com/en-gb/products/global-investment-research'],
  ['Aurelion Research', 'https://read.aurelionresearch.com/'],
  ['杰富瑞观点', 'https://www.jefferies.com/insights/'],
  ['野村全球研究', 'https://www.nomuraholdings.com/en/services/global_research.html'],
  ['法国兴业银行公开研究', 'https://insight-public.sgmarkets.com/'],
  ['法国巴黎银行 Markets 360', 'https://globalmarkets.cib.bnpparibas/markets-360/'],
  ['加拿大皇家银行资本市场观点', 'https://www.rbccm.com/en/insights.page'],
  ['富国银行投资研究', 'https://www.wellsfargoadvisors.com/research-analysis.htm'],
]

test('实用工具包含四组三十八个真实入口，新增机构研究顺序完整', () => {
  assert.deepEqual(TOOL_GROUPS.map(group => [group.id, group.links.length]), [
    ['macro', 8], ['housing', 7], ['energy', 7], ['institutional-research', 16],
  ])
  const macro = TOOL_GROUPS.find(group => group.id === 'macro')
  assert.equal(macro.links.at(-1)?.url, 'https://www.cf40.org.cn/')
  const research = TOOL_GROUPS.find(group => group.id === 'institutional-research')
  assert.deepEqual(research.links.map(link => [link.title, link.url]), EXPECTED_RESEARCH_LINKS)
  assert.equal(TOOL_GROUPS.reduce((total, group) => total + group.links.length, 0), 38)
})

test('所有工具链接均为唯一 HTTPS 地址，展示信息完整且不含残缺协议', () => {
  const links = TOOL_GROUPS.flatMap(group => group.links)
  assert.equal(new Set(links.map(link => link.url)).size, links.length)
  for (const link of links) {
    const url = new URL(link.url)
    assert.equal(url.protocol, 'https:')
    assert.equal(url.username, '')
    assert.equal(url.password, '')
    assert.equal(link.url.includes('.://'), false)
    assert.ok(link.title.trim() && link.institution.trim() && link.description.trim())
  }
})
