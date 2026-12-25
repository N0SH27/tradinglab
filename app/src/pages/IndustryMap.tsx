import { INDUSTRY_MAP } from '../data/content'
import { PageHead } from '../components/Bits'
import { EraScale } from '../industry-map/LegacyIndustryMap'
import { IndustryMapWorkbench } from '../industry-map/Workbench'
import '../industry-map/industry-map.css'

export default function IndustryMap() {
  return (
    <div className="proto-shell">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <PageHead no="05" zh="产业地图" en="INDUSTRY MAP" intro={INDUSTRY_MAP.note} />
        <EraScale />
      </div>
      <IndustryMapWorkbench />
    </div>
  )
}
