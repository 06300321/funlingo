const $ = id => document.getElementById(id)
const frame = document.querySelector('iframe')

const STORAGE_PREFIX = 'fl2:'
const DONE_KEY = 'done_lessons_v1'
const MASCOT_POS_KEY = 'mascot_pos_v1'
const MASCOT_HIDDEN_KEY = 'mascot_hidden_v1'
const AUTO_SLOTS = ['001', '002', '003', '004', '005']
const BANNER_SLOTS = ['01', '02', '03', '04', '05']
const HERO_INTERVAL_MS = 5000

const read = k => {
  try {
    return localStorage.getItem(STORAGE_PREFIX + k)
  } catch {
    return null
  }
}

function save(k, v) {
  try {
    localStorage.setItem(STORAGE_PREFIX + k, v)
  } catch {}
}

function readJSON(k, fallback) {
  try {
    const raw = read(k)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(k, value) {
  save(k, JSON.stringify(value))
}

function showToast(msg) {
  const el = $('toast')
  el.textContent = msg
  el.hidden = false
  clearTimeout(showToast._timer)
  showToast._timer = setTimeout(() => {
    el.hidden = true
  }, 2400)
}

function getDoneSet() {
  return new Set(readJSON(DONE_KEY, []))
}

function toggleDone(key) {
  const set = getDoneSet()
  if (set.has(key)) set.delete(key)
  else set.add(key)
  saveJSON(DONE_KEY, [...set])
  return set.has(key)
}

let groups = []
let links = new Map()
let current = null
let activeTopic = '全部'

// Top image banner carousel state
const runtimeBanners =
  typeof heroBanners !== 'undefined' && Array.isArray(heroBanners) && heroBanners.length
    ? heroBanners.map(b => ({ ...b }))
    : [
        {
          image: 'campus.png',
          eyebrow: 'FunLingo · 多语种互动剧场',
          title: '从一句你好，到开口对话。',
          desc: '听角色对话，点词看释义，再跟读一遍。',
          ctaText: '▶　开始学习',
          ctaHref: '#courses',
        },
      ]

let heroIndex = 0
let heroTimer = null
let heroPaused = false

function rebuildIndex() {
  groups = []
  links = new Map()
  for (const l of catalog) {
    for (const b of l.books || []) {
      for (const v of b.volumes || []) {
        if (!v.lessons.length) continue
        const path = [l.id, b.id, v.id].join('/')
        const items = v.lessons.map(x => ({
          ...x,
          key: path + '/' + x.id,
          targetUrl: x.url ? x.url : path + '/' + x.id + '/' + (x.file || 'index.html'),
          isExternal: Boolean(x.url),
        }))
        groups.push({ l, b, v, path, items })
      }
    }
  }
  for (const g of groups) {
    for (const x of g.items) {
      links.set(x.key, { g, x })
    }
  }
}

// -------- 顶部横版图片轮播 --------
function renderHeroSlide(idx) {
  if (!runtimeBanners.length) return
  heroIndex = (idx + runtimeBanners.length) % runtimeBanners.length
  const slide = runtimeBanners[heroIndex]
  const imgSrc = slide.image || 'campus.png'
  const isSvg = /\.svg(\?|$)/i.test(imgSrc)

  const media = $('heroMedia')
  const img = $('heroImg')
  const body = document.querySelector('.hero-body')

  body.classList.add('is-switching')
  img.style.opacity = '0.35'

  setTimeout(() => {
    media.classList.toggle('is-contain', isSvg)
    img.src = imgSrc
    img.alt = slide.title || 'FunLingo 精选横幅'
    img.style.opacity = '1'

    $('heroEyebrow').textContent = slide.eyebrow || 'FunLingo · 多语种学习模块'
    $('heroTitle').textContent = slide.title || '从一句你好，到开口对话。'
    $('heroDesc').textContent = slide.desc || '听角色对话，点词看释义，再跟读一遍。'
    $('start').textContent = slide.ctaText || '▶　开始学习'
    $('start').href = slide.ctaHref || '#courses'
    body.classList.remove('is-switching')
  }, 110)

  const dots = $('heroDots').querySelectorAll('.hero-dot')
  dots.forEach((d, i) => {
    const active = i === heroIndex
    d.classList.toggle('active', active)
    d.setAttribute('aria-selected', String(active))
  })
}

function stopHeroTimer() {
  if (heroTimer) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}

function startHeroTimer() {
  stopHeroTimer()
  if (runtimeBanners.length <= 1 || heroPaused) return
  heroTimer = setInterval(() => {
    renderHeroSlide(heroIndex + 1)
  }, HERO_INTERVAL_MS)
}

function setupHeroCarousel() {
  const controls = $('heroControls')
  const dotsEl = $('heroDots')
  if (runtimeBanners.length > 1) {
    controls.hidden = false
    dotsEl.replaceChildren(
      ...runtimeBanners.map((s, i) => {
        const dot = document.createElement('button')
        dot.type = 'button'
        dot.className = 'hero-dot' + (i === heroIndex ? ' active' : '')
        dot.setAttribute('role', 'tab')
        dot.setAttribute('aria-label', `切换到第 ${i + 1} 张横幅`)
        dot.onclick = () => {
          renderHeroSlide(i)
          startHeroTimer()
        }
        return dot
      })
    )
    $('heroPrev').onclick = () => {
      renderHeroSlide(heroIndex - 1)
      startHeroTimer()
    }
    $('heroNext').onclick = () => {
      renderHeroSlide(heroIndex + 1)
      startHeroTimer()
    }
  } else {
    controls.hidden = true
  }
  renderHeroSlide(heroIndex)
  startHeroTimer()
}

const heroEl = $('hero')
heroEl.addEventListener('mouseenter', () => {
  heroPaused = true
  stopHeroTimer()
})
heroEl.addEventListener('mouseleave', () => {
  heroPaused = false
  startHeroTimer()
})
heroEl.addEventListener('focusin', () => {
  heroPaused = true
  stopHeroTimer()
})
heroEl.addEventListener('focusout', () => {
  heroPaused = false
  startHeroTimer()
})

// -------- 课程目录与多语种专区 --------
function options(id, list, chosenId) {
  const el = $(id)
  el.replaceChildren(
    ...list.map(o => {
      const disabled = id === 'language' && !groups.some(g => g.l.id === o.id)
      const option = new Option(o.name + (disabled ? ' · 筹备中' : ''), o.id)
      option.disabled = disabled
      return option
    })
  )
  el.value = chosenId
}

function choose(list) {
  if (!list.length) return
  const g = list.find(g => g.path === read('group:' + list[0].l.id)) || list[0]
  activeTopic = '全部'
  location.hash = 'list/' + g.path
}

$('language').onchange = e => choose(groups.filter(g => g.l.id === e.target.value))
$('volume').onchange = e => choose(groups.filter(g => g.b === current.b && g.v.id === e.target.value))

function renderLanguageHub() {
  const container = $('langGrid')
  const doneSet = getDoneSet()
  const cards = catalog.map(l => {
    const langGroups = groups.filter(g => g.l.id === l.id)
    const totalLessons = langGroups.reduce((acc, g) => acc + g.items.length, 0)
    const doneLessons = langGroups.reduce(
      (acc, g) => acc + g.items.filter(x => doneSet.has(x.key)).length,
      0
    )

    const card = document.createElement('div')
    card.className = 'lang-card' + (current && current.l.id === l.id ? ' active' : '')
    if (totalLessons > 0) {
      card.setAttribute('role', 'button')
      card.tabIndex = 0
    } else {
      card.style.cursor = 'default'
    }

    const greeting = document.createElement('div')
    greeting.className = 'lang-greeting'
    greeting.dir = 'auto'
    greeting.textContent = l.greeting || '✦'

    const nameRow = document.createElement('div')
    nameRow.className = 'lang-name'
    const nameSpan = document.createElement('span')
    nameSpan.textContent = l.name
    const badge = document.createElement('span')
    if (totalLessons > 0) {
      badge.className = 'badge badge-ok'
      badge.textContent = `${totalLessons} 课`
    } else {
      badge.className = 'badge badge-muted'
      badge.textContent = '筹备中'
    }
    nameRow.append(nameSpan, badge)

    const desc = document.createElement('p')
    desc.textContent =
      totalLessons > 0
        ? `已完成 ${doneLessons} / ${totalLessons} 课 · 点击切换课程`
        : l.tagline || '课程筹备中，敬请期待。'

    card.append(greeting, nameRow, desc)

    if (totalLessons > 0) {
      const handleClick = () => choose(langGroups)
      card.onclick = handleClick
      card.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }
    }
    return card
  })
  container.replaceChildren(...cards)
}

function renderTopicPills(items) {
  const topics = ['全部', ...new Set(items.map(x => x.topic).filter(Boolean))]
  const bar = $('topicPills')
  if (topics.length <= 2) {
    bar.hidden = true
    return
  }
  bar.hidden = false
  bar.replaceChildren(
    ...topics.map(t => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'topic-pill' + (activeTopic === t ? ' active' : '')
      btn.textContent = t
      btn.onclick = () => {
        activeTopic = t
        show(current)
      }
      return btn
    })
  )
}

