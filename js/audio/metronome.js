const kickdrum = "assets/kick-drum.mp3"
preloadOnFirstGesture([kickdrum])

let metronomeId = undefined
let metronomeTempo = 60
let metronomePlaying = false
let beat = 0
let metronomeVolume = 0.5
let metronomeRun = 0

// Planificateur à anticipation : toutes les 25 ms, on planifie sur l'horloge audio
// les coups qui tombent dans les 100 prochaines ms
const metronomeLookahead = 0.1 // secondes
const metronomeTickMs = 25

function setMetronomeTempo(newTempo) {
  metronomeTempo = newTempo
}

function toggleMetronome() {
  if (metronomePlaying) {
    stopMetronome()
  } else {
    startMetronome()
  }
}
function stopMetronome() {
  clearInterval(metronomeId)
  metronomeRun++
  metronomePlaying = false
  beat = 0
}
async function startMetronome(callbackEachBeat = undefined) {
  stopMetronome()
  metronomePlaying = true
  const run = metronomeRun
  const kick = await loadBuffer(kickdrum)
  if (run !== metronomeRun) {
    return // arrêté pendant le chargement
  }
  const ctx = getAudioCtx()
  let nextBeatTime = ctx.currentTime + 60 / metronomeTempo

  metronomeId = setInterval(() => {
    // Onglet en arrière-plan : on saute les coups manqués au lieu de les jouer tous d'un coup
    while (nextBeatTime < ctx.currentTime) {
      beat = (beat + 1) % 4
      nextBeatTime += 60 / metronomeTempo
    }
    while (nextBeatTime < ctx.currentTime + metronomeLookahead) {
      playBuffer(kick, nextBeatTime, { volume: metronomeVolume })
      if (callbackEachBeat) {
        const beatToShow = beat
        setTimeout(() => {
          if (run === metronomeRun) {
            callbackEachBeat(beatToShow)
          }
        }, Math.max(0, (nextBeatTime - ctx.currentTime) * 1000))
      }
      beat = (beat + 1) % 4
      nextBeatTime += 60 / metronomeTempo
    }
  }, metronomeTickMs)
}
