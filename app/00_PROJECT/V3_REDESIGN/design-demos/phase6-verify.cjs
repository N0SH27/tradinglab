const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const root = __dirname;
const fileUrl = pathToFileURL(path.join(root, 'phase6-prototype.html')).href;
const pages = ['home', 'research', 'report', 'thesis', 'thesis-detail', 'method', 'framework', 'system', 'wuwei', 'manifesto'];
const result = {
  generatedAt: new Date().toISOString(),
  browser: '本机 Chrome / Playwright',
  screenshots: [],
  layouts: [],
  breakpointSweep: [],
  interactions: [],
  consoleErrors: [],
  pageErrors: [],
  requestFailures: []
};
let contextLabel = 'startup';

function check(name, pass, details = {}) {
  result.interactions.push({ name, pass: Boolean(pass), ...details });
}

async function settle(page) {
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise(resolve => setTimeout(resolve, 2500))
  ]));
  await page.waitForTimeout(120);
}

async function go(page, name, waitUntil = 'load') {
  contextLabel = name;
  await page.goto(`${fileUrl}?page=${name}`, { waitUntil, timeout: 30000 });
  await settle(page);
}

async function layoutSnapshot(page, name, width, height) {
  const data = await page.evaluate(() => {
    const visible = el => {
      if (!el || el.closest('[hidden]')) return false;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    };
    const view = document.querySelector('[data-view]:not([hidden])');
    const plum = view?.querySelector('.plum-figure img');
    const plumRect = plum?.getBoundingClientRect();
    const overlaps = [];
    if (plumRect) {
      view.querySelectorAll('h1,h2,h3,h4,p,a,button,summary').forEach(el => {
        if (el.closest('.plum-figure') || !visible(el)) return;
        const r = el.getBoundingClientRect();
        const w = Math.min(r.right, plumRect.right) - Math.max(r.left, plumRect.left);
        const h = Math.min(r.bottom, plumRect.bottom) - Math.max(r.top, plumRect.top);
        if (w > 1 && h > 1) overlaps.push({ tag: el.tagName, text: el.textContent.trim().slice(0, 60), w, h });
      });
    }
    const bodyStyle = getComputedStyle(document.body);
    const labels = [...view.querySelectorAll('.label')].filter(visible).map(el => parseFloat(getComputedStyle(el).fontSize));
    return {
      visibleViews: document.querySelectorAll('[data-view]:not([hidden])').length,
      page: view?.dataset.view,
      viewportWidth: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      bodyFontSize: parseFloat(bodyStyle.fontSize),
      minimumVisibleLabelSize: labels.length ? Math.min(...labels) : null,
      plumCount: [...document.querySelectorAll('.plum-figure img')].filter(visible).length,
      plumSource: plum?.getAttribute('src') || null,
      plumNaturalSize: plum ? [plum.naturalWidth, plum.naturalHeight] : null,
      plumTextOverlaps: overlaps,
      visibleEdgeCharacters: [...document.querySelectorAll('.edge-char')].filter(visible).length,
      visibleSeals: [...document.querySelectorAll('img[src*="hsn-seal"]')].filter(visible).length,
      brokenImages: [...document.images].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.getAttribute('src'))
    };
  });
  result.layouts.push({ name, width, height, ...data });
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('console', msg => {
    if (msg.type() === 'error') result.consoleErrors.push({ context: contextLabel, text: msg.text() });
  });
  page.on('pageerror', error => result.pageErrors.push({ context: contextLabel, text: error.message }));
  page.on('requestfailed', request => result.requestFailures.push({
    context: contextLabel,
    url: request.url(),
    error: request.failure()?.errorText || 'unknown'
  }));

  try {
    for (const [width, height, suffix] of [[1440, 1000, 'desktop'], [375, 812, 'mobile']]) {
      await page.setViewportSize({ width, height });
      for (const name of pages) {
        if (name === 'home') {
          await go(page, name);
        } else {
          await go(page, name);
          const filename = `phase6-${name}-${suffix}.png`;
          await page.screenshot({ path: path.join(root, filename), fullPage: true });
          result.screenshots.push(filename);
        }
        await layoutSnapshot(page, name, width, height);
      }
    }

    for (const width of [320, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const name of pages) {
        await go(page, name, 'domcontentloaded');
        const sweep = await page.evaluate(() => ({
          viewportWidth: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1
        }));
        result.breakpointSweep.push({ name, width, ...sweep });
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await go(page, 'home');

    const flip = page.locator('[data-view="home"] [data-flip]').first();
    await flip.click();
    check('研究隐藏变量可展开', await flip.getAttribute('aria-expanded') === 'true' && await page.locator('[data-view="home"] [data-flip-back]').first().isVisible());

    const firstDetails = page.locator('[data-view="home"] .research-item details').first();
    await firstDetails.locator('summary').click();
    check('研究索引摘要可展开', await firstDetails.getAttribute('open') !== null);

    const yang = page.locator('.polarity-button[data-state="yang"]');
    await yang.click();
    check('阴阳仪阳状态筛选', await yang.getAttribute('aria-pressed') === 'true' && await page.locator('.xiao-node.dim').count() > 0);
    await yang.click();
    check('阴阳仪再次点击取消筛选', await yang.getAttribute('aria-pressed') === 'false' && await page.locator('.xiao-node.dim').count() === 0);

    const node = page.locator('.xiao-node').first();
    await node.focus();
    await page.keyboard.press('Enter');
    check('洞箫节点支持键盘查看', (await page.locator('[data-lens-selection]').textContent()).includes('原型仅展示切片名称'));

    const dateTrigger = page.locator('button.day[data-open-date="2026.12.18"]');
    await dateTrigger.click();
    check('真实观察日期打开弹层', await page.locator('[data-dialog-backdrop]').isVisible());
    check('弹层打开后焦点进入容器', await page.evaluate(() => document.activeElement === document.querySelector('.dialog')));
    await page.keyboard.press('Tab');
    check('弹层 Tab 到达关闭按钮', await page.evaluate(() => document.activeElement === document.querySelector('[data-dialog-close]')));
    await page.keyboard.press('Tab');
    check('弹层 Tab 不逃逸', await page.evaluate(() => document.activeElement === document.querySelector('[data-dialog-close]')));
    await page.keyboard.press('Shift+Tab');
    check('弹层 Shift+Tab 不逃逸', await page.evaluate(() => document.activeElement === document.querySelector('[data-dialog-close]')));
    await page.keyboard.press('Escape');
    check('Escape 关闭弹层并恢复焦点', await page.locator('[data-dialog-backdrop]').isHidden() && await page.evaluate(() => document.activeElement?.dataset.openDate === '2026.12.18'));

    const calendar = await page.evaluate(() => ({
      clickableDates: [...document.querySelectorAll('button.day')].map(el => el.dataset.openDate),
      staticWatchDates: [...document.querySelectorAll('span.day[data-watch="true"]')].map(el => el.getAttribute('aria-label')),
      months: [...document.querySelectorAll('.calendar-months span')].map(el => ({ name: el.textContent, column: el.style.gridColumn }))
    }));
    check('只有四条真实记录可打开', JSON.stringify(calendar.clickableDates.sort()) === JSON.stringify(['2026.12.18', '2026.12.19', '2026.12.21', '2026.12.29']), { calendar });

    await page.locator('.desktop-nav [data-group="journal"] summary').click();
    await page.locator('.desktop-nav a[data-route="research"]').click();
    await page.waitForTimeout(150);
    check('桌面导航切换到研报', await page.locator('[data-view="research"]').isVisible() && new URL(page.url()).searchParams.get('page') === 'research');
    await page.goBack();
    await page.waitForTimeout(150);
    check('浏览器后退返回首页', await page.locator('[data-view="home"]').isVisible());

    await go(page, 'report');
    const reportAnchor = page.locator('[data-view="report"] .reading-path a').first();
    const reportHash = await reportAnchor.getAttribute('href');
    await reportAnchor.click();
    await page.waitForTimeout(250);
    check('报告阅读路径使用章节锚点', new URL(page.url()).hash === reportHash, { reportHash });

    await page.setViewportSize({ width: 375, height: 812 });
    await go(page, 'home');
    const menuToggle = page.locator('.menu-toggle');
    await menuToggle.click();
    check('移动菜单打开并聚焦首项', await menuToggle.getAttribute('aria-expanded') === 'true' && await page.locator('#mobile-menu').isVisible() && await page.evaluate(() => document.activeElement === document.querySelector('#mobile-menu a')));
    await page.keyboard.press('Escape');
    check('移动菜单 Escape 关闭并恢复焦点', await menuToggle.getAttribute('aria-expanded') === 'false' && await page.locator('#mobile-menu').isHidden() && await menuToggle.evaluate(el => el === document.activeElement));
    await menuToggle.click();
    await page.locator('#mobile-menu a[data-route="wuwei"]').click();
    await page.waitForTimeout(150);
    check('移动导航切换到无为', await page.locator('[data-view="wuwei"]').isVisible() && await page.locator('#mobile-menu').isHidden());

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await go(page, 'home');
    const motion = await page.evaluate(() => ({
      transition: getComputedStyle(document.querySelector('.xiao-node')).transitionDuration,
      scroll: getComputedStyle(document.documentElement).scrollBehavior
    }));
    check('Reduced Motion 禁用过渡与平滑滚动', motion.transition.split(',').every(v => parseFloat(v) === 0) && motion.scroll === 'auto', { motion });

    result.summary = {
      screenshots: result.screenshots.length + 2,
      layoutChecks: result.layouts.length,
      breakpointChecks: result.breakpointSweep.length,
      horizontalOverflowCount: [...result.layouts, ...result.breakpointSweep].filter(x => x.horizontalOverflow).length,
      plumOverlapCount: result.layouts.reduce((sum, x) => sum + (x.plumTextOverlaps?.length || 0), 0),
      brokenImageCount: result.layouts.reduce((sum, x) => sum + (x.brokenImages?.length || 0), 0),
      interactionPass: result.interactions.every(x => x.pass),
      consoleErrorCount: result.consoleErrors.length,
      pageErrorCount: result.pageErrors.length,
      requestFailureCount: result.requestFailures.length
    };
  } catch (error) {
    result.fatalError = error.stack || String(error);
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(root, 'phase6-verification.json'), JSON.stringify(result, null, 2));
    await browser.close();
  }
})();
