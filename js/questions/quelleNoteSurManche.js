function quelleNoteSurManche(seededRandom) {
  const corde = seededRandom.int(7, 1)
  const fret = seededRandom.int(parseInt(settings.frets) + 1, 1)
  let questionTitle = t("whatIsThisNote")
  createGuitarQuestion({
    questionText: questionTitle,
    answerText: printNote(note(corde - 1, fret)),
    notes: [{ corde, fret, color: "#1E90FF", selected: true }],
  })
  return { questionText: questionTitle, key: note(corde - 1, fret) }
}
