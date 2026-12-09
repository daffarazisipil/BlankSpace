#!/usr/bin/env node
/**
 * Pemotong Audio Cerdas blankspace v2 (Word-Weighted Dynamic Programming Alignment)
 * Google AI Studio TTS (raw-audio/<batchId>.wav|.mp3) -> public/audio/<module>/<clip>.mp3
 *
 * Cara pakai:
 *   npm run audio:slice
 *   npm run audio:slice -- --batch=phy-03-vector
 *   npm run audio:slice -- --batch=phy-03-vector-part1
 *   npm run audio:slice -- --batch=phy-03-vector-part1 --cuts=0,13.85,27.82,...
 *   npm run audio:slice -- --batch=phy-03-vector-part1 --skip=51.22-60.89
 */

import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const MANIFEST_PATH = path.join(__dirname, 'audio-manifest.json')
const RAW_DIR = path.join(ROOT_DIR, 'raw-audio')

const SUPPORTED_EXTS = ['.wav', '.mp3', '.m4a', '.ogg', '.flac', '.webm']
const MIN_SEGMENT_SEC = 0.8
const MIN_SEC_PER_WORD = 0.18
const MAX_SEC_PER_WORD = 0.9
const LONG_SILENCE_THRESHOLD_SEC = 1.1

function parseArgs(argv) {
  const args = {
    batch: null,
    cuts: null,
    skipRanges: [],
    noiseDb: -35,
    minSilenceSec: 0.25,
  }

  for (const raw of argv) {
    if (raw.startsWith('--batch=')) {
      args.batch = raw.slice('--batch='.length).trim()
    } else if (raw.startsWith('--cuts=')) {
      const vals = raw
        .slice('--cuts='.length)
        .split(',')
        .map((v) => Number(v.trim()))
        .filter((n) => Number.isFinite(n) && n >= 0)
      args.cuts = vals
    } else if (raw.startsWith('--skip=')) {
      const ranges = raw
        .slice('--skip='.length)
        .split(',')
        .map((pair) => {
          const [a, b] = pair.split('-').map((n) => Number(n.trim()))
          if (Number.isFinite(a) && Number.isFinite(b) && b > a && a >= 0) {
            return { start: a, end: b }
          }
          return null
        })
        .filter(Boolean)
      args.skipRanges = ranges
    } else if (raw.startsWith('--noise=')) {
      const cleaned = Number(raw.slice('--noise='.length).replace(/dB$/i, '').trim())
      if (Number.isFinite(cleaned)) args.noiseDb = cleaned
    } else if (raw.startsWith('--min-silence=')) {
      const cleaned = Number(raw.slice('--min-silence='.length).trim())
      if (Number.isFinite(cleaned) && cleaned > 0.05) args.minSilenceSec = cleaned
    }
  }

  return args
}

function checkFfmpegAvailable() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function probeDurationSeconds(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        filePath,
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim()
    const num = Number(out)
    if (Number.isFinite(num) && num > 0) return num
  } catch {
    // Fallback parsing dari stderr ffmpeg -i
  }

  const res = spawnSync('ffmpeg', ['-hide_banner', '-i', filePath], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const match = (res.stderr || '').match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/)
  if (match) {
    return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
  }
  return 0
}

function detectAllSilences(filePath, noiseDb, minSilenceSec, totalDuration) {
  const res = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-i',
      filePath,
      '-af',
      `silencedetect=noise=${noiseDb}dB:d=${minSilenceSec}`,
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  )

  const stderr = res.stderr || ''
  const internal = []
  let leadingEnd = 0
  let trailingStart = totalDuration
  let currentStart = null

  for (const line of stderr.split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/)
    if (startMatch) {
      currentStart = Number(startMatch[1])
      continue
    }
    const endMatch = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/)
    if (endMatch) {
      const end = Number(endMatch[1])
      const duration = Number(endMatch[2])
      const start = currentStart !== null ? currentStart : Math.max(0, end - duration)
      currentStart = null

      if (start <= 0.12) {
        leadingEnd = Math.max(leadingEnd, end)
      } else if (end >= totalDuration - 0.12) {
        trailingStart = Math.min(trailingStart, start)
      } else {
        internal.push({
          start,
          end,
          duration,
          mid: (start + end) / 2,
        })
      }
    }
  }

  // Jika audio diakhiri silence tanpa silence_end tercetak
  if (currentStart !== null && currentStart < totalDuration - 0.12) {
    trailingStart = Math.min(trailingStart, currentStart)
  }

  return { internal, leadingEnd, trailingStart }
}

