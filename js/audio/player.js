// Effets sonores partagés (strumming, rythme), joués avec playSound (audioEngine.js)
const slap = "assets/Acoustic/slap.mp3"
const pling = "assets/pling.mp3"
const klack = "assets/klack.mp3"
preloadOnFirstGesture([slap, pling, klack])

// Lit un texte avec la voix fr-CA (voir bootstrap.js)
function speak(text, onEnd) {
  let utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = "fr-CA"
  utterance.voice = voice
  if (onEnd) {
    utterance.onend = onEnd
  }
  window.speechSynthesis.speak(utterance)
}

// Intervalle mélodique : la 2e note part exactement à la fin de la 1re
async function playNotes(bassMidi, interval) {
  const instrument = settings.instruments
  const [first, second] = await Promise.all([loadMidi(bassMidi, instrument), loadMidi(bassMidi + interval, instrument)])
  if (!first || !second) {
    return
  }
  const t0 = getAudioCtx().currentTime
  playBuffer(first, t0)
  playBuffer(second, t0 + first.duration)
}

// playChord([48,55,60,64,67])
async function playChord(notesMidi, delayInMsBeforePlaying = 0) {
  const when = getAudioCtx().currentTime + delayInMsBeforePlaying / 1000
  const buffers = await loadMidis(notesMidi)
  return buffers.map((buffer) => playBuffer(buffer, when))
}

// Joue un accord `times` fois de suite, chaque répétition débutant à la fin de la précédente.
// onEnd est appelé quand la dernière a fini de sonner, sauf si la lecture a été arrêtée.
let stopRepeatedChord = () => {}
async function playRepeatedChord(notesMidi, times, onEnd) {
  stopRepeatedChord()
  let stopped = false
  let sources = []
  let endTimer
  const stop = () => {
    stopped = true
    clearTimeout(endTimer)
    stopSources(sources)
  }
  stopRepeatedChord = stop

  const finish = () => {
    // Lecture terminée : il n'y a plus rien à arrêter
    if (stopRepeatedChord === stop) {
      stopRepeatedChord = () => {}
    }
    onEnd()
  }

  let buffers
  try {
    buffers = await loadMidis(notesMidi)
  } catch (error) {
    console.error(error)
    buffers = [] // onEnd est quand même appelé, pour ne pas bloquer le mode mains libres
  }
  if (stopped) {
    return
  }
  const duration = Math.max(0, ...buffers.map((buffer) => buffer.duration))
  const t0 = getAudioCtx().currentTime + 0.05
  for (let i = 0; i < times; i++) {
    sources.push(...buffers.map((buffer) => playBuffer(buffer, t0 + i * duration)))
  }
  endTimer = atAudioTime(t0 + times * duration, finish)
}

// playProgression([[48,55,60,64,67],[53,60,65,69,72]])
// Un accord par mesure de 4 temps, planifiés d'avance sur l'horloge audio.
// onChord(i, barSec) est appelé au début de chaque accord, onEnd à la fin.
let progressionSources = []
let progressionTimers = []
let progressionRun = 0
async function playProgression(progression, bpm = 60, { onChord, onEnd } = {}) {
  const run = ++progressionRun
  stopSources(progressionSources)
  progressionSources = []
  progressionTimers.forEach(clearTimeout)
  progressionTimers = []

  const barSec = (60 / bpm) * 4
  const chordsBuffers = await Promise.all(progression.map((chord) => loadMidis(chord)))
  if (run !== progressionRun) {
    return // une autre lecture a été lancée pendant le décodage
  }

  const t0 = getAudioCtx().currentTime + 0.1
  chordsBuffers.forEach((buffers, i) => {
    for (const buffer of buffers) {
      progressionSources.push(playBuffer(buffer, t0 + i * barSec))
    }
    if (onChord) {
      progressionTimers.push(atAudioTime(t0 + i * barSec, () => onChord(i, barSec)))
    }
  })
  if (onEnd) {
    progressionTimers.push(atAudioTime(t0 + progression.length * barSec, onEnd))
  }
  await waitUntil(t0 + progression.length * barSec)
}

// Mélodie note par note ; chaque note dure beat * tempo, avec un fondu à la fin.
// checkStop est vérifié juste avant chaque note.
async function playPianoNotes(notes, bpm = 60, kickBefore = 0, checkStop = () => false) {
  const beat = 60 / bpm
  const fadeTime = beat / 5
  const buffers = await Promise.all(notes.map((note) => loadMidi(note.midi)))
  const kick = kickBefore > 0 ? await loadBuffer(kickdrum) : undefined

  let t = getAudioCtx().currentTime
  if (kick) {
    for (let k = 0; k <= kickBefore; k++) {
      playBuffer(kick, t + k * beat, { volume: 0.25 })
    }
    t += (kickBefore + 1) * beat
    await waitUntil(t - 0.05)
  }

  for (let i = 0; i < notes.length; i++) {
    if (checkStop()) {
      return
    }
    const duration = beat * (notes[i].tempo || 1)
    if (buffers[i]) {
      playBuffer(buffers[i], t, { fadeOutAt: t + duration, fadeTime })
    }
    t += duration
    await waitUntil(t - 0.05)
  }
  await waitUntil(t)
}
