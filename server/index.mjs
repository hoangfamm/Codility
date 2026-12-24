import { createServer } from 'node:http'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.PORT || 8080)
const DATA_DIR = process.env.DATA_DIR || '/data'
const STATE_FILE = join(DATA_DIR, 'trip-state.json')
const DIST_DIR = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist')
const MAX_BODY = 8 * 1024 * 1024

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

let writeQueue = Promise.resolve()

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function send(res, status, body, headers = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...CORS_HEADERS,
    ...headers,
  })
  res.end(payload)
}

async function readState() {
  try {
    const raw = await readFile(STATE_FILE, 'utf8')
    return JSON.parse(raw)
  } catch (error) {
    if (error && error.code === 'ENOENT') return null
    throw error
  }
}

async function writeState(state) {
  await mkdir(DATA_DIR, { recursive: true })
  const tmp = `${STATE_FILE}.${process.pid}.tmp`
  await writeFile(tmp, JSON.stringify(state))
  await rename(tmp, STATE_FILE)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('payload too large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function isStatePayload(value) {
  return (
    value &&
    typeof value === 'object' &&
    value.trip &&
    Array.isArray(value.trip.days) &&
    Array.isArray(value.expenses) &&
    Array.isArray(value.notes) &&
    Array.isArray(value.photos) &&
    Number.isFinite(value.updatedAt)
  )
}

async function handleApi(req, res) {
  if (req.method === 'GET' && req.url === '/api/state') {
    const state = await readState()
    if (!state) {
      send(res, 404, { error: 'empty' })
      return
    }
    send(res, 200, state)
    return
  }

  if (req.method === 'PUT' && req.url === '/api/state') {
    const raw = await readBody(req)
    let payload
    try {
      payload = JSON.parse(raw)
    } catch {
      send(res, 400, { error: 'invalid json' })
      return
    }
    if (!isStatePayload(payload)) {
      send(res, 400, { error: 'invalid state' })
      return
    }

    const saved = await new Promise((resolve, reject) => {
      writeQueue = writeQueue.then(async () => {
        const current = await readState()
        const baseRevision = Number(payload.baseRevision) || 0
        if (current && baseRevision !== current.revision) {
          if (payload.updatedAt <= current.updatedAt) {
            resolve({ conflict: true, state: current })
            return
          }
        }
        const next = {
          revision: (current?.revision || 0) + 1,
          updatedAt: payload.updatedAt,
          trip: payload.trip,
          expenses: payload.expenses,
          notes: payload.notes,
          photos: payload.photos,
        }
        await writeState(next)
        resolve({ conflict: false, state: next })
      }, reject)
    })

    if (saved.conflict) {
      send(res, 409, saved.state)
      return
    }
    send(res, 200, saved.state)
    return
  }

  send(res, 404, { error: 'not found' })
}

function safeDistPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0])
  const relative = normalize(decoded).replace(/^(\.\.[/\\])+/, '')
  return join(DIST_DIR, relative)
}

function serveStatic(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : req.url || '/index.html'
  let filePath = safeDistPath(urlPath)
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = join(DIST_DIR, 'index.html')
  }

  const type = MIME[extname(filePath)] || 'application/octet-stream'
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': filePath.endsWith('index.html')
      ? 'no-cache'
      : 'public, max-age=604800',
  })
  createReadStream(filePath).pipe(res)
}

const server = createServer(async (req, res) => {
  try {
    if (req.url?.startsWith('/api/')) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, CORS_HEADERS)
        res.end()
        return
      }
      await handleApi(req, res)
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405)
      res.end('Method Not Allowed')
      return
    }
    serveStatic(req, res)
  } catch (error) {
    const status = error?.status || 500
    send(res, status, { error: 'server error' })
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`trip server on ${PORT}`)
})
