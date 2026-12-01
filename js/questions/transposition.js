function transposition(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  const chords = seededRandom.chooseManyWithRepetition([1, 2, 3, 4, 5, 6], 4)
  const progression = join(chords.map(x => getChordDegree(key, x)))
  let newKey = seededRandom.chooseOne(settings.roots)
  while (settings.roots.length > 1 && newKey == key) {
    newKey = seededRandom.chooseOne(settings.roots)
  }
  let questionText = t("transposition")(progression, key, newKey)
  createQuestion({
    questionText,
    answerText: join(chords.map(x => getChordDegree(newKey, x))),
    extraInfos: join(chords.map(getRoman)),
    notTimed: true
  })
  return { questionText, key }
}