function countSpokenWords(text) {
  return text
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
}

/**
 * Menghitung bobot estimasi durasi bicara untuk 1 klip berdasarkan karakter, kata,
 * dan tanda baca jeda napas (., ?, !, koma, elipsis).
 */
function computeClipWeight(spokenText) {
  const clean = spokenText.trim()
  const chars = clean.replace(/\s+/g, '').length
  const words = countSpokenWords(clean)
  const ellipses = (clean.match(/\.\.\./g) || []).length
  const withoutEllipses = clean.replace(/\.\.\./g, ' ')
  const majorPunct = (withoutEllipses.match(/[.!?]/g) || []).length
  const minorPunct = (withoutEllipses.match(/[,;:]/g) || []).length
  return chars * 0.65 + words * 1.6 + majorPunct * 4.5 + minorPunct * 2.2 + ellipses * 3.8
}

/**
 * Dynamic Programming (Word-Weighted Alignment):
 * Memilih tepat (N - 1) titik potong dari semua kandidat jeda hening yang:
 *   1. Meminimalkan selisih antara durasi bicara murni segmen vs estimasi bobot naskah.
 *   2. Memberi skor bonus kuat pada jeda hening panjang (antar-klip) & penalti pada jeda koma pendek.
 *   3. Menjamin setiap segmen >= MIN_SEGMENT_SEC.
 */
function alignCutsWithDP(clips, internalSilences, leadingEnd, trailingStart) {
  const N = clips.length
  const neededCuts = N - 1

  const boundaries = [
    { start: leadingEnd, end: leadingEnd, mid: leadingEnd, duration: 0 },
    ...internalSilences,
    { start: trailingStart, end: trailingStart, mid: trailingStart, duration: 0 },
  ]
  const M = boundaries.length // index 0 .. M-1

  if (internalSilences.length < neededCuts) {
    return null
  }

  // Estimasi total durasi bicara murni (total aktif dikurangi estimasi N-1 jeda antar-klip)
  const topSilenceSum = [...internalSilences]
    .sort((a, b) => b.duration - a.duration)
    .slice(0, neededCuts)
    .reduce((acc, s) => acc + s.duration, 0)

  const totalActiveSpan = Math.max(1, trailingStart - leadingEnd)
  const estimatedTotalSpeech = Math.max(N * MIN_SEGMENT_SEC, totalActiveSpan - topSilenceSum)

  const weights = clips.map((c) => computeClipWeight(c.spokenText))
  const totalWeight = weights.reduce((a, b) => a + b, 0)
  const expectedDur = weights.map((w) => (estimatedTotalSpeech * w) / totalWeight)

  // dp[i][j] = biaya minimum menempatkan i klip pertama (0..i-1) yang berakhir di boundaries[j]
  const INF = Number.POSITIVE_INFINITY
  const dp = Array.from({ length: N + 1 }, () => new Float64Array(M).fill(INF))
  const parent = Array.from({ length: N + 1 }, () => new Int32Array(M).fill(-1))
  dp[0][0] = 0

  for (let i = 1; i <= N; i += 1) {
    const exp = expectedDur[i - 1]
    const minJ = i === N ? M - 1 : i
    const maxJ = i === N ? M - 1 : M - 1 - (N - i)

    for (let j = minJ; j <= maxJ; j += 1) {
      // Skor bonus/penalti untuk titik potong di boundaries[j] (hanya untuk cut internal i < N)
      let cutScore = 0
      if (i < N) {
        const silDur = boundaries[j].duration
        // Bonus saturasi di 2.4s agar satu jeda ekstra panjang (mis. 4.8s) tidak merusak keseimbangan
        const longBonus = Math.min(silDur, 2.4) * 1.45
        // Penalti kuat untuk jeda koma pendek (< 0.75s) agar tidak membelah kalimat di tengah
        const shortPenalty = silDur < 0.75 ? (0.75 - silDur) * 4.5 : 0
        cutScore = shortPenalty - longBonus
      }

      const minPrev = i === 1 ? 0 : i - 1
      const maxPrev = i === 1 ? 0 : j - 1

      let bestVal = INF
      let bestPrev = -1

      for (let prev = minPrev; prev <= maxPrev; prev += 1) {
        const prevCost = dp[i - 1][prev]
        if (prevCost === INF) continue

        // Ukur durasi bicara murni di antara akhir jeda sebelumnya & awal jeda saat ini
        const speechDur = boundaries[j].start - boundaries[prev].end
        if (speechDur < MIN_SEGMENT_SEC) continue

        // Kurangi jeda-jeda internal kecil di dalam segmen bila sangat besar? Tidak perlu, cukup proporsional.
        const relErr = (speechDur - exp) / Math.max(1.8, exp)
        const durCost = relErr * relErr * 10.5

        // Penalti ekstra bila satu segmen terlalu jauh di luar kewajaran tempo (tergabung 2 klip / terbelah)
        const extremePenalty =
          speechDur > exp * 1.85 ? (speechDur / exp - 1.85) * 6.0 : speechDur < exp * 0.45 ? (0.45 - speechDur / exp) * 6.0 : 0

        const total = prevCost + durCost + extremePenalty + cutScore
        if (total < bestVal) {
          bestVal = total
          bestPrev = prev
        }
      }

      dp[i][j] = bestVal
      parent[i][j] = bestPrev
    }
  }

  if (dp[N][M - 1] === INF) {
    return null
  }

  // Backtrack titik potong optimal
  const chosenIndices = []
  let cur = M - 1
  for (let i = N; i >= 1; i -= 1) {
    const prev = parent[i][cur]
    if (prev < 0) return null
    if (i > 1) {
      chosenIndices.push(prev)
    }
    cur = prev
  }
  chosenIndices.reverse()

  return {
    cuts: chosenIndices.map((idx) => boundaries[idx].mid),
    cutDurations: chosenIndices.map((idx) => boundaries[idx].duration),
    expectedDur,
    estimatedTotalSpeech,
  }
}

