let currentNoteIndexToBePlayed = -1
let currentLectureQuestionEl = undefined
let notesToBePlayed = []
let currentKey = ""
let lastKeyHitSuccess = undefined
let lectureSeededRandom = undefined

function notesSample(start, end) {
  return midiPianoNotes.filter((n) => n >= start && n <= end)
}

let octavesDifficuly = {
  easy: { treble: [60, 72], bass: [48, 60] },
  medium: { treble: [55, 81], bass: [43, 62] },
  hard: { treble: [53, 88], bass: [35, 64] },
}

function resetLectureQuestion() {
  currentNoteIndexToBePlayed = -1
  currentLectureQuestionEl = undefined
  notesToBePlayed = []
  currentKey = ""
  lastKeyHitSuccess = undefined
  lectureSeededRandom = undefined
}

function pratiquezLecturePiano(seededRandom, key) {
  resetLectureQuestion()
  if (!key) {
    currentKey = getRandomEnharmonicKey(seededRandom)
  } else {
    currentKey = key
  }
  lectureSeededRandom = seededRandom
  let notes = []
  let numberOfNotes = screen.width < 700 ? 4 : 12
  let countPerMeasure = 4

  // currentKey = "F♯"
  let trebleNotes = notesSample(octavesDifficuly[settings.octavesDifficulty].treble[0], octavesDifficuly[settings.octavesDifficulty].treble[1])
  let bassNotes = notesSample(octavesDifficuly[settings.octavesDifficulty].bass[0], octavesDifficuly[settings.octavesDifficulty].bass[1])
  for (let i = 0; i < numberOfNotes; i++) {
    let clef = seededRandom.chooseOne(settings.clefs)
    //let midi = chooseOne(octavesDifficuly.hard.bass)
    let midi = seededRandom.chooseOne(clef == "treble" ? trebleNotes : bassNotes)
    let octave = Math.floor(midi / 12) - 5
    let note = midiNaturals[midi % 12]
    notes.push({ note, clef, octave, midi: noteToMidiNumber(note, octave, currentKey) })
  }

  notesToBePlayed = [...notes]

  let el = div()
  let staffDiv = staff(currentKey, notes, countPerMeasure)

  el.appendChild(staffDiv)

  if (!MIDI_ACCESS || (MIDI_ACCESS && MIDI_ACCESS.inputs.size === 0)) {
    notify("No MIDI controller found, showing a fake piano.")
    spawnPiano()
  }

  currentNoteIndexToBePlayed = 0

  let questionText = t("pratiquezLecturePiano")(numberOfNotes, printNote(currentKey))
  currentLectureQuestionEl = createQuestion({
    light: true,
    questionText,
    answerNode: el,
    autoAnswer: true,
    forceCorrectionButtons: true
  })

  updateCorrectionButton(1)
  updateCorrectionButton(2)
  return { questionText, key: currentKey }
}

function updateCorrectionButton(n) {
  let button = currentLectureQuestionEl.querySelector(`.correction button:nth-child(${n})`)
  button.innerText = 0
  button.dataset.count = 0
  button.style.color = `var(--barColor${n})`
  button.style.cursor = "default"
  button.disabled = true
}

function getPianoRange(notesArray) {
  if (!notesArray.length) return null

  let min = notesArray[0].midi
  let max = notesArray[0].midi

  for (let note of notesArray) {
    if (note.midi < min) min = note.midi
    if (note.midi > max) max = note.midi
  }

  let minPiano = "A2"
  if (min >= 36) minPiano = "C2"
  if (min >= 48) minPiano = "C3"

  let maxPiano = "G7"
  if (max <= 83) maxPiano = "B5"
  if (max <= 71) maxPiano = "B4"

  return { minPiano, maxPiano }
}

function spawnPiano() {
  let { minPiano, maxPiano } = getPianoRange(notesToBePlayed) || { minPiano: "C2", maxPiano: "B6" }
  let keyboard = createPiano({
    min: minPiano,
    max: maxPiano,
    onKeyClicked: (note) => {
      simulateNote(note)
    },
  })

  const pianoSimulationEl = document.getElementById("pianoSimulation")
  pianoSimulationEl.innerHTML = ""
  pianoSimulationEl.appendChild(keyboard._svg)

  const divHide = div("mb-small")
  const hide = a("hidePiano")
  divHide.appendChild(hide)
  divHide.classList.add("right")
  hide.innerText = t("hidePiano")
  hide.addEventListener("click", () => {
    pianoSimulationEl.innerHTML = ""
  })

  pianoSimulationEl.appendChild(divHide)
}

function simulateNote(noteNumber) {
  const fakeMessage = {
    data: [144, noteNumber, 127], // 144 = Note On, velocity 127
  }
  handleMIDIMessage(fakeMessage)
}

function handleMIDIMessage({ data }) {
  const [status, noteNumber, velocity] = data
  log(`Note number ${noteNumber} pressed`, "error")
  if (!currentLectureQuestionEl) {
    return
  }

  // Only respond to Note On with velocity > 0
  if (status === 144 && velocity > 0) {
    //console.log("Playing note:", midiToPianoNote(noteNumber))
    playPianoNotes([{ midi: noteNumber }])
    checkNote(noteNumber)
  }
}

function checkNote(playedMidiNote) {
  const isCorrect = playedMidiNote === notesToBePlayed[currentNoteIndexToBePlayed].midi
  let noteEl = notesToBePlayed[currentNoteIndexToBePlayed].element
  if (isCorrect) {
    let currentKeyHitSuccess = new Date().valueOf()
    if (lastKeyHitSuccess) {
      let deltaTime = (currentKeyHitSuccess - lastKeyHitSuccess) / 1000
      addPianoStats(notesToBePlayed[currentNoteIndexToBePlayed].midi, playedMidiNote, currentKey, deltaTime)
    } else {
      addPianoStats(notesToBePlayed[currentNoteIndexToBePlayed].midi, playedMidiNote, currentKey)
    }
    lastKeyHitSuccess = currentKeyHitSuccess
    log("Note is correct")
    addGoodNote()
    noteEl.classList.add("correct")
    currentNoteIndexToBePlayed++
    if (currentNoteIndexToBePlayed >= notesToBePlayed.length) {
      if (settings.continuousReading === "sameClef") {
        pratiquezLecturePiano(lectureSeededRandom, currentKey)
        return
      }
      if (settings.continuousReading === "differentClef") {
        pratiquezLecturePiano(lectureSeededRandom)
        return
      }
      resetLectureQuestion()
    }
  } else {
    addPianoStats(notesToBePlayed[currentNoteIndexToBePlayed].midi, playedMidiNote, currentKey)
    log("Note is incorrect", "error")
    noteEl.classList.add("incorrect")
    setTimeout(() => {
      noteEl.classList.remove("incorrect")
    }, 300)
    addBadNote()
  }
}

function addGoodNote() {
  let goodButton = currentLectureQuestionEl.querySelector(".correction button:nth-child(1)")
  goodButton.innerText = ++goodButton.dataset.count
}

function addBadNote() {
  let badButton = currentLectureQuestionEl.querySelector(".correction button:nth-child(2)")
  badButton.innerText = ++badButton.dataset.count
}
