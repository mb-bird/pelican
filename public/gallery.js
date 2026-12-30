const $ = s => document.querySelector(s)
const models = window.PELICAN_MODELS || []
const promptText = window.PELICAN_PROMPT || 'Generate an SVG of a pelican riding a bicycle.'

let english = false
let activeProvider = 'ALL'
let searchQuery = ''
let stageMode = 'paper'
let compareMode = false
let selectedIds = new Set()
let currentIndex = 0
let filteredModels = [...models]
const svgCache = new Map()
const blobUrlCache = new Map()

async function fetchSvgText(url) {
  if (svgCache.has(url)) return svgCache.get(url)
  const res = await fetch(url)
  if (!res.ok) throw new Error('HTTP ' + res.status)
  const txt = await res.text()
  svgCache.set(url, txt)
  return txt
}

async function getSafeSvgUrl(url) {
  if (blobUrlCache.has(url)) return blobUrlCache.get(url)
  const txt = await fetchSvgText(url)
  const blobUrl = URL.createObjectURL(new Blob([txt], { type: 'image/svg+xml;charset=utf-8' }))
  blobUrlCache.set(url, blobUrl)
  return blobUrl
}

function attachSvgImg(img, url, altText) {
  img.alt = altText
  img.onerror = async () => {
    if (img.dataset.retried) return
    img.dataset.retried = '1'
    try { img.src = await getSafeSvgUrl(url) } catch {}
  }
  img.src = blobUrlCache.get(url) || url
}

$('#prompt-text').textContent = promptText

const t = (zh, en) => (english ? en : zh)
const modelName = m => (english && m.modelEn ? m.modelEn : m.model)
const modelNote = m => (english && m.noteEn ? m.noteEn : (m.note || ''))

/* ---------- 双语切换 ---------- */
function applyLang() {
  document.documentElement.lang = english ? 'en' : 'zh-CN'
  document.title = english ? 'Zasmia · Pelican on a Bicycle' : 'Zasmia · 鹈鹕骑自行车模型画廊'
  $('#lang').textContent = english ? '中文' : 'EN'
  $('#search').placeholder = t('搜索模型名或备注…', 'Search model or notes…')
  for (const el of document.querySelectorAll('[data-en]')) {
    el.dataset.zh ??= el.textContent
    el.textContent = english ? el.dataset.en : el.dataset.zh
  }
  renderProviders()
  renderGallery()
  updateCompareBar()
  if ($('#lightbox').open) renderLightbox()
}
$('#lang').onclick = () => {
  english = !english
  applyLang()
}

/* ---------- 复制统一提示词 ---------- */
$('#copy-prompt').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText)
    const btn = $('#copy-prompt')
    btn.textContent = t('已复制 ✓', 'Copied ✓')
    setTimeout(() => { btn.textContent = t('复制提示词', 'Copy prompt') }, 1800)
  } catch {
    prompt(t('请手动复制提示词：', 'Copy prompt:'), promptText)
  }
}

/* ---------- 画布底色切换 ---------- */
function setStageMode(mode) {
  stageMode = mode
  document.body.dataset.stage = mode
  $('#lb-visual').dataset.stage = mode
  document.querySelectorAll('#stage-seg button, #lb-stage-seg button').forEach(b => {
    b.classList.toggle('active', b.dataset.stage === mode)
  })
  document.querySelectorAll('.cmp-stage').forEach(el => {
    el.dataset.stage = mode
  })
}
$('#stage-seg').onclick = e => {
  const b = e.target.closest('button[data-stage]')
  if (b) setStageMode(b.dataset.stage)
}
$('#lb-stage-seg').onclick = e => {
  const b = e.target.closest('button[data-stage]')
  if (b) setStageMode(b.dataset.stage)
}

/* ---------- 厂商筛选 ---------- */
function renderProviders() {
  const box = $('#providers')
  const providers = ['ALL', ...new Set(models.map(m => m.provider).filter(Boolean))]
  box.innerHTML = ''
  providers.forEach(p => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = p === activeProvider ? 'active' : ''
    b.textContent = p === 'ALL' ? t('全部', 'All') : p
    b.onclick = () => {
      activeProvider = p
      renderProviders()
      renderGallery()
    }
    box.appendChild(b)
  })
}

$('#search').oninput = e => {
  searchQuery = e.target.value.trim().toLowerCase()
  renderGallery()
}