function buildManualBoundaries(cuts, expectedClips, totalDuration) {
  const sorted = [...cuts].sort((a, b) => a - b)

  if (sorted.length === expectedClips && sorted[0] < 0.5) {
    return [...sorted, totalDuration]
  }
  if (sorted.length === expectedClips + 1) {
    return sorted
  }
  if (sorted.length === expectedClips - 1) {
    return [0, ...sorted, totalDuration]
  }

  throw new Error(
    `Jumlah angka di --cuts (${sorted.length}) tidak cocok untuk ${expectedClips} klip. ` +
      `Masukkan ${expectedClips - 1} titik potong internal, atau ${expectedClips} titik awal mulai dari 0.`
  )
}

function buildSkippedTempFile(rawFilePath, skipRanges, totalDuration) {
  const sorted = [...skipRanges].sort((a, b) => a.start - b.start)
  const keepParts = []
  let cursor = 0

  for (const r of sorted) {
    const s = Math.max(cursor, Math.min(totalDuration, r.start))
    const e = Math.max(s, Math.min(totalDuration, r.end))
    if (s - cursor > 0.05) {
      keepParts.push({ start: cursor, end: s })
    }
    cursor = e
  }
  if (totalDuration - cursor > 0.05) {
    keepParts.push({ start: cursor, end: totalDuration })
  }

  const tmpPath = path.join(os.tmpdir(), `bs-skip-${Date.now()}-${path.basename(rawFilePath)}.wav`)
  const filterSegments = keepParts
    .map(
      (p, idx) =>
        `[0:a]atrim=start=${p.start.toFixed(3)}:end=${p.end.toFixed(3)},asetpts=PTS-STARTPTS[a${idx}]`
    )
    .join(';')
  const concatInputs = keepParts.map((_, idx) => `[a${idx}]`).join('')
  const filterComplex = `${filterSegments};${concatInputs}concat=n=${keepParts.length}:v=0:a=1[out]`

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      rawFilePath,
      '-filter_complex',
      filterComplex,
      '-map',
      '[out]',
      tmpPath,
    ],
    { stdio: 'pipe' }
  )

  return tmpPath
}