function show(g) {
  current = g
  const { l, b, v, items, path } = g
  save('last', path)
  save('group:' + l.id, path)
  options('language', catalog, l.id)
  options(
    'volume',
    b.volumes.filter(o => o.lessons.length),
    v.id
  )

  $('heading').textContent = l.name + '学习模块'

  const doneSet = getDoneSet()
  const doneCount = items.filter(x => doneSet.has(x.key)).length
  $('count').textContent = `共 ${items.length} 课`
  $('progressBadge').textContent = `已学习 ${doneCount} / ${items.length}`

  renderTopicPills(items)

  const visibleItems =
    activeTopic === '全部' ? items : items.filter(x => x.topic === activeTopic)

  const cardsEl = $('cards')
  if (!visibleItems.length) {
    cardsEl.innerHTML = '<div class="empty-state">当前分类暂无课程。</div>'
  } else {
    cardsEl.replaceChildren(
      ...visibleItems.map(x => {
        const idx = items.indexOf(x)
        const a = document.createElement('a')
        a.className = 'card'
        if (x.isExternal && x.openMode === 'external') {
          a.href = x.targetUrl
          a.target = '_blank'
          a.rel = 'noopener noreferrer'
          a.onclick = () => save(path, x.key)
        } else {
          a.href = '#' + x.key
        }

        const art = document.createElement('div')
        art.className = 'art'
        const img = document.createElement('img')
        img.alt = x.title
        img.src = x.cover || l.hero || 'campus.png'
        if (x.cover === 'hello.svg') img.className = 'wide'
        art.append(img)

        const body = document.createElement('div')
        body.className = 'card-body'

        const tags = document.createElement('div')
        tags.className = 'card-tags'
        const indexEl = document.createElement('span')
        indexEl.className = 'card-index'
        indexEl.textContent = '第 ' + String(idx + 1).padStart(2, '0') + ' 课' + (x.topic ? ' · ' + x.topic : '')
        tags.append(indexEl)

        if (doneSet.has(x.key)) {
          const bDone = document.createElement('span')
          bDone.className = 'badge badge-ok'
          bDone.textContent = '✓ 已学'
          tags.append(bDone)
        }
        if (/\.pdf(\?|$)/i.test(x.targetUrl || '')) {
          const bPdf = document.createElement('span')
          bPdf.className = 'badge badge-muted'
          bPdf.textContent = 'PDF'
          tags.append(bPdf)
        }
        if (x.isExternal) {
          const bExt = document.createElement('span')
          bExt.className = 'badge badge-amber'
          bExt.textContent = x.openMode === 'external' ? '外链 ↗' : '外链互动'
          tags.append(bExt)
        }

        const h3 = document.createElement('h3')
        h3.textContent = x.title

        const em = document.createElement('em')
        em.dir = 'auto'
        em.lang = l.id
        em.textContent = x.subtitle || ''

        body.append(tags, h3, em)

        const arrow = document.createElement('span')
        arrow.className = 'card-arrow'
        arrow.textContent = '↗'

        a.append(art, body, arrow)
        return a
      })
    )
  }

  renderLanguageHub()
}

