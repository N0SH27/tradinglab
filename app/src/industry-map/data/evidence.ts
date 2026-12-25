import type { EvidenceSource } from '../types.ts'

export const EVIDENCE_SOURCES: EvidenceSource[] = [
  {
    id: 'evidence-02', citation: '[^2^]', title: 'Stanford HAI · AI Index 2026 — Science',
    url: 'https://hai.stanford.edu/ai-index/2026-ai-index-report/science', publishedAt: '2026', grade: 'A',
  },
  {
    id: 'evidence-06', citation: '[^6^]', title: 'IEA · Key Questions on Energy and AI',
    url: 'https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary', publishedAt: '2026', grade: 'A',
  },
  {
    id: 'evidence-07', citation: '[^7^]', title: 'Nature Reviews Drug Discovery · Artificial intelligence in drug discovery',
    url: 'https://www.nature.com/articles/s44386-026-00078-x', publishedAt: '2026.08.07', grade: 'A',
  },
  {
    id: 'evidence-08', citation: '[^8^]', title: 'Nature Synthesis · The road to self-driving laboratories in industry',
    url: 'https://www.nature.com/articles/s44160-026-01194-2', publishedAt: '2026.10.08', grade: 'A',
  },
  {
    id: 'evidence-09', citation: '[^9^]', title: 'Communications Physics · Decoding complexity through machine learning',
    url: 'https://www.nature.com/articles/s42005-026-02676-7', publishedAt: '2026.05.14', grade: 'A',
  },
  {
    id: 'evidence-10', citation: '[^10^]', title: 'International Federation of Robotics · World Robotics 2025',
    url: 'https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years', publishedAt: '2025', grade: 'A',
  },
  {
    id: 'evidence-11', citation: '[^11^]', title: 'IFR · Humanoid robots — reality check before mass production',
    url: 'https://ifr.org/ifr-press-releases/news/humanoid-robots-reality-check-before-mass-production', publishedAt: '2026.02.26', grade: 'A',
  },
  {
    id: 'evidence-12', citation: '[^12^]', title: 'California CPUC · Waymo 许可文件',
    url: 'https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/consumer-protection-and-enforcement-division/documents/tlab/av-programs/waymo-al-4-disposition-letter-20260814.pdf', publishedAt: '2026.08.14', grade: 'A',
  },
  {
    id: 'evidence-13', citation: '[^13^]', title: 'FAA / Federal Register · Part 108 BVLOS NPRM',
    url: 'https://www.federalregister.gov/documents/2025/08/07/2025-14992/normalizing-unmanned-aircraft-systems-beyond-visual-line-of-sight-operations', publishedAt: '2025.08.07', grade: 'A',
  },
  {
    id: 'evidence-27', citation: '[^27^]', title: 'OpenAI · Introducing GPT-6.3 Astra',
    url: 'https://openai.com/index/introducing-gpt-6-3-astra/', publishedAt: '2026.12.11', grade: 'B',
  },
  {
    id: 'evidence-28', citation: '[^28^]', title: '东方财富 / 券商中国 · 民生证券胡又文：AI 产业链分类',
    url: 'http://fund.eastmoney.com/a/202502183322678262.html', publishedAt: '2025.02.18', grade: 'B',
  },
  {
    id: 'evidence-29', citation: '[^29^]', title: '同花顺 · 以信任建设提升人工智能产业治理效能',
    url: 'https://m.10jqka.com.cn/20261123/c682118059.shtml', publishedAt: '2026.11.23', grade: 'C',
  },
  {
    id: 'evidence-30', citation: '[^30^]', title: '国信证券 · 人形机器人产业梳理之二：爆发元年，空间无限',
    url: 'https://pdf.dfcfw.com/pdf/H3_AP202502211643350790_1.pdf', publishedAt: '2025.02.21', grade: 'B',
  },
  {
    id: 'evidence-31', citation: '[^31^]', title: '国金证券 · AI 系列深度（二）：AI for Science 应用端落地快速开启',
    url: 'https://pdf.dfcfw.com/pdf/H301_AP202508111725675228_1.pdf', publishedAt: '2025.08.10', grade: 'B',
  },
  {
    id: 'evidence-32', citation: '[^32^]', title: '中邮证券 · AI4S（二）：制药临界点突破前夜',
    url: 'https://pdf.dfcfw.com/pdf/H3_AP202608271828554157_1.pdf', publishedAt: '2026.08.27', grade: 'B',
  },
]

export const evidenceById = (id: string) => EVIDENCE_SOURCES.find((source) => source.id === id)
