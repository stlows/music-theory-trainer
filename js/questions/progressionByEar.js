function progressionByEar(seededRandom) {

  let key = seededRandom.chooseOne(settings.roots)
  let numberOfChords = 4
  const chords = seededRandom.chooseManyWithRepetition([1, 2, 3, 5, 6], numberOfChords - 1)
  chords.unshift(1) // always start with the tonic
  if (keyOffset[key] == undefined) {
    throw new Error(`Cette clé ${key} n'est pas prise en compte pour la dictée.`)
  }
  let startMidi = 60 + keyOffset[key]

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

  let replay = button(t("replay"))
  replay.classList.add("gameBtn")
  replay.classList.add("small")
  replay.classList.add("mb-small")
  replay.addEventListener("click", () => playProgression(chordMidis, chordProgressionTempo))
  answerNode.appendChild(replay)

  return createQuestion({
    questionText: t("whatIsThisProgression")(key),
    answerNode: answerNode,
    notTimed: true,
    autoAnswer: true,
  })

}
