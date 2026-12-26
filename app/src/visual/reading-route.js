/* 长页与首页阅读状态：供正式视觉样式按路由作用，不新增可见内容。 */
(() => {
  const legacyRoutes = {
    '/system.html': '#/system',
    '/thesis.html': '#/thesis/compute',
    '/research.html': '#/research/report-8',
    '/world.html': '#/map',
    '/journal.html': '#/journal',
    '/wuwei.html': '#/wuwei',
  }
  const legacy = legacyRoutes[window.location.pathname]
  if (legacy && !window.location.hash) {
    window.history.replaceState(null, '', `/${legacy}`)
  }

  const syncReadingRoute = () => {
    const hash = window.location.hash.split('@')[0]
    const route = hash === '#/system'
      ? 'system'
      : hash.startsWith('#/thesis/')
        ? 'thesis'
        : hash.startsWith('#/research/')
          ? 'research'
          : hash === '#/journal'
            ? 'journal'
            : hash === '#/wuwei'
              ? 'wuwei'
              : 'original'
    document.documentElement.dataset.readingRoute = route
    document.documentElement.dataset.pageRoute = hash === '' || hash === '#/' ? 'home' : 'other'
  }

  syncReadingRoute()
  window.addEventListener('hashchange', syncReadingRoute)
})()
