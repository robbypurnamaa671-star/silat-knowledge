// End-to-end smoke test in a phone-sized Chrome window.
// Usage: npm run build && npx vite preview --port 4173 &  node scripts/smoke-test.mjs [url] [screenshotDir]
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const URL = process.argv[2] ?? 'http://localhost:4173/'
const SHOTS = process.argv[3] ?? ''
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome'
const results = []
const errors = []
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond })
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`)
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 393, height: 851 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'en-GB', colorScheme: 'light' })
const page = await ctx.newPage()
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(e.message))
page.setDefaultTimeout(10000)
const external = []
ctx.on('request', (r) => !r.url().startsWith(new globalThis.URL(URL).origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:') && external.push(r.url()))
process.on('uncaughtException', async (e) => {
  console.error('ERROR', e.message)
  await page.screenshot({ path: '/tmp/smoke-fail.png' }).catch(() => {})
  console.error('URL', page.url())
  process.exit(2)
})

const shot = async (name, full = false) => {
  if (!SHOTS) return
  fs.mkdirSync(SHOTS, { recursive: true })
  await page.locator('.pointer-events-auto.anim-pop').first().waitFor({ state: 'detached', timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: full })
}
const data = async () => {
  await page.waitForTimeout(250)
  return page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('silat-knowledge')
        r.onsuccess = () => {
          const db = r.result
          const names = ['progress', 'favorites', 'notes', 'collections', 'sessions', 'logs', 'activity']
          const tx = db.transaction(names)
          const out = {}
          let n = 0
          for (const s of names) {
            const g = tx.objectStore(s).getAll()
            g.onsuccess = () => {
              out[s] = g.result
              if (++n === names.length) {
                db.close()
                res(out)
              }
            }
          }
        }
      }),
  )
}
const go = async (hash) => {
  if (page.url().startsWith(URL)) await page.evaluate((h) => (location.hash = h), hash)
  else await page.goto(URL + '#' + hash)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(250)
}
const btn = (name) => page.getByRole('button', { name, exact: true }).first()
const text = (t) => page.getByText(t, { exact: false }).first()
const seen = (t) => text(t).waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false)
const confirm = async (label) => {
  await page.getByRole('alertdialog').getByRole('button', { name: label, exact: true }).click()
  await page.waitForTimeout(300)
}
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

// ---------- onboarding ----------
await page.goto(URL)
await page.waitForLoadState('networkidle')
ok('welcome screen shows', await seen('A companion, not a teacher'))
await shot('01-welcome')
await page.getByPlaceholder('Your name').fill('Hoho')
await btn('Explore first').click()
await page.waitForTimeout(300)
ok('dashboard greets by name', await seen(', Hoho'))
ok('daily tip shown', await seen('Daily silat knowledge'))
ok('continue learning suggests the first lesson', await seen('What is Pencak Silat?'))
await shot('02-home-new')

// ---------- navigation ----------
for (const [label, expect] of [
  ['Learn', 'Silat fundamentals'],
  ['Techniques', 'Technique, stance and footwork library'],
  ['Training', 'Personal training and practice center'],
  ['More', 'Silat Styles'],
  ['Home', 'Quick actions'],
]) {
  await page.getByRole('navigation').getByRole('link', { name: label }).click()
  await page.waitForTimeout(250)
  ok(`bottom nav: ${label}`, await text(expect).isVisible())
}
for (const [label, expect] of [
  ['Explore Techniques', 'Defensive techniques'],
  ['Learn Silat Basics', 'Introduction to Pencak Silat'],
  ['Browse Silat History', 'Key dates in modern pencak silat'],
  ['Start Training', 'Starter templates'],
  ['Open Glossary', 'Pencak Silat terms'],
  ['View Favorites', 'No favorites yet'],
]) {
  await go('/')
  await btn(label).click()
  await page.waitForTimeout(250)
  ok(`quick action: ${label}`, await text(expect).isVisible())
}
await go('/more')
for (const [label, expect] of [
  ['Silat Styles', 'do not share one lineage'],
  ['History and Culture', 'UNESCO recognition'],
  ['Philosophy', 'Training traditions'],
  ['Competition Rules', 'Check the exact rule edition'],
  ['Glossary', 'Pencak Silat terms'],
  ['Favorites', 'Collections'],
  ['Personal Notes', 'New note'],
  ['Learning Progress', 'Milestones'],
  ['Safety Guide', 'Warm-up principles'],
  ['Settings', 'Export backup'],
]) {
  await go('/more')
  await page.getByRole('button', { name: new RegExp('^' + label) }).first().click()
  await page.waitForTimeout(250)
  ok(`More menu: ${label}`, await text(expect).isVisible())
}

// ---------- learning ----------
await go('/learn')
await shot('03-learn')
await page.getByRole('button', { name: /Basic principles/ }).click()
await page.waitForTimeout(300)
ok('category lists 11 principle lessons', (await page.locator('main .divide-y > button').count()) === 11)
await go('/c/intro')
await btn('Beginner').click().catch(() => {})
await page.getByRole('button', { name: /What is Pencak Silat\?/ }).click()
await page.waitForTimeout(300)
ok('lesson shows required sections', (await seen('Important concepts')) && (await seen('Practical learning notes')) && (await seen('Common beginner mistakes')) && (await page.getByRole('heading', { name: 'Related' }).isVisible()))
ok('lesson shows sources', await seen('Traditions of Pencak Silat (Representative List'))
await btn('Mark as completed').click()
await page.waitForTimeout(300)
let d = await data()
ok('lesson marked completed', d.progress.find((p) => p.id === 'intro-what')?.status === 'completed')
await shot('04-lesson', false)
await page.getByRole('button', { name: /Completed · tap to undo/ }).click()
d = await data()
ok('completion can be undone', d.progress.find((p) => p.id === 'intro-what')?.status === 'in_progress')
await page.getByRole('button', { name: /Mark as completed/ }).click()

// ---------- technique page, favorites, note, collection ----------
await go('/a/kd-depan')
ok('stance diagram renders', await page.locator('figure svg').isVisible())
ok('stance page has body positioning and balance', (await seen('Basic body positioning')) && (await seen('Balance considerations')))
await shot('05-stance', true)
await page.getByRole('button', { name: 'Save Kuda-kuda depan to favorites' }).click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'Remove Kuda-kuda depan from favorites' }).click()
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'Save Kuda-kuda depan to favorites' }).click()
d = await data()
ok('favorite toggles without duplicates', d.favorites.filter((f) => f.id === 'kd-depan').length === 1)
await go('/a/sweep-sapuan')
ok('sweep page is labelled reference only', await seen('Educational reference only'))
await shot('06-sweep-reference')
await go('/a/leg-sabit')
await page.getByRole('button', { name: 'More actions' }).click()
await btn('Add to a collection').click()
await page.getByPlaceholder('New collection name').fill('Kicks to review')
await btn('Create').click()
await page.waitForTimeout(300)
d = await data()
ok('collection created with item', d.collections[0]?.name === 'Kicks to review' && d.collections[0].items.includes('leg-sabit'))
await page.getByRole('button', { name: 'Close' }).click()
await page.getByRole('button', { name: 'Add note' }).click()
await page.waitForTimeout(250)
await btn('Save').click()
ok('empty note is rejected', await seen('Write a title or some text first.'))
await page.getByPlaceholder('e.g. Correction from guru').fill('Pivot the supporting foot')
await page.getByPlaceholder('What did you learn').fill('Guru reminded me to pivot fully on sabit.')
await shot('07-note-editor')
await btn('Save').click()
await page.waitForTimeout(300)
d = await data()
ok('note saved and linked to the technique', d.notes[0]?.link?.id === 'leg-sabit')
ok('note listed on the technique page', await seen('Pivot the supporting foot'))
await go('/notes')
await page.getByRole('button', { name: /Pivot the supporting foot/ }).click()
await page.getByPlaceholder('e.g. Correction from guru').fill('Pivot the supporting foot (edited)')
await btn('Save').click()
await page.waitForTimeout(300)
d = await data()
ok('note edited', d.notes[0]?.title === 'Pivot the supporting foot (edited)')
await page.getByRole('button', { name: /Pivot the supporting foot \(edited\)/ }).click()
await btn('Delete note').click()
await confirm('Delete')
d = await data()
ok('note deleted', d.notes.length === 0)
await btn('Undo').click()
d = await data()
ok('note delete undone', d.notes.length === 1)

// ---------- technique library filters ----------
await go('/techniques')
await shot('08-techniques')
await page.getByRole('group', { name: 'Technique category' }).getByRole('button', { name: 'Leg' }).click()
const legRows = await page.locator('main').getByRole('button', { name: /Tendangan|kick|leg|Balance and recovery/i }).count()
ok('leg filter shows leg techniques only', legRows >= 5 && !(await text('Tangkisan').isVisible()))
await page.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: 'Intermediate' }).click()
ok('difficulty filter narrows list', (await seen('Tendangan samping')) && !(await text('Tendangan depan').isVisible()))
await page.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: 'All levels' }).click()
await page.getByRole('group', { name: 'Technique category' }).getByRole('button', { name: 'All' }).click()
await page.getByLabel('Search techniques').fill('zzzz')
ok('no-match empty state', await seen('No matches'))
await btn('Clear filters').click()
await page.getByRole('tab', { name: 'Stances' }).click()
ok('stances tab', await seen('Kuda-kuda tengah'))
await page.getByRole('tab', { name: 'Footwork' }).click()
ok('footwork tab', await seen('Basic forward steps'))

// ---------- glossary & search ----------
await go('/glossary')
await page.getByLabel('Search glossary').fill('kuda kuda')
ok('glossary search handles spelling variants', await page.getByRole('button', { name: /^Kuda-kuda/ }).isVisible())
await page.getByLabel('Search glossary').fill('')
await shot('09-glossary')
await page.getByRole('button', { name: /^Jurus/ }).click()
await page.getByRole('button', { name: 'Save Jurus to favorites' }).click()
await shot('10-glossary-term')
await go('/search')
await page.getByLabel('Search everything').fill('cimande')
await page.waitForTimeout(250)
ok('global search finds style', await page.getByRole('button', { name: /Cimande/ }).first().isVisible())
await page.getByLabel('Search everything').fill('tendangan')
await page.getByRole('group', { name: 'Filter results' }).getByRole('button', { name: /^Glossary/ }).click()
ok('search filter limits to glossary', (await page.locator('main').getByText('Glossary ·').count()) > 0 && (await page.locator('main').getByText('Technique ·').count()) === 0)
await page.getByRole('group', { name: 'Filter results' }).getByRole('button', { name: /^All/ }).click()
await page.getByLabel('Search everything').fill('pivot fully')
ok('search includes personal notes', await page.getByRole('button', { name: /Pivot the supporting foot/ }).isVisible())
await page.getByLabel('Search everything').fill('tangk')
ok('search suggestions', await page.getByLabel('Suggestions').getByRole('button', { name: 'Tangkisan' }).first().isVisible())
await page.getByLabel('Search everything').fill('sabit')
await shot('11-search')

// ---------- training: create session ----------
await go('/training/new')
await btn('Create session').click()
ok('session validation', (await seen('Give the session a name.')) && (await seen('Add at least one exercise.')))
await page.getByPlaceholder('e.g. Morning stances').fill('Morning stances')
await btn('Add exercises').click()
await page.getByRole('checkbox', { name: /Stance holds/ }).click()
await page.getByRole('checkbox', { name: /Bodyweight squats/ }).click()
await btn('Add 2 exercises').click()
await page.getByLabel('Stance holds duration in seconds').fill('5')
await page.getByLabel('Stance holds sets').fill('1')
await page.getByLabel('Rest seconds').fill('0')
await page.getByLabel('Bodyweight squats sets').fill('0')
await btn('Create session').click()
ok('invalid sets rejected', await seen('Sets must be 1–20.'))
await page.getByLabel('Bodyweight squats sets').fill('1')
await shot('12-session-form')
await btn('Create session').click()
await page.waitForTimeout(300)
d = await data()
ok('session saved', d.sessions[0]?.name === 'Morning stances' && d.sessions[0].exercises.length === 2)
await shot('13-session-detail')
await btn('Start session').click()
await page.waitForTimeout(300)
ok('runner shows first exercise', await page.getByRole('heading', { name: 'Stance holds' }).isVisible())
await shot('14-timer-ready')
await page.getByRole('button', { name: 'Start' }).click()
await page.waitForTimeout(1500)
const t1 = await page.getByRole('timer').textContent()
ok('countdown runs', t1 === '0:04' || t1 === '0:03', t1)
await page.getByRole('button', { name: 'Pause' }).click()
await page.waitForTimeout(1200)
ok('pause stops the clock', (await page.getByRole('timer').textContent()) === t1)
await shot('15-timer-paused')
await page.getByRole('button', { name: 'Start' }).click()
await page.waitForTimeout(5000)
ok('auto-advances to reps step', await page.getByRole('heading', { name: 'Bodyweight squats' }).isVisible())
await btn('Done').click()
await page.waitForTimeout(300)
ok('session completes', await seen('Session complete'))
await page.getByPlaceholder('Observations').fill('Felt stable today.')
await shot('16-session-complete')
await btn('Save to history').click()
await page.waitForTimeout(400)
d = await data()
ok('training log saved with exercises and notes', d.logs.length === 1 && d.logs[0].completed && d.logs[0].exercises.length === 2 && d.logs[0].notes === 'Felt stable today.' && d.logs[0].activeSec >= 4)

// interrupted session
await go('/training/timer')
await page.getByLabel('Work seconds').fill('60')
await page.getByLabel('Rest seconds').fill('10')
await page.getByLabel('Rounds').fill('3')
await shot('17-simple-timer')
await btn('Start timer').click()
await page.getByRole('button', { name: 'Start' }).click()
await page.waitForTimeout(2200)
await page.reload()
await page.waitForTimeout(800)
ok('interrupted run resumes paused after restart', (await seen('Paused')) && (await page.getByRole('timer').textContent()) <= '0:58')
await page.getByRole('button', { name: 'End session' }).click()
await btn('Leave for now (resume later)').click()
await page.waitForTimeout(300)
ok('unfinished session card on Training', await seen('Unfinished session'))
await shot('18-training')
await btn('Save as partial').click()
await page.waitForTimeout(300)
d = await data()
ok('partial session saved', d.logs.length === 2 && d.logs.some((l) => !l.completed))
await go('/training/history')
ok('history chart uses stored data', !(await text('No training recorded in this period yet.').isVisible()))
await shot('19-history')

// template
await go('/training')
await page.getByRole('button', { name: 'Use' }).first().click()
await page.waitForTimeout(300)
ok('template copied into sessions', await seen('Beginner fundamentals (about 15 min)'))

// ---------- progress, dashboard ----------
await go('/progress')
await shot('20-progress')
await page.getByRole('tab', { name: 'Milestones' }).click()
ok('milestones achieved from real data', (await page.getByText('Achieved').count()) >= 2)
ok('milestones disclaimer', await seen('not martial arts ranks'))
await shot('21-milestones')
await go('/')
ok('dashboard shows recently viewed', await seen('Recently viewed'))
ok('dashboard shows favorites', await seen('Saved favorites'))
await shot('22-home', true)

// ---------- backup & restore ----------
await go('/settings')
const [dl] = await Promise.all([page.waitForEvent('download'), btn('Export backup').click()])
const backupPath = '/tmp/silat-backup.json'
await dl.saveAs(backupPath)
const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'))
ok('backup contains data', backup.app === 'silat-knowledge' && backup.data.logs.length === 2 && backup.data.notes.length === 1)
fs.writeFileSync('/tmp/bad.json', '{"hello": 1}')
await page.locator('input[type=file]').setInputFiles('/tmp/bad.json')
ok('invalid backup rejected', await seen('not a Silat Knowledge backup'))
d = await data()
ok('invalid backup changes nothing', d.logs.length === 2)
await btn('Clear all data').click()
await confirm('Clear everything')
d = await data()
ok('clear all data', d.logs.length === 0 && d.notes.length === 0)
await page.locator('input[type=file]').setInputFiles(backupPath)
await page.waitForTimeout(300)
await confirm('Restore')
d = await data()
ok('restore brings data back', d.logs.length === 2 && d.notes.length === 1 && d.favorites.length === 2)
ok('safety copies listed', await seen('Before restoring a backup'))
await shot('23-settings', true)

// ---------- persistence ----------
await page.reload()
await page.waitForTimeout(600)
await go('/favorites')
ok('data persists after restart', (await seen('Kuda-kuda depan')) && (await seen('Jurus')))

// ---------- dark theme ----------
await go('/settings')
await page.getByRole('tab', { name: /Dark/ }).click()
await go('/')
ok('dark theme applied', await page.evaluate(() => document.documentElement.classList.contains('dark')))
await shot('24-home-dark')
await go('/a/kd-tengah')
await shot('25-stance-dark')
await go('/training/history')
await shot('26-history-dark')
await go('/settings')
await page.getByRole('tab', { name: 'Light' }).click()

// ---------- layouts ----------
for (const w of [320, 412, 768]) {
  await page.setViewportSize({ width: w, height: 800 })
  let worst = 0
  let worstAt = ''
  for (const r of ['/', '/learn', '/techniques', '/training', '/more', '/a/kd-depan', '/glossary', '/training/history', '/settings', '/progress']) {
    await go(r)
    const o = await overflow()
    if (o > worst) worstAt = r + ' ' + (await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest('.overflow-x-auto')).slice(0, 2).map((e) => e.tagName + '.' + String(e.className?.baseVal ?? e.className).slice(0, 50)).join(', ')))
    worst = Math.max(worst, o)
  }
  ok(`no horizontal overflow at ${w}px`, worst <= 0, `overflow ${worst} ${worstAt}`)
}
await page.setViewportSize({ width: 393, height: 851 })

ok('no request left the app', external.length === 0, external.slice(0, 3).join(' '))
ok('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
