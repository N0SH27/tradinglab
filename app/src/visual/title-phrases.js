/* 研究报告长标题按既有词组换行；只包裹原有逐字动画，不生成目录。 */
(() => {
  const TITLE_WORDS = ['基础设施', '产业链', '算力', '硬件', '量产', '泛化', '闭环', '研究', '物理', '中国']
  let retryTimer = 0

  function groupTitlePhrases() {
    if (document.documentElement.dataset.readingRoute !== 'research') return
    document.querySelectorAll('.report-page > header > h1 .ink-title-reveal:not([data-vs-phrases])').forEach((title) => {
      const chars = [...title.children]
      const text = chars.map((node) => node.textContent || '').join('')
      if (!text || chars.some((node) => node.tagName !== 'SPAN')) return
      const segments = []
      let index = 0
      while (index < text.length) {
        const rest = text.slice(index)
        const ascii = rest.match(/^[\sA-Za-z0-9]+/)?.[0]
        const word = TITLE_WORDS.find((candidate) => rest.startsWith(candidate))
        const segment = ascii || word || text[index]
        segments.push(segment)
        index += segment.length
      }
      title.dataset.vsPhrases = 'true'
      let cursor = 0
      segments.forEach((segment) => {
        const length = [...segment].length
        const members = chars.slice(cursor, cursor + length)
        if (!members.length) return
        const phrase = document.createElement('span')
        phrase.className = 'vs-title-phrase'
        phrase.setAttribute('aria-hidden', 'true')
        title.insertBefore(phrase, members[0])
        members.forEach((node) => phrase.append(node))
        cursor += length
      })
    })
  }

  function scheduleGrouping() {
    window.clearTimeout(retryTimer)
    retryTimer = window.setTimeout(groupTitlePhrases, 60)
  }

  const observer = new MutationObserver(scheduleGrouping)

  function start() {
    const main = document.querySelector('#page-root > main')
    if (!main) {
      retryTimer = window.setTimeout(start, 60)
      return
    }
    observer.observe(main, { childList: true, subtree: true })
    window.addEventListener('hashchange', scheduleGrouping)
    groupTitlePhrases()
  }

  start()
})()