function updateDoneButton(key) {
  const btn = $('markDone')
  const isDone = getDoneSet().has(key)
  btn.textContent = isDone ? '✓ 已学习' : '标记已学'
  btn.classList.toggle('done', isDone)
}

function route() {
  const hash = location.hash.slice(1)
  const entry = links.get(['001', '002'].includes(hash) ? 'ar/intro/01/' + hash : hash)
  const g =
    entry?.g ||
    groups.find(h => 'list/' + h.path === hash) ||
    groups.find(h => h.path === read('last')) ||
    groups[0]

  if (entry) save(g.path, entry.x.key)
  show(g)

  const overlay = $('lesson')
  overlay.hidden = !entry
  document.body.style.overflow = entry ? 'hidden' : ''
  document.querySelector('main').inert = Boolean(entry)
  document.querySelector('header').inert = Boolean(entry)

  if (!entry) {
    frame.removeAttribute('src')
    startHeroTimer()
    if (hash.startsWith('list/') || hash === 'courses') {
      $('courses').scrollIntoView()
    } else if (hash === 'languages' || hash === 'about') {
      $(hash).scrollIntoView()
    }
    return
  }

  stopHeroTimer()
  const { x } = entry
  const i = g.items.indexOf(x)
  const next = g.items[i + 1]
  const target = next || g.items[i - 1]
  $('nameplate').textContent = frame.title = x.title
  $('openRaw').href = x.targetUrl
  $('next').hidden = !target
  $('next').href = target ? '#' + target.key : '#courses'
  $('next').textContent = next ? '下一课 →' : '← 上一课'
  updateDoneButton(x.key)
  $('markDone').onclick = () => {
    const nowDone = toggleDone(x.key)
    updateDoneButton(x.key)
    show(g)
    showToast(nowDone ? '已标记为学习完成' : '已取消完成标记')
  }
  frame.src = x.targetUrl
}

