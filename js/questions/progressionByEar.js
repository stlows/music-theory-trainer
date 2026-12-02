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
  const chordProgressionTempo = 80

  let answerNode = div()

  let chordBoxesWrapper = div("chordBoxWrapper")
  let chordBoxes = []

  // Barre sous l'accord en cours, qui se remplit pendant sa durée
  function playWithIndicator() {
    playProgression(chordMidis, chordProgressionTempo, {
      onChord: (i, barSec) => {
        chordBoxes.forEach((box) => box.classList.remove("playing"))
        const box = chordBoxes[i]
        box.style.setProperty("--chord-duration", barSec + "s")
        void box.offsetWidth // reflow pour relancer l'animation
        box.classList.add("playing")
      },
      onEnd: () => chordBoxes.forEach((box) => box.classList.remove("playing")),
    })
  }

  for (let i = 0; i < chords.length; i++) {
    let chordBox = div("chordBox")
    chordBoxes.push(chordBox)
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

  answerNode.appendChild(replayButton(playWithIndicator))
  playWithIndicator()

  let questionText = t("whatIsThisProgression")(key)
  createQuestion({
    questionText,
    answerNode: answerNode,
    notTimed: true,
    autoAnswer: true,
  })
  return { questionText, key }

}
