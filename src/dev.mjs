import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))
const args = process.argv.slice(2).filter(arg => arg !== '--strictPort').map(arg => arg.replace(/^--host(?==|$)/, '--ip'))
const configHome = fileURLToPath(new URL('../.wrangler/config/', import.meta.url))
mkdirSync(configHome, { recursive: true })
const child = spawn(process.execPath, [wrangler, 'dev', ...args], { stdio: 'inherit', env: { ...process.env, XDG_CONFIG_HOME: configHome } })
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('exit', code => { process.exitCode = code ?? 1 })