// -------- 全屏可拖拽互动吉祥物浮窗 --------
function initMascot() {
  const widget = $('mascotWidget')
  const fab = $('mascotFab')
  const panel = $('mascotPanel')
  const tip = $('mascotTip')
  const restore = $('mascotRestore')

  const phraseBank = (typeof mascotPhrases !== 'undefined' && mascotPhrases)
    ? mascotPhrases
    : { ar: { name: '阿拉伯语', bcp: 'ar-SA', items: [{ text: 'أَهْلًا وَسَهْلًا', zh: '欢迎 / 你好' }] } }
  const petReplies = [
    '呼噜呼噜～今天也要一起开口说外语哦！',
    '你摸到我的耳机啦！准备好听对话了吗？',
    '棒棒哒～坚持每天跟读一句就会超厉害！',
    '开心转圈圈！需要我教你一句新打招呼吗？',
  ]
  let phraseIdx = -1
  let currentPhrase = null

  function clampPosition(left, top) {
    const w = fab.offsetWidth || 92
    const h = fab.offsetHeight || 92
    const maxL = Math.max(8, window.innerWidth - w - 8)
    const maxT = Math.max(8, window.innerHeight - h - 8)
    return {
      left: Math.min(Math.max(8, left), maxL),
      top: Math.min(Math.max(8, top), maxT),
    }
  }

  function applyPosition(left, top) {
    const c = clampPosition(left, top)
    widget.style.left = c.left + 'px'
    widget.style.top = c.top + 'px'
    widget.style.right = 'auto'
    widget.style.bottom = 'auto'
    updatePanelPlacement(c.left, c.top)
    return c
  }

  function updatePanelPlacement(left, top) {
    panel.classList.toggle('pos-left', left < window.innerWidth * 0.45)
    panel.classList.toggle('pos-bottom', top < 250)
  }

  function burstSparkles() {
    const rect = fab.getBoundingClientRect()
    const symbols = ['✦', '♥', '♪', '★']
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('span')
      s.className = 'mascot-sparkle'
      s.textContent = symbols[i % symbols.length]
      s.style.color = i % 2 === 0 ? '#ff9b30' : '#4931dc'
      s.style.left = rect.left + rect.width * (0.28 + i * 0.14) + 'px'
      s.style.top = rect.top + 8 + 'px'
      s.style.setProperty('--dx', (i - 1.5) * 18 + 'px')
      document.body.append(s)
      setTimeout(() => s.remove(), 950)
    }
  }

  function bounce() {
    fab.classList.remove('is-bouncing')
    void fab.offsetWidth
    fab.classList.add('is-bouncing')
  }

  // Restore saved position & visibility
  const savedPos = readJSON(MASCOT_POS_KEY, null)
  if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
    applyPosition(savedPos.left, savedPos.top)
  }
  if (read(MASCOT_HIDDEN_KEY) === '1') {
    widget.hidden = true
    restore.hidden = false
  }

  window.addEventListener('resize', () => {
    if (widget.style.left) {
      applyPosition(parseFloat(widget.style.left), parseFloat(widget.style.top))
    }
  })

  // Drag vs click using Pointer Events
  let dragging = false
  let moved = false
  let startX = 0
  let startY = 0
  let originL = 0
  let originT = 0

  fab.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    dragging = true
    moved = false
    startX = e.clientX
    startY = e.clientY
    const rect = widget.getBoundingClientRect()
    originL = rect.left
    originT = rect.top
    fab.setPointerCapture(e.pointerId)
  })

  fab.addEventListener('pointermove', e => {
    if (!dragging) return
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    if (!moved && Math.hypot(dx, dy) > 5) moved = true
    if (moved) {
      applyPosition(originL + dx, originT + dy)
    }
  })

  fab.addEventListener('pointerup', e => {
    if (!dragging) return
    dragging = false
    try {
      fab.releasePointerCapture(e.pointerId)
    } catch {}
    if (moved) {
      const pos = applyPosition(parseFloat(widget.style.left), parseFloat(widget.style.top))
      saveJSON(MASCOT_POS_KEY, pos)
      return
    }
    // Quick click/tap -> toggle interactive panel
    const rect = widget.getBoundingClientRect()
    updatePanelPlacement(rect.left, rect.top)
    panel.hidden = !panel.hidden
    tip.hidden = !panel.hidden
    bounce()
    burstSparkles()
  })

  const langSel = $('mpLangSelect')
  const langIdxMap = {}

  function showPhraseFor(code) {
    const bank = phraseBank[code] || phraseBank.ar
    const nextIdx = ((langIdxMap[code] ?? -1) + 1) % bank.items.length
    langIdxMap[code] = nextIdx
    const item = bank.items[nextIdx]
    currentPhrase = { lang: bank.name, bcp: bank.bcp, text: item.text, zh: item.zh }
    $('mpLang').textContent = bank.name
    $('mpText').textContent = item.text
    $('mpText').lang = bank.bcp
    $('mpZh').textContent = item.zh
    $('mascotPhrase').hidden = false
    $('btnSpeak').hidden = !('speechSynthesis' in window)
    $('btnPhrase').textContent = '换一句'
    $('mascotSay').textContent = `跟我读这句${bank.name}吧：`
    bounce()
  }

  // Interactive buttons
  $('btnPhrase').onclick = () => showPhraseFor(langSel.value)
  langSel.onchange = () => {
    if (!$('mascotPhrase').hidden) showPhraseFor(langSel.value)
  }

  $('btnSpeak').onclick = () => {
    if (!currentPhrase || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(currentPhrase.text)
    utter.lang = currentPhrase.bcp
    utter.rate = 0.9
    window.speechSynthesis.speak(utter)
    bounce()
  }

  $('btnPet').onclick = () => {
    const reply = petReplies[Math.floor(Math.random() * petReplies.length)]
    $('mascotSay').textContent = reply
    bounce()
    burstSparkles()
  }

  $('btnResume').onclick = () => {
    const g = current || groups[0]
    if (!g) return
    const savedKey = read(g.path)
    const target = g.items.find(x => x.key === savedKey) || g.items[0]
    panel.hidden = true
    tip.hidden = false
    if (target.isExternal && target.openMode === 'external') {
      window.open(target.targetUrl, '_blank', 'noopener,noreferrer')
    } else {
      location.hash = '#' + target.key
    }
  }

  $('mascotMinimize').onclick = () => {
    panel.hidden = true
    widget.hidden = true
    restore.hidden = false
    save(MASCOT_HIDDEN_KEY, '1')
  }

  restore.onclick = () => {
    restore.hidden = true
    widget.hidden = false
    save(MASCOT_HIDDEN_KEY, '0')
    bounce()
  }
}