function findRawFileForBatch(batchId) {
  for (const ext of SUPPORTED_EXTS) {
    const candidate = path.join(RAW_DIR, `${batchId}${ext}`)
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }
  return null
}

function exportSegment(rawFilePath, startSec, endSec, outputAbsPath) {
  fs.mkdirSync(path.dirname(outputAbsPath), { recursive: true })
  const segDuration = Math.max(0.1, endSec - startSec)

  const filterChain = [
    'silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:detection=peak',
    'areverse',
    'silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB:detection=peak',
    'areverse',
    'loudnorm=I=-16:TP=-1.5:LRA=11',
  ].join(',')

  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-ss',
        startSec.toFixed(3),
        '-t',
        segDuration.toFixed(3),
        '-i',
        rawFilePath,
        '-af',
        filterChain,
        '-ac',
        '1',
        '-ar',
        '24000',
        '-b:a',
        '80k',
        outputAbsPath,
      ],
      { stdio: 'pipe' }
    )
  } catch {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-ss',
        startSec.toFixed(3),
        '-t',
        segDuration.toFixed(3),
        '-i',
        rawFilePath,
        '-ac',
        '1',
        '-ar',
        '24000',
        '-b:a',
        '80k',
        outputAbsPath,
      ],
      { stdio: 'pipe' }
    )
  }

  return probeDurationSeconds(outputAbsPath) || segDuration
}

function padRight(str, len) {
  return str.length >= len ? str : `${str}${' '.repeat(len - str.length)}`
}

function padLeft(str, len) {
  return str.length >= len ? str : `${' '.repeat(len - str.length)}${str}`
}

