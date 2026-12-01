function chordsInProgression(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  const chords = seededRandom.chooseManyWithRepetition([1, 2, 3, 4, 5, 6], 4)
  const progression = join(chords.map(getRoman))
  let questionText = t("chordsInProgression")(key, progression)
  createQuestion({
    questionText,
    answerText: join(chords.map((x) => getChordDegree(key, x))),
    extraInfos: join(getChordDegrees(key)),
    notTimed: true
  })
  return { questionText, key }
}
