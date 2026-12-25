import { useEffect, useState } from 'react'
import LegacyIndustryMap from './LegacyIndustryMap.tsx'
import { ResearchMap } from './components/ResearchMap.tsx'
import { StructureSketch } from './components/StructureSketch.tsx'
import { candidateMap, mapDefinition } from './data/registry.ts'
import type { MapId } from './types.ts'

type MapRoute = { path: string; query: URLSearchParams }
type MapTab = { id: MapId; no: string; label: string }

const MAP_TABS: MapTab[] = [
  { id: 'map-00', no: '00', label: '全景' },
  { id: 'map-01', no: '01', label: '算力' },
  { id: 'map-02', no: '02', label: 'AI4S' },
  { id: 'map-03', no: '03', label: 'Physical AI' },
  { id: 'map-04', no: '04', label: '企业应用' },
  { id: 'map-05', no: '05', label: '消费生态' },
  { id: 'map-06', no: '06', label: '前沿计算' },
]

function readMapRoute(): MapRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/map'
  const question = raw.indexOf('?')
  return {
    path: question >= 0 ? raw.slice(0, question) : raw,
    query: new URLSearchParams(question >= 0 ? raw.slice(question + 1) : ''),
  }
}

function useMapRoute() {
  const [route, setRoute] = useState<MapRoute>(readMapRoute)
  useEffect(() => {
    const onChange = () => setRoute(readMapRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function activeMapFor(route: MapRoute): MapId {
  const requested = route.query.get('map') ?? 'map-00'
  return MAP_TABS.some((tab) => tab.id === requested) ? requested as MapId : 'map-00'
}

function PerspectiveHeading({ mapId }: { mapId: Exclude<MapId, 'map-00'> }) {
  const map = mapDefinition(mapId)
  if (!map) return null
  return (
    <header className="proto-active-perspective">
      <div>
        <span className="proto-kicker">MAP {map.no} · {map.en}</span>
        <h2>{map.name}</h2>
        <p>{map.definition}</p>
      </div>
      <a className="proto-text-link" href={`#/map?map=map-00&domain=${mapId}`}>← 在全景中查看位置</a>
    </header>
  )
}

export function IndustryMapWorkbench() {
  const route = useMapRoute()
  const activeMap = activeMapFor(route)
  const activeTab = MAP_TABS.find((tab) => tab.id === activeMap)!
  const focusWorkbench = route.query.has('map')

  useEffect(() => {
    if (!focusWorkbench) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('industry-map-perspectives')?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [activeMap, focusWorkbench])

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % MAP_TABS.length
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + MAP_TABS.length) % MAP_TABS.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = MAP_TABS.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    const next = document.getElementById(`proto-tab-${MAP_TABS[nextIndex].id}`)
    next?.focus()
    next?.click()
  }

  let content: React.ReactNode
  if (activeMap === 'map-00') {
    content = (
      <div className="proto-page proto-perspective">
        <StructureSketch
          key={activeMap}
          mapId="map-00"
          selectedDomain={route.query.get('domain')}
          onEnterMap={(mapId) => { window.location.hash = `#/map?map=${mapId}` }}
        />
      </div>
    )
  } else if (activeMap === 'map-01') {
    content = (
      <div className="proto-page proto-perspective">
        <PerspectiveHeading mapId={activeMap} />
        <div className="proto-legacy-map"><LegacyIndustryMap embedded /></div>
      </div>
    )
  } else if (activeMap === 'map-02' || activeMap === 'map-03') {
    const map = candidateMap(activeMap)!
    content = (
      <div className="proto-page proto-perspective">
        <PerspectiveHeading mapId={activeMap} />
        <ResearchMap
          key={`${activeMap}-${route.query.get('node') ?? ''}`}
          map={map}
          initialNodeId={route.query.get('node') ?? undefined}
        />
      </div>
    )
  } else {
    content = (
      <div className="proto-page proto-perspective">
        <PerspectiveHeading mapId={activeMap} />
        <StructureSketch key={activeMap} mapId={activeMap} />
      </div>
    )
  }

  return (
    <section className="proto-part-two" id="industry-map-perspectives" aria-label="多视角产业地图">
      <div className="proto-part-two__frame">
        <div className="proto-page proto-map-switch">
          <span className="proto-kicker">MAP INDEX · 产业地图</span>
          <div><h2>一张地图，多个产业视角。</h2></div>
        </div>
      </div>
      <div className="proto-tabs-wrap">
        <div className="proto-map-tabs" role="tablist" aria-label="产业地图视角切换">
          {MAP_TABS.map((tab, index) => (
            <a
              key={tab.id}
              id={`proto-tab-${tab.id}`}
              href={`#/map?map=${tab.id}`}
              role="tab"
              aria-selected={activeMap === tab.id}
              aria-controls={activeMap === tab.id ? `proto-panel-${tab.id}` : undefined}
              tabIndex={activeMap === tab.id ? 0 : -1}
              className={activeMap === tab.id ? 'is-active' : ''}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <small>{tab.no}</small>{tab.label}
            </a>
          ))}
        </div>
      </div>
      <section
        className="proto-workbench-panel"
        id={`proto-panel-${activeTab.id}`}
        role="tabpanel"
        aria-labelledby={`proto-tab-${activeTab.id}`}
      >
        {content}
      </section>
    </section>
  )
}