// -------- 线上自动识别 banners/ 顶部轮播图 --------
async function autoDiscoverTopBanners() {
  if (!/^https?:$/.test(location.protocol)) return
  const existingSrcs = new Set(runtimeBanners.map(b => b.image))
  let added = false

  for (const slot of BANNER_SLOTS) {
    for (const ext of ['png', 'jpg', 'webp']) {
      const url = `banners/${slot}.${ext}`
      if (existingSrcs.has(url)) break
      try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' })
        const ct = res.headers.get('content-type') || ''
        if (res.ok && ct.startsWith('image/')) {
          runtimeBanners.push({
            image: url,
            eyebrow: 'FunLingo · 多语种互动剧场',
            title: '从一句你好，到开口对话。',
            desc: '听角色对话，点词看释义，再跟读一遍。',
            ctaText: '▶　开始学习',
            ctaHref: '#courses',
          })
          existingSrcs.add(url)
          added = true
          break
        }
      } catch {}
    }
  }

  if (added) {
    setupHeroCarousel()
  }
}

// -------- 线上自动识别预留语种课程文件夹 --------
async function autoDiscoverDroppedLessons() {
  if (!/^https?:$/.test(location.protocol)) return
  const siteTitle = document.title.trim()
  const checks = []

  for (const l of catalog) {
    let book = (l.books || []).find(b => b.id === 'intro')
    let vol = book ? (book.volumes || []).find(v => v.id === '01') : null
    const existingIds = new Set(vol ? vol.lessons.map(x => x.id) : [])

    for (const slotId of AUTO_SLOTS) {
      if (existingIds.has(slotId)) continue
      const url = `${l.id}/intro/01/${slotId}/index.html`
      checks.push(
        (async () => {
          try {
            const head = await fetch(url, { method: 'HEAD', cache: 'no-store' })
            const ct = head.headers.get('content-type') || ''
            if (!head.ok || (ct && !ct.includes('text/html'))) return false

            const res = await fetch(url, { cache: 'no-store' })
            const html = await res.text()
            const m = html.match(/<title[^>]*>([^<]+)<\/title>/i)
            const rawTitle = m ? m[1].trim() : ''
            if (rawTitle === siteTitle) return false

            const cleanTitle = rawTitle || `${l.name} 第 ${slotId} 课`
            if (!l.books) l.books = []
            if (!book) {
              book = { id: 'intro', name: '入门系列', volumes: [] }
              l.books.push(book)
            }
            if (!vol) {
              vol = { id: '01', name: '第一册', lessons: [] }
              book.volumes.push(vol)
            }
            vol.lessons.push({
              id: slotId,
              title: cleanTitle,
              topic: '课程',
              subtitle: l.greeting || '',
              cover: l.hero || 'campus.png',
              featured: false,
            })
            vol.lessons.sort((a, b) => a.id.localeCompare(b.id))
            return true
          } catch {
            return false
          }
        })()
      )
    }
  }

  const results = await Promise.all(checks)
  if (results.some(Boolean)) {
    rebuildIndex()
    if (current) {
      const updated = groups.find(g => g.path === current.path) || groups[0]
      show(updated)
    }
  }
}

