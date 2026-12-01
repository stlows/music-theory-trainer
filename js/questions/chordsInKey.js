function chordsInKey(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let questionText = t("chordsInTheKey")(key)
  createQuestion({
    questionText,
    answerText: join(getChordDegrees(key)),
    notTimed: true
  })
  return { questionText, key }
}
