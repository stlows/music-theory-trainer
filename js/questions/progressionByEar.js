function progressionByEar(seededRandom) {

  let key = seededRandom.chooseOne(settings.roots)
  let numberOfChords = 4
  // Accords choisis dans les réglages (chiffres romains)
  let pool = settings.progressionByEarChords.filter(roman => romanChords[roman])
  if (pool.length === 0) {
    pool = ["I"]
  }

  const chords = seededRandom.chooseManyWithRepetition(pool, numberOfChords - 1)
  chords.unshift("I") // on commence toujours par la tonique
  let startMidi = startMidiForKey(key)

  let chordMidis = chords.map(roman => seededRandom.chooseOne(romanChords[roman].voicings).map(interval => interval + startMidi))
  const chordProgressionTempo = 115

  playProgression(chordMidis, chordProgressionTempo)

  let answerNode = div()

  let chordBoxesWrapper = div("chordBoxWrapper")

  for (let i = 0; i < chords.length; i++) {
    let chordBox = div("chordBox")
    chordBox.innerText = "?"
    chordBox.addEventListener("click", () => {
      chordBox.innerText = chords[i] + " (" + getRomanChordName(key, chords[i]) + ")"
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
