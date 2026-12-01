function chordQualityByEar(seededRandom) {
  const { key, accord } = getRandomChord(seededRandom)

  const startMidi = startMidiForKey(key)
  let midis = accord.type.notes.map((x) => intervalToMidi[x] + startMidi)
  playChord(midis)

  let questionText = t("qualityOfThisChord")
  let answerText = t(accord.type.name) + " (" + key + ")"
  let questionWrapper = createQuestion({
    questionText,
    answerText,
    answerTts: noteToSpeech(key) + " " + t(accord.type.tts),
  })

  const replay = replayButton(() => playChord(midis), "mt")
  replay.classList.add("mr")
  questionWrapper.appendChild(replay)

  const revealTonic = gameButton(t("revealTonic"), "mt")
  revealTonic.addEventListener("click", (e) => {
    e.stopPropagation()
    revealTonic.innerText = `${t("tonique")} : ${printNote(key)}`
    revealTonic.disabled = true
  })
  questionWrapper.appendChild(revealTonic)

  return { questionText, key }
}
