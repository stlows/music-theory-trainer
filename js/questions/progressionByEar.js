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
  const clearIndicator = () => chordBoxes.forEach((box) => box.classList.remove("playing"))
  let currentRun
  function playWithIndicator(times = 1, onEnd = () => {}) {
    const repeated = Array(times).fill(chordMidis).flat()
    playProgression(repeated, chordProgressionTempo, {
      onChord: (i, barSec) => {
        clearIndicator()
        const box = chordBoxes[i % chords.length]
        box.style.setProperty("--chord-duration", barSec + "s")
        void box.offsetWidth // reflow pour relancer l'animation
        box.classList.add("playing")
      },
      onEnd: () => {
        clearIndicator()
        onEnd()
      },
    })
    currentRun = progressionRun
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

  answerNode.appendChild(replayButton(() => playWithIndicator()))

  let questionText = t("whatIsThisProgression")(key)

  // Mode continu (hands-free) : la progression est jouée (répétée avec TTS), puis le minuteur
  // débute ; à la fin, les accords sont dévoilés et lus à voix haute.
  const continuousMode = settings.continuousQuestions == "true" && settings.timerInSeconds > 0
  if (continuousMode) {
    const times = settings.ttsQuestion == "true" ? settings.handsfreeRepeats : 1
    const questionWrapper = createQuestion({
      questionText,
      answerText: chords.join(" - "),
      answerTts: progressionToSpeech(chords),
      playBeforeTimer: (startTimer) => {
        playWithIndicator(times, startTimer)
        return () => {
          stopProgression(currentRun)
          clearIndicator()
        }
      },
    })
    questionWrapper.querySelector(".answer").addEventListener("click", () => chordBoxes.forEach((box) => box.click()))
    questionWrapper.appendChild(answerNode)
    return { questionText, key }
  }

  playWithIndicator()
  createQuestion({
    questionText,
    answerNode: answerNode,
    notTimed: true,
    autoAnswer: true,
  })
  return { questionText, key }

}
