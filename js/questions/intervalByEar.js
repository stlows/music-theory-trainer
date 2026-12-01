function intervalByEar(seededRandom) {
  const startMidi = 48
  const endMidi = 72
  const maxInterval = 12 // octave
  const bassIndex = seededRandom.int(endMidi + 1, startMidi)
  const interval = seededRandom.int(maxInterval + 1)
  let questionText = t("whatIsThisInterval")

  let forceOctaveBreaks = interval >= 14 ? [1] : []

  // Indice : texte(s) + piano/portée avec les notes MIDI données
  function indiceNode(texts, midis) {
    const el = div()
    texts.forEach((text) => el.appendChild(p(text)))
    const pianoNotes = midis.map(midiToPianoNote)
    if (settings.showNotes.includes("piano")) {
      let pianoWrapper = createPiano(
        { notes: pianoNotes, min: midiToPianoNote(bassIndex - 5), max: midiToPianoNote(bassIndex + maxInterval + 5), forceOctaveBreaks },
        false,
        true
      )
      el.appendChild(pianoWrapper._svg)
    }
    if (settings.showNotes.includes("staff")) {
      el.appendChild(simpleNotesStaff(pianoNotes, false, forceOctaveBreaks))
    }
    return el
  }

  let indice1Div = indiceNode([midiToDisplayNote(bassIndex)], [bassIndex])
  let indice2Div = indiceNode(
    [midiToDisplayNote(bassIndex) + " - " + midiToDisplayNote(bassIndex + interval), interval],
    [bassIndex, bassIndex + interval]
  )

  let answerNode = div()
  answerNode.appendChild(replayButton(() => playNotes(bassIndex, interval)))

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
