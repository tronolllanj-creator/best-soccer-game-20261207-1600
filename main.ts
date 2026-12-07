import { buildDossier } from './vendor/makefun-game.ts'
import * as fs from 'node:fs'
import * as path from 'node:path'

async function main() {
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output dir'
  
  if (!fs.existsSync(out)) {
    fs.mkdirSync(out, { recursive: true })
  }

  const gameDir = path.join(out, 'game')
  if (!fs.existsSync(gameDir)) {
    fs.mkdirSync(gameDir, { recursive: true })
  }

  const srcDir = path.resolve('game')
  if (fs.existsSync(srcDir)) {
    const entries = fs.readdirSync(srcDir, { withFileTypes: true })
    for (const entry of entries) {
      const srcPath = path.join(srcDir, entry.name)
      const destPath = path.join(gameDir, entry.name)
      if (entry.isDirectory()) {
        fs.cpSync(srcPath, destPath, { recursive: true })
      } else {
        fs.copyFileSync(srcPath, destPath)
      }
    }
  }

  const screenshotsDir = path.join(out, 'screenshots')
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true })
  }

  const srcScreenshots = path.resolve('screenshots')
  if (fs.existsSync(srcScreenshots)) {
    fs.cpSync(srcScreenshots, screenshotsDir, { recursive: true })
  }

  fs.writeFileSync(path.join(out, 'dossier.json'), buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  }))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