/* ---------- 对比模式 ---------- */
function updateCompareBar() {
  const bar = $('#compare-bar')
  bar.hidden = !compareMode
  $('#compare-btn').classList.toggle('active', compareMode)
  if (!compareMode) return
  const n = selectedIds.size
  $('#open-compare').disabled = n < 2
  if (models.length < 2) {
    $('#compare-status').textContent = t(
      '当前已收录 1 个模型。添加第 2 个模型后即可选中并排对比。',
      '1 model collected so far. Add a 2nd model to compare side by side.'
    )
  } else {
    $('#compare-status').textContent = t(
      `已选择 ${n} 个模型（至少选 2 个进行并排对比）`,
      `${n} selected (pick at least 2 to compare side by side)`
    )
  }
}

$('#compare-btn').onclick = () => {
  compareMode = !compareMode
  if (!compareMode) selectedIds.clear()
  updateCompareBar()
  renderGallery()
}
$('#exit-compare').onclick = () => {
  compareMode = false
  selectedIds.clear()
  updateCompareBar()
  renderGallery()
}

$('#open-compare').onclick = () => {
  const picked = models.filter(m => selectedIds.has(m.id))
  if (picked.length < 2) return
  const grid = $('#compare-grid')
  grid.innerHTML = ''
  picked.forEach(m => {
    const item = document.createElement('div')
    item.className = 'cmp-item'
    item.innerHTML = `
      <div class="cmp-stage" data-stage="${stageMode}"><img alt=""></div>
      <div class="cmp-info">
        <span>${m.provider} · ${m.date}</span>
        <strong></strong>
        <p></p>
      </div>
    `
    attachSvgImg(item.querySelector('img'), m.svg, modelName(m))
    item.querySelector('strong').textContent = modelName(m)
    item.querySelector('p').textContent = modelNote(m)
    grid.appendChild(item)
  })
  $('#compare-dialog').showModal()
}

/* ---------- 渲染画廊 ---------- */
function renderGallery() {
  $('#model-count').textContent = String(models.length)
  filteredModels = models.filter(m => {
    if (activeProvider !== 'ALL' && m.provider !== activeProvider) return false
    if (!searchQuery) return true
    const hay = `${m.model} ${m.modelEn || ''} ${m.provider || ''} ${m.note || ''} ${m.noteEn || ''} ${m.date || ''}`.toLowerCase()
    return hay.includes(searchQuery)
  })

  const grid = $('#gallery')
  grid.innerHTML = ''

  if (!filteredModels.length) {
    const empty = document.createElement('div')
    empty.className = 'empty'
    empty.textContent = t('没有找到匹配的模型作品。', 'No matching models found.')
    grid.appendChild(empty)
    return
  }

  filteredModels.forEach((m, idx) => {
    const card = document.createElement('article')
    const isSel = selectedIds.has(m.id)
    card.className = 'card' + (isSel ? ' selected' : '')

    const stage = document.createElement('div')
    stage.className = 'stage'
    stage.innerHTML = `<img alt="" loading="lazy">`
    attachSvgImg(stage.querySelector('img'), m.svg, modelName(m))

    if (compareMode) {
      const badge = document.createElement('span')
      badge.className = 'select-badge'
      badge.textContent = isSel ? '✓' : ''
      stage.appendChild(badge)
      stage.style.cursor = 'pointer'
      stage.onclick = () => toggleSelect(m.id)
    } else {
      stage.onclick = () => openLightbox(idx, 'visual')
    }

    const body = document.createElement('div')
    body.className = 'card-body'
    body.innerHTML = `
      <div class="card-meta">
        <span class="provider-tag"></span>
        <span>${m.date || ''}</span>
      </div>
      <h3></h3>
      <p></p>
      <div class="card-actions">
        <button type="button" class="mini-btn js-zoom">${t('放大查看', 'Zoom')}</button>
        <button type="button" class="mini-btn js-code">${t('查看源码', 'SVG Code')}</button>
        <a class="mini-btn" href="${m.svg}" download="${m.id}.svg">${t('下载', 'Save')}</a>
      </div>
    `
    body.querySelector('.provider-tag').textContent = m.provider || 'Model'
    body.querySelector('h3').textContent = modelName(m)
    body.querySelector('p').textContent = modelNote(m)
    body.querySelector('.js-zoom').onclick = () => openLightbox(idx, 'visual')
    body.querySelector('.js-code').onclick = () => openLightbox(idx, 'code')

    card.append(stage, body)
    grid.appendChild(card)
  })

  // 添加下一个模型的引导卡片（仅在未搜索筛选时显示）
  if (activeProvider === 'ALL' && !searchQuery) {
    const ph = document.createElement('article')
    ph.className = 'card-placeholder'
    ph.innerHTML = `
      <div class="plus">+</div>
      <h3>${t('下一位参赛模型', 'Next Model Exhibit')}</h3>
      <p>${t('用其他模型生成「鹈鹕骑自行车」的 SVG 后，按下面两步就能加入画廊：', 'Add a new model’s pelican SVG in two quick steps:')}</p>
      <ol>
        <li>${t('把文件保存到', 'Save the SVG to')} <code>pelican/svgs/模型名.svg</code></li>
        <li>${t('在', 'Add an entry in')} <code>pelican/models.js</code> ${t('新增一条记录', '')}</li>
      </ol>
    `
    grid.appendChild(ph)
  }
}