rebuildIndex()
setupHeroCarousel()
initMascot()
window.onhashchange = route
route()
autoDiscoverTopBanners()
autoDiscoverDroppedLessons()
autoDiscoverMaterials()


// -------- 黑白天主题与太阳 / 月亮签名联动切换 --------
const THEME_KEY = 'theme_v1'

function applyTheme(mode) {
  const isDark = mode === 'dark'
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
  const btn = $('themeToggle')
  if (btn) {
    btn.textContent = isDark ? '☀️' : '🌙'
    btn.title = isDark ? '切换为白天模式（太阳签名）' : '切换为夜间模式（月亮签名）'
    btn.setAttribute('aria-label', btn.title)
  }
  const sigSrc = isDark ? 'signature-night.jpg' : 'signature-day.jpg'
  const sigImg = $('sigImg')
  const sigModalImg = $('sigModalImg')
  if (sigImg) sigImg.src = sigSrc
  if (sigModalImg) sigModalImg.src = sigSrc
}

function initThemeAndSignature() {
  const saved = read(THEME_KEY)
  const initial = saved === 'dark' || saved === 'light' ? saved : 'light'
  applyTheme(initial)

  const toggle = $('themeToggle')
  if (toggle) {
    toggle.onclick = () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      save(THEME_KEY, next)
      applyTheme(next)
      showToast(next === 'dark' ? '已切换至夜间模式（月亮签名）' : '已切换至白天模式（太阳签名）')
    }
  }

  const sigBtn = $('sigBtn')
  const sigModal = $('sigModal')
  const sigClose = $('sigClose')
  if (sigBtn && sigModal && sigClose) {
    const closeModal = () => {
      sigModal.hidden = true
      document.body.style.overflow = $('lesson').hidden ? '' : 'hidden'
    }
    sigBtn.onclick = () => {
      sigModal.hidden = false
      document.body.style.overflow = 'hidden'
    }
    sigClose.onclick = closeModal
    sigModal.onclick = e => {
      if (e.target === sigModal) closeModal()
    }
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !sigModal.hidden) closeModal()
    })
  }
}

