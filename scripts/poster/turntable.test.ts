import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { test } from "node:test"
import { titleSize } from "../../components/poster/fit"
import { SERVICE_MOTIFS, motifFile, motifOfProject } from "../../components/poster/motifs"
import { viewAt, wayThrough } from "../../components/poster/turntable"

test("the way through the window runs from the lower to the upper edge", () => {
  assert.equal(wayThrough(900, 300, 900), 0)
  assert.equal(wayThrough(300, 300, 900), 0.5)
  assert.equal(wayThrough(-300, 300, 900), 1)
  assert.equal(wayThrough(5000, 300, 900), 0, "still far below")
})

test("every turn shows a view that exists", () => {
  assert.equal(viewAt(0, 20), 0)
  assert.equal(viewAt(0.5, 20), 10)
  assert.equal(viewAt(1, 20), 19)
  assert.equal(viewAt(1.4, 20), 19)
  assert.equal(viewAt(-1, 20), 0)
})

test("a project gets its picture by a word in its slug, any other the punched cards", () => {
  assert.equal(motifOfProject("medical-db-migration-fr-be"), "spools")
  assert.equal(motifOfProject("fragebogen-schnittstelle"), "clipboard")
  assert.equal(motifOfProject("something-new"), "cards")
})

test("every picture is there", () => {
  const slugs = ["flowlychat", "home-network", "questionnaire", "migration", "blogpilot", "project-gotthard", "other"]
  for (const motif of [...Object.values(SERVICE_MOTIFS), ...slugs.map(motifOfProject)]) {
    assert.ok(existsSync(`public${motifFile(motif)}`), motif)
  }
})

test("titles are set smaller the more they have to say", () => {
  assert.equal(titleSize("Projekte"), "short")
  assert.equal(titleSize("Datenbank-Migration Frankreich und Belgien"), "very-long")
  assert.equal(titleSize("Seite nicht gefunden"), "long")
})