function toggleSelect(id) {
  if (selectedIds.has(id)) selectedIds.delete(id)
  else selectedIds.add(id)
  updateCompareBar()
  renderGallery()
}

/* ---------- 灯箱 & SVG 源码查看 ---------- */
const lightbox = $('#lightbox')
let lbView = 'visual'

function setLightboxView(view) {
  lbView = view
  $('#lb-visual').hidden = view !== 'visual'
  $('#lb-code-wrap').hidden = view !== 'code'
  document.querySelectorAll('#lb-view-seg button').forEach(b => {
    b.classList.toggle('active', b.dataset.view === view)
  })
  if (view === 'code') loadSvgCode(filteredModels[currentIndex])
}

async function loadSvgCode(m) {
  if (!m) return
  const codeEl = $('#lb-code')
  const infoEl = $('#lb-code-info')
  if (svgCache.has(m.svg)) {
    const txt = svgCache.get(m.svg)
    codeEl.textContent = txt
    infoEl.textContent = `${m.svg} · ${(txt.length / 1024).toFixed(1)} KB`
    return
  }
  codeEl.textContent = t('正在加载 SVG 源码…', 'Loading SVG source…')
  try {
    const txt = await fetchSvgText(m.svg)
    codeEl.textContent = txt
    infoEl.textContent = `${m.svg} · ${(txt.length / 1024).toFixed(1)} KB`
  } catch {
    infoEl.textContent = m.svg
    codeEl.textContent = t(
      '本地 file:// 协议下浏览器限制直接读取源码。运行 `python -m http.server 8080` 后访问即可在线查看与复制完整 SVG 源码，或直接点击右下角「下载 SVG」。',
      'Browser blocks fetching local files over file://. Serve via `python -m http.server 8080` to inspect source inline, or click Download SVG.'
    )
  }
}

function renderLightbox() {
  const m = filteredModels[currentIndex]
  if (!m) return
  $('#lb-meta').textContent = `${m.provider || 'Model'} · ${m.date || ''}`
  $('#lb-title').textContent = modelName(m)
  const lbImg = $('#lb-img')
  delete lbImg.dataset.retried
  attachSvgImg(lbImg, m.svg, modelName(m))
  $('#lb-note').textContent = modelNote(m)
  $('#lb-download').href = m.svg
  $('#lb-download').download = `${m.id}.svg`
  $('#lb-visual').dataset.stage = stageMode
  const multi = filteredModels.length > 1
  $('#lb-prev').disabled = !multi
  $('#lb-next').disabled = !multi
  setLightboxView(lbView)
}

function openLightbox(idx, view = 'visual') {
  currentIndex = idx
  lbView = view
  renderLightbox()
  if (!lightbox.open) lightbox.showModal()
}

$('#lb-view-seg').onclick = e => {
  const b = e.target.closest('button[data-view]')
  if (b) setLightboxView(b.dataset.view)
}
$('#lb-prev').onclick = () => {
  currentIndex = (currentIndex - 1 + filteredModels.length) % filteredModels.length
  renderLightbox()
}
$('#lb-next').onclick = () => {
  currentIndex = (currentIndex + 1) % filteredModels.length
  renderLightbox()
}
$('#lb-copy-code').onclick = async () => {
  const m = filteredModels[currentIndex]
  const txt = m && svgCache.get(m.svg)
  if (!txt) return
  try {
    await navigator.clipboard.writeText(txt)
    const btn = $('#lb-copy-code')
    btn.textContent = t('已复制 ✓', 'Copied ✓')
    setTimeout(() => { btn.textContent = t('复制源码', 'Copy SVG') }, 1800)
  } catch {}
}

document.querySelectorAll('dialog .close-btn').forEach(b => {
  b.onclick = () => b.closest('dialog').close()
})
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) d.close() })
})
addEventListener('keydown', e => {
  if (!lightbox.open || filteredModels.length < 2) return
  if (e.key === 'ArrowLeft') $('#lb-prev').click()
  else if (e.key === 'ArrowRight') $('#lb-next').click()
})

/* ---------- 初始化 ---------- */
const brandImg = document.querySelector('.brand img')
if (brandImg) {
  const fixBrand = () => attachSvgImg(brandImg, brandImg.getAttribute('src'), '')
  brandImg.addEventListener('error', fixBrand, { once: true })
  if (brandImg.complete && brandImg.naturalWidth === 0) fixBrand()
}
setStageMode('paper')
renderProviders()
renderGallery()
