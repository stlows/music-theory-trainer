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

  questionWrapper.appendChild(replayButton(() => playChord(midis), "mt"))

  return { questionText, key }
}
