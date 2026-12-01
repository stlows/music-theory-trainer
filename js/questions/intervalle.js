function intervalle(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let rootIndex = keyIndex(key)
  const intervalle = seededRandom.chooseOne(Object.keys(notes[rootIndex]))
  const intervalleIndex = Object.keys(notes[rootIndex]).indexOf(intervalle)
  //const notesDansIntervalle = gammeChromatic.slice(0, gammeChromatic.indexOf(intervalle) + 1)
  answerNode = div("mw-100")
  answerNode.appendChild(p(printNote(notes[rootIndex][intervalle])))
  if (settings.showNotes === "guitar") {
    let guitarWrapper = createGuitar({ notes: [], fretCount: 13 })
    answerNode.appendChild(guitarWrapper)
    highlightNotes(guitarWrapper, [notes[rootIndex].root, notes[rootIndex][intervalle]], notes[rootIndex].root)
  }
  let forceOctaveBreaks = intervalleIndex > 14 ? [1] : []
  if (settings.showNotes.includes("piano")) {
    let pianoWrapper = createPiano({ notes: [notes[rootIndex].root, notes[rootIndex][intervalle]], forceOctaveBreaks })
    answerNode.appendChild(pianoWrapper._svg)
  }
  if (settings.showNotes.includes("staff")) {
    answerNode.appendChild(simpleNotesStaff([notes[rootIndex].root, notes[rootIndex][intervalle]], stacked = false, forceOctaveBreaks))
  }
  let questionText = `${t(intervalle)} ${t("of")} ${printNote(notes[rootIndex].root)} ?`
  createQuestion({
    questionText,
    answerNode,
    questionTts: `${t(intervalle)} ${t("of")} ${noteToSpeech(notes[rootIndex].root)} ?`,
    answerTts: noteToSpeech(notes[rootIndex][intervalle])
    //extraInfos: join(notesDansIntervalle.map((x) => printNote(notes[rootIndex][x]))),
  })
  return { questionText, key }
}