initThemeAndSignature()


// -------- 线上自动识别「日常资料」文件夹（HTML / PDF） --------
async function autoDiscoverMaterials() {
  if (!/^https?:$/.test(location.protocol)) return
  const siteTitle = document.title.trim()
  const checks = []

  for (const l of catalog) {
    let book = (l.books || []).find(b => b.id === 'intro')
    let vol = book ? (book.volumes || []).find(v => v.id === 'materials') : null
    const existingIds = new Set(vol ? vol.lessons.map(x => x.id) : [])

    for (const slotId of AUTO_SLOTS) {
      if (existingIds.has(slotId)) continue
      const htmlUrl = `${l.id}/intro/materials/${slotId}/index.html`
      const pdfUrl = `${l.id}/intro/materials/${slotId}/file.pdf`
      checks.push(
        (async () => {
          // 优先检查 index.html
          try {
            const head = await fetch(htmlUrl, { method: 'HEAD', cache: 'no-store' })
            const ct = head.headers.get('content-type') || ''
            if (head.ok && (!ct || ct.includes('text/html'))) {
              const res = await fetch(htmlUrl, { cache: 'no-store' })
              const html = await res.text()
              const m = html.match(/<title[^>]*>([^<]+)<\/title>/i)
              const rawTitle = m ? m[1].trim() : ''
              if (rawTitle !== siteTitle) {
                if (!l.books) l.books = []
                if (!book) {
                  book = { id: 'intro', name: '入门系列', volumes: [] }
                  l.books.push(book)
                }
                if (!vol) {
                  vol = { id: 'materials', name: '日常资料', lessons: [] }
                  book.volumes.push(vol)
                }
                vol.lessons.push({
                  id: slotId,
                  title: rawTitle || `${l.name}资料 ${slotId}`,
                  topic: '资料',
                  subtitle: 'HTML 资料',
                  cover: l.hero || 'campus.png',
                  file: 'index.html',
                })
                vol.lessons.sort((a, b) => a.id.localeCompare(b.id))
                return true
              }
            }
          } catch {}

          // 再检查 file.pdf
          try {
            const head = await fetch(pdfUrl, { method: 'HEAD', cache: 'no-store' })
            const ct = head.headers.get('content-type') || ''
            if (head.ok && ct.includes('pdf')) {
              if (!l.books) l.books = []
              if (!book) {
                book = { id: 'intro', name: '入门系列', volumes: [] }
                l.books.push(book)
              }
              if (!vol) {
                vol = { id: 'materials', name: '日常资料', lessons: [] }
                book.volumes.push(vol)
              }
              vol.lessons.push({
                id: slotId,
                title: `${l.name} PDF 资料 ${slotId}`,
                topic: 'PDF',
                subtitle: '点击在线阅读或新窗口下载',
                cover: l.hero || 'campus.png',
                file: 'file.pdf',
              })
              vol.lessons.sort((a, b) => a.id.localeCompare(b.id))
              return true
            }
          } catch {}
          return false
        })()
      )
    }
  }

  const results = await Promise.all(checks)
  if (results.some(Boolean)) {
    rebuildIndex()
    if (current) {
      const updated = groups.find(g => g.path === current.path) || groups[0]
      show(updated)
    }
  }
}
