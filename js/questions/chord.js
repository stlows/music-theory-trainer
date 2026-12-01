function chord(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let noteIndex = keyIndex(key)
  const accordSettingsIndex = seededRandom.int(settings.accords.length)
  const accordIndex = accords.findIndex((x) => x.name === settings.accords[accordSettingsIndex])
  const accord = getAccord(noteIndex, accordIndex)
  answerNode = div("mw-100")
  answerNode.appendChild(p(join(accord.notes)))
  if (settings.showNotes === "guitar") {
    let guitarWrapper = createGuitar({ notes: [], fretCount: 13 })
    answerNode.appendChild(guitarWrapper)
    highlightNotes(guitarWrapper, accord.notes, accord.tonique)
  }
  if (settings.showNotes.includes("piano")) {
    let pianoWrapper = createPiano({ notes: accord.notes })
    answerNode.appendChild(pianoWrapper._svg)
    if (settings.showNotes.includes("staff")) {
      answerNode.appendChild(simpleNotesStaff(accord.notes, stacked = true))
    }
  }
  let questionText = t("chord")(printNote(accord.tonique), accord.type.symbol) + " ?"
  createQuestion({
    questionText,
    answerNode: answerNode,
    extraInfos: join(accords[accordIndex].notes),
  })

  return { questionText, key }
}
