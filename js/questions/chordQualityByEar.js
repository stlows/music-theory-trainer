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
  // Au clic, la tonique s'ajoute au texte de la question et le bouton disparaît
  revealTonic.addEventListener("click", () => {
    questionWrapper.querySelector("h4").innerText = `${questionText} (${t("tonique")} : ${printNote(key)})`
    revealTonic.remove()
  })
  questionWrapper.appendChild(revealTonic)

  return { questionText, key }
}