function processBatch(batchId, clips, args) {
  const originalRawPath = findRawFileForBatch(batchId)
  if (!originalRawPath) {
    console.error(
      `[LEWATI] Berkas mentah tidak ditemukan untuk "${batchId}". ` +
        `Taruh file unduhan AI Studio di: raw-audio/${batchId}.wav (atau .mp3)`
    )
    return false
  }

  const origDuration = probeDurationSeconds(originalRawPath)
  if (origDuration <= 0) {
    console.error(`[GAGAL] Tidak bisa membaca durasi berkas: ${originalRawPath}`)
    return false
  }

  let workingPath = originalRawPath
  let tempFileToDelete = null

  if (args.skipRanges.length > 0) {
    tempFileToDelete = buildSkippedTempFile(originalRawPath, args.skipRanges, origDuration)
    workingPath = tempFileToDelete
  }

  try {
    const totalDuration = probeDurationSeconds(workingPath)
    const expectedCount = clips.length
    const neededCuts = expectedCount - 1
    let boundaries = null

    console.log(`\n=== Batch: ${batchId} (${expectedCount} klip) ===`)
    console.log(
      `Sumber : ${path.relative(ROOT_DIR, originalRawPath)} (${origDuration.toFixed(2)} dtk${
        tempFileToDelete ? ` -> setelah --skip: ${totalDuration.toFixed(2)} dtk` : ''
      })`
    )

    const totalWords = clips.reduce((acc, c) => acc + countSpokenWords(c.spokenText), 0)

    if (args.cuts && args.cuts.length > 0) {
      boundaries = buildManualBoundaries(args.cuts, expectedCount, totalDuration)
      console.log(`Mode   : Titik potong manual (--cuts)`)
    } else {
      const passes = [
        { noiseDb: args.noiseDb, minSilenceSec: args.minSilenceSec },
        { noiseDb: args.noiseDb + 3, minSilenceSec: Math.max(0.2, args.minSilenceSec - 0.05) },
        { noiseDb: args.noiseDb + 7, minSilenceSec: 0.16 },
      ]

      let dpResult = null
      let lastDetected = null
      let usedPass = passes[0]

      for (const pass of passes) {
        usedPass = pass
        lastDetected = detectAllSilences(workingPath, pass.noiseDb, pass.minSilenceSec, totalDuration)
        dpResult = alignCutsWithDP(
          clips,
          lastDetected.internal,
          lastDetected.leadingEnd,
          lastDetected.trailingStart
        )
        if (dpResult) break
      }

      if (!dpResult || !lastDetected) {
        console.error(
          `[GAGAL] Tidak cukup kandidat jeda hening untuk menyelaraskan ${expectedCount} klip.`
        )
        if (lastDetected && lastDetected.internal.length > 0) {
          console.error(
            `Kandidat jeda terdeteksi (dtk): ${lastDetected.internal.map((s) => s.mid.toFixed(2)).join(',')}`
          )
        }
        console.error(`Gunakan opsi manual: npm run audio:slice -- --batch=${batchId} --cuts=0,...`)
        return false
      }

      boundaries = [0, ...dpResult.cuts, totalDuration]

      const longSilences = lastDetected.internal.filter(
        (s) => s.duration >= LONG_SILENCE_THRESHOLD_SEC
      )
      const batchSecPerWord = dpResult.estimatedTotalSpeech / Math.max(1, totalWords)

      console.log(
        `Mode   : DP Word-Weighted (${usedPass.noiseDb}dB, min ${usedPass.minSilenceSec}s, ${lastDetected.internal.length} kandidat jeda -> ${neededCuts} titik optimal)`
      )
      console.log(
        `Audit  : Total ${totalWords} kata | Estimasi bicara ${dpResult.estimatedTotalSpeech.toFixed(1)} dtk (${batchSecPerWord.toFixed(2)} dtk/kata) | Jeda panjang (>=${LONG_SILENCE_THRESHOLD_SEC}s): ${longSilences.length}/${neededCuts}`
      )

      if (longSilences.length > neededCuts) {
        console.warn(
          `[PERINGATAN BATCH] Terdeteksi ${longSilences.length} jeda panjang (>=${LONG_SILENCE_THRESHOLD_SEC}s), padahal batch ini hanya butuh ${neededCuts} jeda (${expectedCount} klip)!`
        )
        console.warn(
          `  -> Kemungkinan Google AI Studio mengulang 1 klip atau ikut membacakan teks tambahan.`
        )
        console.warn(
          `  -> Daftar jeda panjang: ${longSilences.map((s) => `${s.start.toFixed(2)}-${s.end.toFixed(2)}s (${s.duration.toFixed(2)}s)`).join(' | ')}`
        )
      } else if (longSilences.length < neededCuts) {
        console.warn(
          `[PERINGATAN BATCH] Hanya terdeteksi ${longSilences.length} jeda panjang dari ${neededCuts} yang diharapkan (sebagian jeda antar-klip lebih pendek dari ${LONG_SILENCE_THRESHOLD_SEC}s atau ada klip terlewat).`
        )
      }

      if (batchSecPerWord < 0.24) {
        console.warn(
          `[PERINGATAN DURASI] Rata-rata batch terlalu cepat (${batchSecPerWord.toFixed(2)} dtk/kata) -> kemungkinan AI Studio melewatkan 1 klip.`
        )
      } else if (batchSecPerWord > 0.56) {
        console.warn(
          `[PERINGATAN DURASI] Rata-rata batch terlalu lambat (${batchSecPerWord.toFixed(2)} dtk/kata) -> kemungkinan ada klip terduplikasi atau instruksi [jeda panjang] ikut terbaca.`
        )
      }
    }

    const rows = []
    let flaggedCount = 0

    for (let i = 0; i < expectedCount; i += 1) {
      const clip = clips[i]
      const startSec = boundaries[i]
      const endSec = boundaries[i + 1]
      const outAbs = path.join(ROOT_DIR, clip.outputPath)
      const exportedDur = exportSegment(workingPath, startSec, endSec, outAbs)
      const words = countSpokenWords(clip.spokenText)
      const ratio = words > 0 ? exportedDur / words : 0
      const needsCheck =
        exportedDur < MIN_SEGMENT_SEC || ratio < MIN_SEC_PER_WORD || ratio > MAX_SEC_PER_WORD

      if (needsCheck) flaggedCount += 1

      rows.push({
        id: clip.id,
        words: String(words),
        dur: `${exportedDur.toFixed(2)} dtk`,
        ratio: `${ratio.toFixed(2)} dtk/kata`,
        status: needsCheck ? '[CEK ULANG]' : 'OK',
      })
    }

    const idW = Math.max(12, ...rows.map((r) => r.id.length))
    console.log('')
    console.log(
      `${padRight('ID', idW)} | ${padLeft('Kata', 5)} | ${padLeft('Durasi', 10)} | ${padLeft('Rasio', 14)} | Status`
    )
    console.log(`${'-'.repeat(idW)}-+-------+------------+----------------+-----------`)
    for (const r of rows) {
      console.log(
        `${padRight(r.id, idW)} | ${padLeft(r.words, 5)} | ${padLeft(r.dur, 10)} | ${padLeft(r.ratio, 14)} | ${r.status}`
      )
    }

    const cutHint = boundaries
      .slice(0, -1)
      .map((v) => v.toFixed(2))
      .join(',')
    console.log(`\nTitik potong terpakai: --cuts=${cutHint}`)
    if (flaggedCount > 0) {
      console.log(
        `Peringatan: ${flaggedCount} klip ditandai [CEK ULANG]. Dengarkan klip tersebut atau sesuaikan --cuts=... / --skip=... lalu jalankan ulang.`
      )
    } else {
      console.log(`Semua ${expectedCount} klip lulus validasi durasi/kata dan tersimpan di public/audio/.`)
    }
    return true
  } finally {
    if (tempFileToDelete && fs.existsSync(tempFileToDelete)) {
      fs.unlinkSync(tempFileToDelete)
    }
  }
}

