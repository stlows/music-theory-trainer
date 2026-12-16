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

// Joue `times` fois une suite de notes ou d'accords, chaque son débutant à la fin du précédent.
// steps : [[48, 52, 55]] pour un accord, [[48], [55]] pour un intervalle mélodique.
// onEnd est appelé quand le dernier son est terminé, sauf si la lecture a été arrêtée.
// Retourne une fonction qui arrête cette lecture.
let stopRepeated = () => {}
function playRepeated(steps, times, onEnd, instrument = "piano") {
  stopRepeated()
  let stopped = false
  let sources = []
  let endTimer
  stopRepeated = () => {
    stopped = true
    clearTimeout(endTimer)
    stopSources(sources)
  }

  Promise.all(steps.map((midis) => loadMidis(midis, instrument)))
    .catch((error) => {
      console.error(error)
      return [] // onEnd est quand même appelé, pour ne pas bloquer le mode mains libres
    })
    .then((stepsBuffers) => {
      if (stopped) {
        return
      }
      let when = getAudioCtx().currentTime + 0.05
      for (let i = 0; i < times; i++) {
        for (const buffers of stepsBuffers) {
          sources.push(...buffers.map((buffer) => playBuffer(buffer, when)))
          when += Math.max(0, ...buffers.map((buffer) => buffer.duration))
        }
      }
      endTimer = atAudioTime(when, onEnd)
    })

  return stopRepeated
}

// playProgression([[48,55,60,64,67],[53,60,65,69,72]])
// Un accord par mesure de 4 temps, planifiés d'avance sur l'horloge audio.
// onChord(i, barSec) est appelé au début de chaque accord, onEnd à la fin.
// Si une autre lecture prend la place (bouton rejouer), onEnd attend la fin de celle-ci ;
// après stopProgression, il n'est pas appelé.
let progressionSources = []
let progressionTimers = []
let progressionRun = 0
let progressionOnEnds = []
async function playProgression(progression, bpm = 60, { onChord, onEnd } = {}) {
  const run = ++progressionRun
  cancelProgressionSounds()
  if (onEnd) {
    progressionOnEnds.push(onEnd)
  }

  const barSec = (60 / bpm) * 4
  const chordsBuffers = await Promise.all(progression.map((chord) => loadMidis(chord))).catch((error) => {
    console.error(error)
    return [] // onEnd est quand même appelé, pour ne pas bloquer le mode mains libres
  })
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
  const end = t0 + chordsBuffers.length * barSec
  progressionTimers.push(atAudioTime(end, () => progressionOnEnds.splice(0).forEach((fn) => fn())))
  await waitUntil(end)
}

function cancelProgressionSounds() {
  stopSources(progressionSources)
  progressionSources = []
  progressionTimers.forEach(clearTimeout)
  progressionTimers = []
}

// Arrête la progression en cours ; avec `run`, seulement si c'est encore cette lecture qui joue
function stopProgression(run = progressionRun) {
  if (run !== progressionRun) {
    return
  }
  progressionRun++
  progressionOnEnds = []
  cancelProgressionSounds()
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
