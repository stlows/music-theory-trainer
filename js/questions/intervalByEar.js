function intervalByEar(seededRandom) {
  const startMidi = 48
  const endMidi = 72
  const maxInterval = 12 // octave
  const bassIndex = seededRandom.int(endMidi + 1, startMidi)
  const interval = seededRandom.int(maxInterval + 1)
  let questionText = t("whatIsThisInterval")

  let forceOctaveBreaks = interval >= 14 ? [1] : []
  let indice1Div = div()
  indice1Div.appendChild(p(midiToPianoNote(bassIndex).replace(/#/g, "♯").replace(/b/g, "♭")))
  if (settings.showNotes.includes("piano")) {
    let pianoWrapper = createPiano(
      { notes: [midiToPianoNote(bassIndex)], min: midiToPianoNote(bassIndex - 5), max: midiToPianoNote(bassIndex + maxInterval + 5), forceOctaveBreaks },
      false,
      (fullNoteGiven = true)
    )
    indice1Div.appendChild(pianoWrapper._svg)
  }
  if (settings.showNotes.includes("staff")) {
    indice1Div.appendChild(simpleNotesStaff([midiToPianoNote(bassIndex)]), stacked = false, forceOctaveBreaks)
  }

  let indice2Div = div()
  indice2Div.appendChild(p(midiToPianoNote(bassIndex).replace(/#/g, "♯").replace(/b/g, "♭") + " - " + midiToPianoNote(bassIndex + interval).replace(/#/g, "♯").replace(/b/g, "♭")))
  indice2Div.appendChild(p(interval))
  if (settings.showNotes.includes("piano")) {
    let pianoWrapper = createPiano(
      { notes: [midiToPianoNote(bassIndex), midiToPianoNote(bassIndex + interval)], min: midiToPianoNote(bassIndex - 5), max: midiToPianoNote(bassIndex + maxInterval + 5), forceOctaveBreaks },
      false,
      (fullNoteGiven = true)
    )
    indice2Div.appendChild(pianoWrapper._svg)
  }
  if (settings.showNotes.includes("staff")) {
    indice2Div.appendChild(simpleNotesStaff([midiToPianoNote(bassIndex), midiToPianoNote(bassIndex + interval)]), stacked = false, forceOctaveBreaks)
  }

  let answerNode = div()

  const replay = button(t("replay"))
  replay.classList.add("gameBtn")
  replay.classList.add("small")
  replay.classList.add("mb-small")
  replay.addEventListener("click", () => playNotes(bassIndex, interval))
  answerNode.appendChild(replay)

  let indices = [indice1Div, indice2Div]

  let currentIndex = 0
  let indicesWrapper = div()
  function showNextIndice() {
    if (currentIndex > indices.length) {
      return
    }
    indicesWrapper.innerHTML = ""
    if (currentIndex < indices.length) {
      let indiceText = p(t("indice" + (currentIndex + 1)))
      indicesWrapper.appendChild(indiceText)
    }
    if (currentIndex > 0) {
      indicesWrapper.appendChild(indices[currentIndex - 1])
    }
    currentIndex++
  }
  indicesWrapper.addEventListener("click", showNextIndice)
  showNextIndice()
  answerNode.appendChild(indicesWrapper)
  playNotes(bassIndex, interval)
  createQuestion({
    questionText,
    answerNode,
    autoAnswer: true,
  })
  return { questionText, key: "NA" }
}
