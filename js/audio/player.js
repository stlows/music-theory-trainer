const pianoSamples = {}
function loadPianoAudios() {
  for (const [note, src] of Object.entries(instruments.piano)) {
    pianoSamples[note] = new Audio(src)
  }
}
loadPianoAudios()

function playNotes(bassIndex, interval) {
  const highNoteIndex = bassIndex + interval
  const audio1 = new Audio(instruments[settings.instruments][allNotes[bassIndex - 24]])
  const audio2 = new Audio(instruments[settings.instruments][allNotes[highNoteIndex - 24]])
  audio1.play()
  audio1.addEventListener("ended", () => {
    audio2.play()
  })
}

function playPianoNote(note) {
  const noteFormat = allNotes[note - 21]
  if (noteFormat) {
    const audio = pianoSamples[noteFormat].cloneNode()
    audio.play()
  }
}

// playChord([48,55,60,64,67])
function playChord(notesMidi, delayInMsBeforePlaying = 400) {
  sleep(delayInMsBeforePlaying).then(() => {
    for (let i = 0; i < notesMidi.length; i++) {
      playPianoNote(notesMidi[i])
    }
  })
}

// playProgression([[48,55,60,64,67],[53,60,65,69,72]])
async function playProgression(progression, bpm = 60) {
  const beatMs = 60000 / bpm * 4

  for (const chord of progression) {
    console.log("Playing chord:", chord)
    playChord(chord, 0)
    await sleep(beatMs)
  }
}

async function playPianoNotes(notes, bpm = 60, kickBefore = 0, checkStop = () => false) {
  const beatDuration = 60000 / bpm // ms per beat
  const fadeTime = beatDuration / 5
  let currentAudio = null
  if (kickBefore > 0) {
    metronomeVolume = 0.25
    startMetronome()
    await new Promise((r) => setTimeout(r, (kickBefore + 1) * beatDuration))
    stopMetronome()
  }
  for (let i = 0; i < notes.length; i++) {
    if (checkStop()) {
      break
    }
    // Stop & fade out previous note if needed
    if (currentAudio) {
      await fadeOutAndStop(currentAudio, fadeTime)
    }

    // Play the new note
    const noteFormat = allNotes[notes[i].midi - 21]
    if (noteFormat) {
      currentAudio = pianoSamples[noteFormat].cloneNode()
      currentAudio.volume = 1
      currentAudio.play()
    }

    // Wait (beat duration - fadeTime) before starting fade
    const playTime = Math.max(beatDuration * (notes[i].tempo || 1) - fadeTime, 0)
    await new Promise((r) => setTimeout(r, playTime))

    // Start fading out while beat still runs
    if (currentAudio) {
      await fadeOutAndStop(currentAudio, fadeTime)
      currentAudio = null
    }
  }
}

async function fadeOutAndStop(audio, fadeTime) {
  const steps = 20
  const stepTime = fadeTime / steps

  for (let i = 0; i < steps; i++) {
    audio.volume = 1 - i / steps
    await new Promise((r) => setTimeout(r, stepTime))
  }

  audio.pause()
  audio.currentTime = 0
}
