import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

// The Markdown document remains the single editable source.
// Rendering is local and never starts the app or contacts external services.
const root = process.cwd()
const source = path.join(root, 'docs/COMPETITION_PROPOSAL.md')
const assetDir = path.join(root, 'docs/assets/proposal-2026')
const scratch = path.join(root, '.npm-cache/proposal-pdf')
// `--private` builds the copy submitted to the jury: demo-account passwords come from the
// git-ignored .env.juri and the PDF goes to the git-ignored submission/ folder. The default
// build is the public copy kept in the repository, without credentials.
const privateCopy = process.argv.includes('--private')
// File name required by the guidebook: CABANGLOMBA_NAMAKELOMPOK_ASALKAMPUS.
const fileName = 'WEBDEVELOPMENT_semogabisamagang_INSTITUTTEKNOLOGIDEL.pdf'
const output = privateCopy
  ? path.join(root, 'submission', fileName)
  : path.join(root, 'docs', fileName)
if (privateCopy) {
  process.loadEnvFile(path.join(root, '.env.juri'))
  await mkdir(path.dirname(output), { recursive: true })
}
const fills = {
  JURI_PELAPOR_PASSWORD: privateCopy ? `\`${process.env.JURI_PELAPOR_PASSWORD}\`` : 'Tercantum pada salinan juri',
  JURI_PETUGAS_PASSWORD: privateCopy ? `\`${process.env.JURI_PETUGAS_PASSWORD}\`` : 'Tercantum pada salinan juri',
}
if (privateCopy && (!process.env.JURI_PELAPOR_PASSWORD || !process.env.JURI_PETUGAS_PASSWORD)) throw new Error('.env.juri is missing a demo password')
await mkdir(assetDir, { recursive: true })
await mkdir(scratch, { recursive: true })
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function svg(content, height = 560) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="${height}" viewBox="0 0 900 ${height}"><defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8" fill="none" stroke="#53655B" stroke-width="1.5"/></marker></defs><style>text{font-family:'Times New Roman',serif;font-size:21px;fill:#1E3028}.small{font-size:19px;fill:#43574A}.title{font-size:23px;font-weight:bold}.box{fill:#F2F5EF;stroke:#748779;stroke-width:1.5}.white{fill:white;stroke:#748779;stroke-width:1.5}.arrow{fill:none;stroke:#53655B;stroke-width:2;marker-end:url(#arrow)}</style><rect width="900" height="${height}" fill="white"/>${content}</svg>`
}
function box(x, y, w, h, title, lines = [], white = false) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${white ? 'white' : 'box'}"/><text x="${x + w / 2}" y="${y + 32}" text-anchor="middle" class="title">${escape(title)}</text>${lines.map((line, i) => `<text x="${x + w / 2}" y="${y + 62 + i * 27}" text-anchor="middle" class="small">${escape(line)}</text>`).join('')}`
}
const arrow = (x1, y1, x2, y2) => `<path class="arrow" d="M${x1} ${y1} L${x2} ${y2}"/>`
await writeFile(path.join(assetDir, 'architecture.svg'), svg([
  box(260, 12, 380, 96, 'Browser • Nuxt / Vue', ['Publik · pelapor · petugas'], true),
  arrow(450, 108, 450, 147),
  box(140, 155, 620, 110, 'Server Nuxt • API dan service', ['Sesi / peran · origin · validasi · batas permintaan', 'Kredensial layanan disimpan pada server']),
  arrow(230, 265, 150, 331), arrow(450, 265, 450, 331), arrow(670, 265, 750, 331),
  box(10, 340, 280, 120, 'Supabase', ['Auth dan sesi', 'PostgreSQL / RLS / RPC']),
  box(310, 340, 280, 120, 'Storage privat', ['Unggah → validasi', 'Bukti tersegel / thumbnail']),
  box(610, 340, 280, 120, 'Gemini API', ['Foto + teks → JSON', 'Validasi → simpan hasil']),
  '<text x="450" y="514" text-anchor="middle" class="small">Database: draf · laporan · analisis · prioritas · riwayat tindakan</text>',
].join(''), 550))
await writeFile(path.join(assetDir, 'user-flow.svg'), svg([
  box(245, 5, 410, 82, 'Foto dan cerita pelapor', ['Pilih asisten atau formulir manual'], true),
  arrow(350, 87, 220, 130), arrow(550, 87, 690, 130),
  box(20, 140, 400, 109, 'Jalur asisten AI', ['Pengamatan terpisah + pertanyaan', 'Jawaban → draf yang diperiksa']),
  box(480, 140, 400, 109, 'Jalur manual', ['Judul, kategori, dan deskripsi', 'Tanpa ketergantungan pada AI']),
  arrow(220, 249, 365, 292), arrow(690, 249, 535, 292),
  box(170, 303, 560, 90, 'Waktu / lokasi → konfirmasi → simpan', ['Analisis awal dan prioritas untuk pemeriksaan']),
  arrow(450, 393, 450, 430),
  box(130, 440, 640, 88, 'Petugas meninjau bukti dan konteks', ['Verifikasi · minta informasi · tolak']),
  arrow(450, 528, 450, 564),
  '<text x="470" y="554" class="small">Jika terverifikasi</text>',
  box(130, 574, 640, 88, 'Tindak lanjut → selesai → riwayat', ['Ringkasan publik memerlukan persetujuan tersendiri']),
].join(''), 680))

