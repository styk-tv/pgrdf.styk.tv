// Runs ontosys (SPARQL over RDF, in WebAssembly) off the main thread, and keeps the
// graphs it has fetched in the origin's private file system so a second visit is local.
//
// Nothing here talks to a server except the first fetch of a graph from this same origin.
// No pgRDF, no network query path: this is the browser answering for itself.

import { query, version } from 'ontosys'

const DIR = 'pgrdf-graphs'
const mem = new Map()          // name -> Uint8Array, this session
let opfs = null                // DirectoryHandle, or null if OPFS is unavailable

async function opfsDir () {
  if (opfs !== undefined && opfs !== null) return opfs
  try {
    const root = await navigator.storage.getDirectory()
    opfs = await root.getDirectoryHandle(DIR, { create: true })
  } catch { opfs = null }
  return opfs
}

async function opfsRead (name) {
  const dir = await opfsDir(); if (!dir) return null
  try {
    const fh = await dir.getFileHandle(name)
    const h = await fh.createSyncAccessHandle()
    const bytes = new Uint8Array(h.getSize())
    h.read(bytes, { at: 0 }); h.close()
    return bytes.byteLength ? bytes : null
  } catch { return null }
}

async function opfsWrite (name, bytes) {
  const dir = await opfsDir(); if (!dir) return false
  try {
    const fh = await dir.getFileHandle(name, { create: true })
    const h = await fh.createSyncAccessHandle()
    h.truncate(0); h.write(bytes, { at: 0 }); h.flush(); h.close()
    return true
  } catch { return false }
}

const countTriples = (bytes) => {
  let n = 0
  for (let i = 0; i < bytes.length; i++) if (bytes[i] === 10) n++
  return n
}

async function load (name, url) {
  if (mem.has(name)) return { from: 'memory', bytes: mem.get(name) }
  const cached = await opfsRead(name)
  if (cached) { mem.set(name, cached); return { from: 'disk', bytes: cached } }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} → ${res.status}`)
  const bytes = new Uint8Array(await res.arrayBuffer())
  mem.set(name, bytes)
  const kept = await opfsWrite(name, bytes)
  return { from: kept ? 'network, kept' : 'network', bytes }
}

self.onmessage = async ({ data }) => {
  const { id, type } = data
  try {
    if (type === 'load') {
      const t0 = performance.now()
      const { from, bytes } = await load(data.name, data.url)
      postMessage({ id, type: 'loaded', name: data.name, from,
                    triples: countTriples(bytes), bytes: bytes.byteLength,
                    ms: +(performance.now() - t0).toFixed(1) })
    } else if (type === 'query') {
      const have = mem.get(data.name)
      if (!have) throw new Error(`${data.name} is not loaded`)
      const t0 = performance.now()
      const answer = query({ 'graph.nt': have }, data.sparql, { limit: data.limit ?? 200 })
      postMessage({ id, type: 'answer', answer, ms: +(performance.now() - t0).toFixed(2) })
    } else if (type === 'forget') {
      mem.clear()
      const dir = await opfsDir()
      if (dir) for await (const n of dir.keys()) { try { await dir.removeEntry(n) } catch {} }
      postMessage({ id, type: 'forgotten' })
    }
  } catch (e) {
    postMessage({ id, type: 'failed', message: e?.message || String(e) })
  }
}

;(async () => {
  const t0 = performance.now()
  const dir = await opfsDir()
  postMessage({ type: 'ready', version, opfs: !!dir, ms: +(performance.now() - t0).toFixed(1) })
})()
