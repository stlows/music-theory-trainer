function nthNoteInKey(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  const degree = seededRandom.int(7, 1)
  let questionText, answerText, questionTts, answerTts
  if (seededRandom.next() < 0.5) {
    questionText = t("nthNoteInKey")(key, getRoman(degree))
    answerText = getChordDegree(key, degree)
    questionTts = t("nthNoteInKey")(noteToSpeech(key), romanToSpeech(getRoman(degree)))
    answerTts = noteToSpeech(getChordDegree(key, degree))
  } else {
    questionText = t("whichDegreeInKey")(getChordDegree(key, degree), key)
    answerText = getRoman(degree)
    questionTts = t("whichDegreeInKey")(noteToSpeech(getChordDegree(key, degree)), noteToSpeech(key))
    answerTts = romanToSpeech(getRoman(degree))
  }
  createQuestion({
    questionText,
    answerText,
    extraInfos: join(getChordDegrees(key)),
    questionTts,
    answerTts
  })
  return { questionText, key }
}