function main() {
  if (!checkFfmpegAvailable()) {
    console.error('ERROR: ffmpeg tidak terdeteksi di sistem Anda.')
    console.error('Instal cepat di Windows: winget install Gyan.FFmpeg')
    console.error('Atau di macOS:           brew install ffmpeg')
    console.error('Setelah terpasang, tutup dan buka ulang terminal lalu jalankan npm run audio:slice.')
    process.exit(1)
  }

  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`ERROR: Manifest tidak ditemukan di ${MANIFEST_PATH}`)
    process.exit(1)
  }

  const args = parseArgs(process.argv.slice(2))
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  const byBatch = new Map()

  for (const clip of manifest.clips || []) {
    if (!byBatch.has(clip.batchId)) byBatch.set(clip.batchId, [])
    byBatch.get(clip.batchId).push(clip)
  }

  let targetBatchIds = []

  if (args.batch) {
    if (byBatch.has(args.batch)) {
      targetBatchIds = [args.batch]
    } else {
      const matched = [...byBatch.keys()].filter((id) => id.startsWith(`${args.batch}-`))
      if (matched.length === 0) {
        console.error(
          `ERROR: Batch "${args.batch}" tidak ditemukan. Batch tersedia:\n  - ${[...byBatch.keys()].join('\n  - ')}`
        )
        process.exit(1)
      }
      targetBatchIds = matched
    }
  } else {
    if (!fs.existsSync(RAW_DIR)) {
      console.log(
        'Folder raw-audio/ masih kosong. Taruh file unduhan AI Studio (.wav/.mp3) dulu di raw-audio/.'
      )
      return
    }
    targetBatchIds = [...byBatch.keys()].filter((id) => Boolean(findRawFileForBatch(id)))
    if (targetBatchIds.length === 0) {
      console.log('Belum ada file batch yang cocok di raw-audio/.')
      console.log('Nama file yang dikenali:')
      for (const id of byBatch.keys()) {
        console.log(`  - raw-audio/${id}.wav  (atau .mp3)`)
      }
      return
    }
  }

  let okCount = 0
  for (const batchId of targetBatchIds) {
    const ok = processBatch(batchId, byBatch.get(batchId), args)
    if (ok) okCount += 1
  }

  console.log(`\nSelesai memproses ${okCount}/${targetBatchIds.length} batch.`)
  if (okCount === 0) {
    process.exit(1)
  }
}

main()
