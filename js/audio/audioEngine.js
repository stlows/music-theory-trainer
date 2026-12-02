// Moteur audio commun : un seul AudioContext, chaque son décodé une fois en AudioBuffer
// et planifié sur l'horloge audio (timing exact, sans la latence des <audio>).

let audioCtx = undefined
const bufferCache = {}

// AudioContext unique, créé à la demande et relancé s'il est suspendu (politique d'autoplay)
function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume()
  }
  return audioCtx
}

// Décode un son (chemin mp3 ou data URI) ; la promesse est gardée en cache par src
function loadBuffer(src) {
  if (!bufferCache[src]) {
    bufferCache[src] = fetch(src)
      .then((response) => response.arrayBuffer())
      .then((data) => getAudioCtx().decodeAudioData(data))
      .catch((error) => {
        delete bufferCache[src]
        throw error
      })
  }
  return bufferCache[src]
}

// Joue un buffer au temps `when` (horloge audio, 0 = maintenant).
// fadeOutAt : fin du son avec un fondu de fadeTime secondes avant.
// Retourne la source pour pouvoir l'arrêter.
function playBuffer(buffer, when = 0, { volume = 1, fadeOutAt = undefined, fadeTime = 0.05 } = {}) {
  const ctx = getAudioCtx()
  const start = Math.max(when, ctx.currentTime)
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const gain = ctx.createGain()
  gain.gain.value = volume
  source.connect(gain).connect(ctx.destination)
  source.start(start)
  if (fadeOutAt !== undefined) {
    const end = Math.max(fadeOutAt, start)
    gain.gain.setValueAtTime(volume, Math.max(end - fadeTime, start))
    gain.gain.linearRampToValueAtTime(0, end)
    source.stop(end)
  }
  return source
}

async function playSample(src, when = 0, options = {}) {
  const buffer = await loadBuffer(src)
  return playBuffer(buffer, when, options)
}

// Effet sonore immédiat (remplace l'ancien restartAudio)
function playSound(src, options = {}) {
  playSample(src, 0, options).catch((error) => console.error(error))
}

function stopSources(sources) {
  for (const source of sources) {
    try {
      source.stop()
    } catch (e) {}
  }
}

// Attend que l'horloge audio atteigne `time` (en secondes)
function waitUntil(time) {
  return sleep(msUntilAudioTime(time))
}

// Appelle fn quand le son planifié à `time` sort réellement des haut-parleurs
// (pour synchroniser un visuel) ; retourne l'id du timer
function atAudioTime(time, fn) {
  return setTimeout(fn, msUntilAudible(time))
}

// Comme msUntilAudioTime, mais en ajoutant la latence de sortie (carte son, Bluetooth...) :
// currentTime est l'heure de planification, pas celle où on entend le son.
// Le navigateur ne connaît pas la latence du Bluetooth : settings.audioLatency (ms) la compense.
function msUntilAudible(time) {
  const ctx = getAudioCtx()
  const userLatencyMs = parseFloat(settings.audioLatency) || 0
  if (ctx.getOutputTimestamp) {
    // contextTime = ce qui sort des haut-parleurs à performanceTime
    const { contextTime, performanceTime } = ctx.getOutputTimestamp()
    if (performanceTime > 0) {
      return Math.max(0, performanceTime + (time - contextTime) * 1000 - performance.now() + userLatencyMs)
    }
  }
  const latency = (ctx.outputLatency || 0) + (ctx.baseLatency || 0)
  return Math.max(0, (time - ctx.currentTime + latency) * 1000 + userLatencyMs)
}

function msUntilAudioTime(time) {
  return Math.max(0, (time - getAudioCtx().currentTime) * 1000)
}

// Sample d'une note MIDI (allNotes commence à A0 = MIDI 21)
function midiToSampleSrc(midi, instrument = "piano") {
  const note = allNotes[midi - 21]
  return note ? instruments[instrument][note] : undefined
}

// Buffer d'une note MIDI, ou undefined si l'instrument n'a pas cette note
function loadMidi(midi, instrument = "piano") {
  const src = midiToSampleSrc(midi, instrument)
  return src ? loadBuffer(src) : Promise.resolve(undefined)
}

// Buffers de plusieurs notes (les notes sans sample sont ignorées)
async function loadMidis(midis, instrument = "piano") {
  const buffers = await Promise.all(midis.map((midi) => loadMidi(midi, instrument)))
  return buffers.filter((buffer) => buffer)
}

// Préchargement des petits effets au premier geste de l'utilisateur,
// ce qui crée aussi l'AudioContext dans un geste (pas d'avertissement d'autoplay)
const pendingPreloads = []
function preloadOnFirstGesture(srcs) {
  pendingPreloads.push(...srcs)
}
function runPreloads() {
  getAudioCtx()
  for (const src of pendingPreloads.splice(0)) {
    loadBuffer(src).catch(() => {})
  }
}
for (const eventName of ["pointerdown", "keydown"]) {
  document.addEventListener(eventName, runPreloads, { once: true })
}
