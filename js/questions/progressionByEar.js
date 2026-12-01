function progressionByEar(seededRandom) {

  let key = seededRandom.chooseOne(settings.roots)
  let numberOfChords = 4
  const chords = seededRandom.chooseManyWithRepetition([1, 2, 3, 5, 6], numberOfChords - 1)
  chords.unshift(1) // always start with the tonic
  let startMidi = startMidiForKey(key)

  let chordMidis = chords.map(chord => seededRandom.chooseOne(romanChordNotes[getRoman(chord)]).map(interval => interval + startMidi))
  const chordProgressionTempo = 115

  playProgression(chordMidis, chordProgressionTempo)

  let answerNode = div()

  let chordBoxesWrapper = div("chordBoxWrapper")

  for (let i = 0; i < chords.length; i++) {
    let chordBox = div("chordBox")
    chordBox.innerText = "?"
    chordBox.addEventListener("click", () => {
      chordBox.innerText = getRoman(chords[i]) + " (" + t(getChordDegree(key, chords[i])) + ")"
    })
    if (i === 0) {
      chordBox.click()
    }
    chordBoxesWrapper.appendChild(chordBox)
  }
  answerNode.appendChild(chordBoxesWrapper)

  answerNode.appendChild(replayButton(() => playProgression(chordMidis, chordProgressionTempo)))

  let questionText = t("whatIsThisProgression")(key)
  createQuestion({
    questionText,
    answerNode: answerNode,
    notTimed: true,
    autoAnswer: true,
  })
  return { questionText, key }

}