const pngUri = async name => `data:image/jpeg;base64,${(await sharp(path.join(assetDir, name)).jpeg({ quality: 93, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer()).toString('base64')}`
await writeFile(path.join(assetDir, 'mobile-pair.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="844" viewBox="0 0 840 844"><rect width="840" height="844" fill="white"/><image x="0" y="0" width="390" height="844" href="${await pngUri('home-mobile.png')}"/><image x="450" y="0" width="390" height="844" href="${await pngUri('report-mobile.png')}"/></svg>`)

const text = (await readFile(source, 'utf8')).replace(/\{\{([A-Z_]+)\}\}/g, (token, key) => {
  if (!(key in fills)) throw new Error(`Unknown proposal placeholder ${token}`)
  return fills[key]
})
const mediaUrls = new Map()
for (const match of text.matchAll(/!\[[^\]]*\]\(([^)]+\.png)\)/g)) {
  const local = path.resolve(path.dirname(source), match[1])
  if (!local.startsWith(root + path.sep)) throw new Error('Image path must remain inside the repository')
  if (!mediaUrls.has(local)) mediaUrls.set(local, `data:image/jpeg;base64,${(await sharp(local).jpeg({ quality: 93, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer()).toString('base64')}`)
}
// `<!-- page: name -->` starts a new sheet; `<!-- page: name flow -->` continues on the current one.
const groups = [...text.matchAll(/<!-- page: ([a-z-]+)( flow)? -->\s*([\s\S]*?)(?=<!-- page: |$)/g)].map(match => ({ id: match[1], flow: Boolean(match[2]), markdown: match[3] }))
if (groups.length < 12) throw new Error('Proposal page markers are missing')
// The six parts required by the Web Development branch (guidebook page 23).
const expected = ['1. PENDAHULUAN', '2. SOLUSI DAN NILAI INOVASI', '3. TARGET PENGGUNA DAN FITUR UTAMA', '4. ARSITEKTUR SISTEM DAN SPESIFIKASI TEKNOLOGI', '5. PETUNJUK PENGGUNAAN DAN HASIL IMPLEMENTASI', '6. POTENSI PENGEMBANGAN']
for (const section of expected) if (!text.includes(`## ${section}\n`) && !text.includes(`## ${section}\r\n`)) throw new Error(`Required section missing: ${section}`)
let headingId = 0
const headings = [], figures = []
function inline(raw) {
  return escape(raw)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[(\d+)\]/g, '<a class="citation" href="#ref-$1">[$1]</a>')
}
function render(markdown, groupId) {
  const lines = markdown.split(/\r?\n/), out = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (line === '<!-- generated-toc -->') { out.push('<nav class="toc" data-toc aria-label="Daftar isi"></nav>'); continue }
    if (line === '<!-- generated-figures -->') { out.push('<nav class="toc figures-toc" data-figures aria-label="Daftar gambar"></nav>'); continue }
    const heading = /^(#{1,3}) (.+)$/.exec(line)
    if (heading) {
      const level = heading[1].length, id = `section-${++headingId}`
      out.push(`<h${level} id="${id}">${inline(heading[2])}</h${level}>`)
      if (level > 1) headings.push({ id, title: heading[2], level, groupId })
      continue
    }
    const img = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line)
    if (img) {
      const local = path.resolve(path.dirname(source), img[2])
      if (!local.startsWith(root + path.sep)) throw new Error('Image path must remain inside the repository')
      const isLogo = groupId === 'cover', id = isLogo ? 'cover-logo' : `figure-${figures.length + 1}`
      if (!isLogo) figures.push({ id, title: img[1], groupId })
      out.push(`<figure id="${id}" class="${isLogo ? 'cover-logo' : 'figure'}"><img src="${mediaUrls.get(local) ?? pathToFileURL(local).href}" alt="${escape(img[1])}">${isLogo ? '' : `<figcaption>${inline(img[1])}</figcaption>`}</figure>`)
      continue
    }
    if (line.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const row = lines[i].trim()
        if (!/^\|[\s:|-]+\|$/.test(row)) rows.push(row.slice(1, -1).split('|').map(cell => cell.trim()))
        i++
      }
      i--
      out.push(`<table data-src="${groupId}"><thead><tr>${rows[0].map(cell => `<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row => `<tr>${row.map(cell => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
      continue
    }
    if (/^\d+\. /.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\. /.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\. /, '')); i++ }
      i--
      out.push(`<ol>${items.map(item => `<li>${inline(item)}</li>`).join('')}</ol>`)
      continue
    }
    if (line.startsWith('> ')) { out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`); continue }
    const para = [line]
    while (i + 1 < lines.length && lines[i + 1].trim() && !/^(#|!\[|\||<!--|\d+\. |>|\*\*)/.test(lines[i + 1].trim())) para.push(lines[++i].trim())
    const reference = /^\[(\d+)\] /.exec(line), title = /^\*\*[^*]+\*\*$/.test(line)
    out.push(`<p${reference ? ` class="reference" id="ref-${reference[1]}"` : title ? ' class="standalone-title"' : ''}>${inline(para.join(' '))}</p>`)
  }
  return out.join('\n')
}
const sections = groups.map(group => `<section class="source-group" data-group="${group.id}"${group.flow ? ' data-flow' : ''}>${render(group.markdown, group.id)}</section>`).join('\n')
const stylesheet = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html,body { margin: 0; padding: 0; background: white; color: #151B17; font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; }
.sheet { width: 210mm; height: 297mm; position: relative; padding: 25.4mm; break-after: page; }
.sheet:last-child { break-after: auto; }
.sheet-body { height: 246.2mm; display: flow-root; }
h1,h2,h3 { font-size: 12pt; line-height: 1.5; font-weight: bold; color: #172E23; margin: 0 0 4mm; break-after: avoid; }
h1,h2 { text-align: center; }
h2:not(:first-child) { margin-top: 9mm; }
h3 { margin-top: 4mm; }
p { text-align: justify; margin: 0 0 3mm; orphans: 3; widows: 3; }
strong { font-weight: bold; }
a { color: #214F3B; text-decoration: none; overflow-wrap: anywhere; }
.citation { color: inherit; }
code { font-family: "Times New Roman", Times, serif; overflow-wrap: anywhere; }
ol { margin: 0 0 3mm; padding-left: 7mm; }
li { margin: 0 0 1.5mm; padding-left: 1mm; text-align: justify; }
table { width: 100%; border-collapse: collapse; margin: 3mm 0 4mm; line-height: 1.25; font-size: 12pt; table-layout: fixed; }
th,td { text-align: left; vertical-align: top; padding: 2.2mm 2.3mm; border: .25mm solid #A3B1A1; overflow-wrap: anywhere; }
th { font-weight: bold; background: #EEF2E9; }
table:has(th:nth-child(2):last-child) th:first-child { width: 31%; }
blockquote { margin: 4mm 0; padding: 3mm 4mm; border-left: .7mm solid #557255; background: #F5F7F1; text-align: left; }
.standalone-title { font-weight: bold; text-align: left; margin: 0 0 3mm; }
.figure { margin: 4mm 0; text-align: center; break-inside: avoid; }
.figure img { display: block; width: 100%; max-height: 100mm; object-fit: contain; margin: 0 auto; }
figcaption { text-align: center; font-size: 10.5pt; line-height: 1.25; margin-top: 2mm; color: #27382A; }
.sheet[data-group="architecture"] .figure img { max-height: 92mm; }
.sheet[data-group^="ui-"] .figure { margin: 2mm 0; }
.sheet[data-group^="ui-"] .figure img { max-height: 98mm; }
.sheet[data-group="ui-citizen"] .figure img { max-height: 76mm; }
.sheet[data-group="ui-insight"] .figure img { max-height: 92mm; }
.sheet[data-group="ui-map"] .figure img { max-height: 92mm; }
.sheet[data-group="ui-map"] .figure:last-of-type img { max-height: 112mm; }
.sheet[data-group="ui-map"] .figure img[src$="mobile-pair.svg"] { max-height: 84mm; }
table[data-src="rubric"] th:first-child { width: 32%; }
table[data-src="rubric"] th:nth-child(2) { width: 13%; }
/* Column widths follow each table's content, so short labels do not squeeze long descriptions. */
table[data-src="solution"]:has(th:nth-child(3)) th:first-child { width: 30%; }
table[data-src="solution"]:has(th:nth-child(3)) th:nth-child(2) { width: 24%; }
table[data-src="users"] th:first-child { width: 22%; }
table[data-src="users"] th:nth-child(2) { width: 37%; }
table[data-src="features"]:has(th:nth-child(2):last-child) th:first-child { width: 25%; }
table[data-src="features"]:has(th:nth-child(3)) th:first-child { width: 26%; }
table[data-src="features"]:has(th:nth-child(3)) th:nth-child(2) { width: 12%; }
table[data-src="architecture"]:has(th:nth-child(2):last-child) th:first-child { width: 23%; }
table[data-src="testing"]:has(th:nth-child(2):last-child) th:first-child { width: 25%; }
.sheet[data-group="guide"] table th:first-child { width: 44%; }
.sheet[data-group="guide"] table:has(th:nth-child(3)) th:first-child { width: 18%; }
.sheet[data-group="guide"] table:has(th:nth-child(3)) th:nth-child(2) { width: 44%; }
.sheet[data-group="guide"] td code { overflow-wrap: normal; white-space: nowrap; }
.reference { line-height: 1.35; margin-bottom: 4mm; text-align: left; }
.sheet[data-group="cover"] .sheet-body { display: flex; flex-direction: column; align-items: center; text-align: center; }
.sheet[data-group="cover"] h1 { margin-bottom: 0; color: inherit; }
.sheet[data-group="cover"] h1:nth-child(2) { text-transform: uppercase; margin-top: 0; letter-spacing: .04em; }
.sheet[data-group="cover"] p { text-align: center; margin-bottom: 1mm; }
.sheet[data-group="cover"] table { margin: 7mm 0 12mm; }
.sheet[data-group="cover"] th:first-child { width: 55%; }
.sheet[data-group="cover"] th:nth-child(2) { width: 23%; }
.sheet[data-group="cover"] th:nth-child(3) { width: 22%; }
/* The links on the cover are a plain, centred list, not a second ruled table. */
.sheet[data-group="cover"] table:has(th:nth-child(2):last-child) { width: auto; table-layout: auto; margin: 0; }
.sheet[data-group="cover"] table:has(th:nth-child(2):last-child) thead { display: none; }
.sheet[data-group="cover"] table:has(th:nth-child(2):last-child) td { border: 0; padding: .9mm 0; }
.sheet[data-group="cover"] table:has(th:nth-child(2):last-child) td:first-child { padding-right: 2.5mm; }
.sheet[data-group="cover"] table:has(th:nth-child(2):last-child) td:first-child::after { content: ":"; float: right; margin-left: 5mm; }
/* The competition and organiser block sits at the foot of the cover. */
.sheet[data-group="cover"] table + p { margin-top: auto; }
.sheet[data-group="cover"] td,.sheet[data-group="cover"] th { font-size: 12pt; padding: 2.1mm; }
.cover-logo { margin: 10mm 0 9mm; }
.cover-logo img { width: 29mm; height: 29mm; }
/* Title, product name and subtitle read as one block; the theme block and the logo get air around them. */
.sheet[data-group="cover"] h1 + h1 + p { margin-top: 4mm; }
.sheet[data-group="cover"] h1 + h1 + p + p { margin-top: 9mm; }
.sheet[data-group="preface"] p:nth-last-child(-n+2) { text-align: right; }
.page-header { position: absolute; top: 15mm; left: 25.4mm; right: 25.4mm; display: flex; justify-content: space-between; border-bottom: .2mm solid #D2D9D0; font-size: 9pt; line-height: 1.4; padding-bottom: 1mm; color: #516351; }
.page-footer { position: absolute; bottom: 13mm; left: 25.4mm; right: 25.4mm; display: flex; justify-content: space-between; font-size: 10.5pt; line-height: 1.5; color: #405340; }
.toc-row { display: flex; align-items: baseline; gap: 1.5mm; font-size: 12pt; line-height: 1.25; padding: .55mm 0; color: #151B17; }
.toc-row .dots { flex: 1; min-width: 4mm; border-bottom: .2mm dotted #718071; }
.toc-row .page-number { min-width: 7mm; text-align: right; }
.toc-row.level-3 { padding-left: 5mm; }
.toc-row.level-2 { font-weight: bold; margin-top: 1mm; }
.figures-toc .toc-row { font-weight: normal; margin: 0 0 1.6mm; }
.figures-toc .toc-row .label { max-width: 140mm; }
@media screen { body { background: #E8EBE5; } .sheet { margin: 10mm auto; background: white; box-shadow: 0 1mm 4mm #0002; } }
`
const htmlPath = path.join(scratch, 'proposal.html')
await writeFile(htmlPath, `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>RimbaGuard - Proposal Web Development IT Competition 2026</title><meta name="author" content="Tim semogabisamagang — Institut Teknologi Del"><style>${stylesheet}</style></head><body><div id="source">${sections}</div><main id="pages"></main></body></html>`)
const candidates = [process.env.RIMBAGUARD_PDF_BROWSER_PATH, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'), process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'), process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe')].filter(Boolean)
let executablePath
for (const candidate of candidates) { try { await access(candidate); executablePath = candidate; break } catch {} }
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) })
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 } })
  await page.route(/^https?:\/\//, route => route.abort())
  await page.goto(pathToFileURL(htmlPath).href)
  await page.emulateMedia({ media: 'print' })
  await page.evaluate(() => document.fonts.ready)
  const imageErrors = await page.evaluate(async () => {
    const result = []
    for (const image of document.images) { try { await image.decode() } catch { result.push(image.alt) } }
    return result
  })
  if (imageErrors.length) throw new Error(`Images failed: ${imageErrors.join(', ')}`)
  const pagination = await page.evaluate(({ headings, figures }) => {
    const pages = document.querySelector('#pages')
    const sources = [...document.querySelectorAll('.source-group')]
    const toc = list => list.map(item => `<a class="toc-row level-${item.level ?? 3}" href="#${item.id}"><span class="label">${item.title}</span><span class="dots"></span><span class="page-number" data-target="${item.id}">00</span></a>`).join('')
    document.querySelector('[data-toc]').innerHTML = toc(headings)
    const figureList = document.querySelector('[data-figures]')
    if (figureList) figureList.innerHTML = toc(figures)
    const overflow = body => body.scrollHeight > body.clientHeight + 1
    function newSheet(group) {
      const sheet = document.createElement('article')
      sheet.className = 'sheet'; sheet.dataset.group = group
      sheet.innerHTML = `<div class="sheet-body"></div>${group === 'cover' ? '' : '<div class="page-header"><span>RimbaGuard</span><span>Proposal Web Development · IT Competition 2026</span></div><div class="page-footer"><span>Tim semogabisamagang · Institut Teknologi Del</span><span class="folio"></span></div>'}`
      pages.append(sheet)
      return sheet.querySelector('.sheet-body')
    }
    function place(node, body, group) {
      body.append(node)
      if (!overflow(body)) return body
      node.remove()
      if (node.tagName === 'TABLE') {
        const rows = [...node.querySelectorAll('tbody tr')]
        let table = node.cloneNode(true)
        table.querySelector('tbody').replaceChildren()
        body.append(table)
        for (const row of rows) {
          table.querySelector('tbody').append(row)
          if (overflow(body)) {
            row.remove()
            if (!table.querySelector('tbody').children.length) table.remove()
            body = newSheet(group)
            table = node.cloneNode(true)
            table.querySelector('tbody').replaceChildren(row)
            body.append(table)
            if (overflow(body)) throw new Error(`Table row exceeds page: ${group}`)
          }
        }
        return body
      }
      if (!body.children.length) throw new Error(`Block exceeds page: ${group}`)
      const previous = body.lastElementChild
      const moveHeading = previous && (/^H[123]$/.test(previous.tagName) || previous.classList.contains('standalone-title'))
      body = newSheet(group)
      if (moveHeading) body.append(previous)
      body.append(node)
      if (overflow(body)) throw new Error(`Block exceeds page: ${group}`)
      return body
    }
    let body = null
    for (const source of sources) {
      if (!body || !source.hasAttribute('data-flow')) body = newSheet(source.dataset.group)
      for (const node of [...source.children]) body = place(node, body, source.dataset.group)
    }
    document.querySelector('#source').remove()
    const roman = value => { const pairs = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let out = ''; for (const [n, symbol] of pairs) while (value >= n) { out += symbol; value -= n } return out }
    let front = 0, bodyNumber = 0
    const sheets = [...pages.children]
    for (const sheet of sheets) {
      if (sheet.dataset.group === 'cover') continue
      const number = ['preface', 'contents', 'figures'].includes(sheet.dataset.group) ? roman(++front) : String(++bodyNumber)
      sheet.dataset.folio = number
      sheet.querySelector('.folio').textContent = number
    }
    for (const number of document.querySelectorAll('[data-target]')) {
      const target = document.getElementById(number.dataset.target)
      if (!target) throw new Error('TOC target is missing')
      number.textContent = target.closest('.sheet').dataset.folio
    }
    return sheets.map((sheet, index) => ({ physicalPage: index + 1, group: sheet.dataset.group, folio: sheet.dataset.folio ?? null, usedPx: sheet.querySelector('.sheet-body').scrollHeight, heightPx: sheet.querySelector('.sheet-body').clientHeight, text: sheet.querySelector('.sheet-body').innerText.slice(0, 85) }))
  }, { headings, figures })
  const layoutErrors = await page.evaluate(() => {
    const issues = []
    for (const sheet of document.querySelectorAll('.sheet')) {
      const body = sheet.querySelector('.sheet-body'), bounds = body.getBoundingClientRect()
      for (const child of body.children) {
        const r = child.getBoundingClientRect()
        if (r.bottom > bounds.bottom + 1 || r.right > bounds.right + 1 || r.left < bounds.left - 1) issues.push({ group: sheet.dataset.group, tag: child.tagName })
      }
    }
    return issues
  })
  if (layoutErrors.length) throw new Error(`Print layout overflow: ${JSON.stringify(layoutErrors)}`)
  await writeFile(htmlPath, await page.content())
  await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
  await writeFile(path.join(scratch, 'pagination.json'), JSON.stringify(pagination, null, 2) + '\n')
  console.log(JSON.stringify({ passed: true, pdf: path.relative(root, output), pages: pagination.length, requiredSections: expected.length, figures: figures.length, networkRequestsAllowed: false, layoutOverflow: 0 }))
} finally { await browser.close() }
