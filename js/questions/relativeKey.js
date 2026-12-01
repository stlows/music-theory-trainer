function relativeKey(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let questionText, answerText, questionTts, answerTts
  if (seededRandom.next() < 0.5) {
    questionText = t("relativeKey")(key, "m")
    answerText = getChordDegree(key, 6)
    questionTts = t("relativeKey")(noteToSpeech(key), "m")
    answerTts = noteToSpeech(getChordDegree(key, 6))
  } else {
    questionText = t("relativeKey")(getChordDegree(key, 6), "M")
    answerText = key
    questionTts = t("relativeKey")(noteToSpeech(getChordDegree(key, 6)), "M")
    answerTts = noteToSpeech(key)
  }
  createQuestion({
    questionText,
    answerText,
    questionTts,
    answerTts
  })
  return { questionText, key }
}
