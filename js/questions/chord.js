function chord(seededRandom) {
  const { key, accordIndex, accord } = getRandomChord(seededRandom)
  const answerNode = div("mw-100")
  answerNode.appendChild(p(join(accord.notes)))
  appendNoteVisuals(answerNode, accord.notes, { tonique: accord.tonique, stacked: true, staffOnlyWithPiano: true })
  let questionText = t("chord")(printNote(accord.tonique), accord.type.symbol) + " ?"
  createQuestion({
    questionText,
    answerNode,
    extraInfos: join(accords[accordIndex].notes),
  })

  return { questionText, key }
}
