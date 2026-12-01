function gamme(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let noteIndex = keyIndex(key)
  const randomGammeName = seededRandom.chooseOne(settings.gammes)
  const gammeIndex = gammes.findIndex((x) => x.name === randomGammeName)
  const gamme = getGamme(noteIndex, gammeIndex)
  answerNode = div("mw-100")
  answerNode.appendChild(p(join(gamme.notes)))

  if (settings.showNotes === "guitar") {
    let guitarWrapper = createGuitar({ notes: [], fretCount: 13 })
    answerNode.appendChild(guitarWrapper)
    highlightNotes(guitarWrapper, gamme.notes, gamme.tonique)
  }
  if (settings.showNotes.includes("piano")) {
    let pianoWrapper = createPiano({ notes: gamme.notes }, true)
    answerNode.appendChild(pianoWrapper._svg)
    if (gamme.type.fingers) {
      let fingering = gamme.type.fingers.find((x) => x.root == key)
      if (fingering) {
        answerNode.appendChild(p("RH: " + join(fingering.RH)))
        answerNode.appendChild(p("LH: " + join(fingering.LH)))
      }
    }
    if (settings.showNotes.includes("staff")) {
      answerNode.appendChild(simpleNotesStaff(gamme.notes, stacked = false))
    }
  }
  let questionText = t("gamme")(printNote(gamme.tonique), t(gamme.type.name)) + " ?"

  createQuestion({
    questionText,
    answerNode: answerNode,
    extraInfos: join(gammes[gammeIndex].notes),
  })

  return { questionText, key }
}
