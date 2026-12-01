function intervalle(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let rootIndex = keyIndex(key)
  const intervalle = seededRandom.chooseOne(Object.keys(notes[rootIndex]))
  const intervalleIndex = Object.keys(notes[rootIndex]).indexOf(intervalle)
  //const notesDansIntervalle = gammeChromatic.slice(0, gammeChromatic.indexOf(intervalle) + 1)
  const root = notes[rootIndex].root
  const target = notes[rootIndex][intervalle]
  const answerNode = div("mw-100")
  answerNode.appendChild(p(printNote(target)))
  appendNoteVisuals(answerNode, [root, target], { forceOctaveBreaks: intervalleIndex > 14 ? [1] : [] })
  let questionText = `${t(intervalle)} ${t("of")} ${printNote(root)} ?`
  createQuestion({
    questionText,
    answerNode,
    questionTts: `${t(intervalle)} ${t("of")} ${noteToSpeech(root)} ?`,
    answerTts: noteToSpeech(target)
    //extraInfos: join(notesDansIntervalle.map((x) => printNote(notes[rootIndex][x]))),
  })
  return { questionText, key }
}
