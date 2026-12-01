function gamme(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let noteIndex = keyIndex(key)
  const randomGammeName = seededRandom.chooseOne(settings.gammes)
  const gammeIndex = gammes.findIndex((x) => x.name === randomGammeName)
  const gamme = getGamme(noteIndex, gammeIndex)
  const answerNode = div("mw-100")
  answerNode.appendChild(p(join(gamme.notes)))

  const fingering = gamme.type.fingers && gamme.type.fingers.find((x) => x.root == key)
  appendNoteVisuals(answerNode, gamme.notes, {
    tonique: gamme.tonique,
    repeatFirstNote: true,
    extraPianoNodes: fingering ? [p("RH: " + join(fingering.RH)), p("LH: " + join(fingering.LH))] : [],
    staffOnlyWithPiano: true,
  })
  let questionText = t("gamme")(printNote(gamme.tonique), t(gamme.type.name)) + " ?"

  createQuestion({
    questionText,
    answerNode,
    extraInfos: join(gammes[gammeIndex].notes),
  })

  return { questionText, key }
}
