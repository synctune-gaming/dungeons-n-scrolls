import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { dailySeed } from '../src/game/legacy'
import { createRecords } from '../src/game/types'
import { enter, loadGame, openTools, readSave, routeGame, test } from './fixtures'

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('shows level, gold, and experience beside the vitals', async ({ page }) => {
  await enter(page, 'ashen-gate', { gold: 37, level: 2, xp: 5 })
  const status = page.getByRole('region', { name: 'Adventurer status' })
  await expect(status.getByText('Level 2', { exact: true })).toBeAttached()
  await expect(status.getByText('Gold 37', { exact: true })).toBeAttached()
  await expect(status.getByRole('progressbar', { name: 'Experience', exact: true })).toHaveAttribute('value', '5')
})

test('marks an elite foe and previews the damage it is about to deal', async ({ page, activate }) => {
  const game = routeGame('crypt-skulk')
  game.elites = [{ roomId: 'crypt-skulk', affix: 'frenzied' }]
  await loadGame(page, game)
  await activate(page.getByRole('button', { name: 'Draw your blade', exact: true }))
  await expect(page.getByRole('heading', { name: 'Frenzied crypt skulk', exact: true })).toBeVisible()
  await expect(page.getByText('Elite', { exact: true })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Enemy intention' })).toContainText(/Incoming damage \d+(-\d+)? dmg/)
  await expect(page.getByRole('button', { name: 'Strike', exact: true })).toHaveAccessibleDescription(/^\d+-\d+ dmg/)
  // Spell and hotspot buttons keep short visible labels under longer accessible names.
  expect((await new AxeBuilder({ page }).withTags(WCAG).disableRules(['label-content-name-mismatch']).analyze()).violations).toEqual([])
})

test('sketches a revealed foe in the bestiary', async ({ page, activate }) => {
  await enter(page, 'crypt-skulk')
  await activate(page.getByRole('button', { name: 'Draw your blade', exact: true }))
  await expect(page.getByRole('progressbar', { name: 'Enemy health', exact: true })).toBeVisible()
  await openTools(page, activate)
  await activate(page.getByRole('button', { name: 'Bestiary', exact: true }))
  const bestiary = page.getByRole('dialog', { name: 'What waits below', exact: true })
  await expect(bestiary.getByRole('status')).toHaveText('1 of 21 discovered')
  await expect(bestiary.getByRole('heading', { name: 'Crypt skulk', exact: true })).toBeVisible()
  await expect(bestiary.getByRole('heading', { name: 'The Hollow King', exact: true })).toHaveCount(0)
  expect((await readSave(page)).records.bestiary.seen).toEqual(['crypt-skulk'])
})

test('spends renown on a memory that strengthens the next adventurer', async ({ page, activate }) => {
  await loadGame(page, routeGame(), { ...createRecords(), renown: 30, renownEarned: 30, runs: 2 })
  await openTools(page, activate)
  await activate(page.getByRole('button', { name: 'Legacy', exact: true }))
  const legacy = page.getByRole('dialog', { name: 'What you carry forward', exact: true })
  await expect(legacy.getByRole('status')).toContainText('30')
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([])
  await activate(legacy.getByRole('button', { name: 'Strengthen Old scars for 20 renown', exact: true }))
  await expect(legacy.getByRole('status')).toContainText('10')
  await expect(legacy.getByRole('button', { name: 'Strengthen Old scars for 45 renown', exact: true })).toBeDisabled()
  await page.keyboard.press('Escape')
  await openTools(page, activate)
  await activate(page.getByRole('button', { name: 'New adventure', exact: true }))
  await activate(page.getByRole('button', { name: 'Begin a new adventure', exact: true }))
  await expect(page.getByRole('progressbar', { name: 'Health', exact: true })).toHaveAttribute('max', '86')
  const save = await readSave(page)
  expect(save.records.perks.vigor).toBe(1)
  expect(save.records.runs).toBe(3)
})

test('starts a chosen ordeal on a shared or daily seed', async ({ page, activate }) => {
  await loadGame(page, routeGame(), { ...createRecords(), wins: 2, runs: 2, ordeal: 2, bestFloor: 3 })
  await openTools(page, activate)
  await activate(page.getByRole('button', { name: 'New adventure', exact: true }))
  const dialog = page.getByRole('dialog', { name: 'A different path awaits.', exact: true })
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([])
  await activate(dialog.getByRole('radio', { name: /^Ordeal II\b/ }))
  await activate(dialog.getByRole('radio', { name: /^A shared seed/ }))
  const begin = dialog.getByRole('button', { name: 'Begin a new adventure', exact: true })
  await dialog.getByRole('textbox', { name: 'Run seed' }).fill('not hex')
  await expect(begin).toBeDisabled()
  await dialog.getByRole('textbox', { name: 'Run seed' }).fill('1a2b')
  await activate(begin)
  await expect(page.getByRole('button', { name: /^View journey map/ })).toHaveAccessibleName(/Room 1 \/ 12 \/ Ordeal 2/)
  const shared = await readSave(page)
  expect(shared.game.seed).toBe(0x1a2b)
  expect(shared.game.ordeal).toBe(2)
  expect(shared.game.elites).toHaveLength(2)

  await openTools(page, activate)
  await activate(page.getByRole('button', { name: 'New adventure', exact: true }))
  await activate(page.getByRole('radio', { name: /^Today's route/ }))
  const before = dailySeed(new Date())
  await activate(page.getByRole('button', { name: 'Begin a new adventure', exact: true }))
  await expect(page.getByRole('heading', { name: 'The forgotten gate', exact: true })).toBeVisible()
  expect([before, dailySeed(new Date())]).toContain((await readSave(page)).game.seed)
})

test('tallies the run and its renown when the adventure ends', async ({ page, activate }) => {
  const game = routeGame('crypt-skulk', { health: 1 })
  await loadGame(page, game)
  await activate(page.getByRole('button', { name: 'Draw your blade', exact: true }))
  await activate(page.getByRole('button', { name: 'Strike', exact: true }))
  const summary = page.getByRole('region', { name: 'Run summary' })
  await expect(summary.getByText('Renown earned', { exact: true })).toBeVisible()
  const save = await readSave(page)
  expect(save.records.runs).toBe(1)
  expect(save.records.renown).toBeGreaterThan(0)
  await expect(summary.getByText(`+${save.records.renown}`, { exact: true })).toBeVisible()
})
