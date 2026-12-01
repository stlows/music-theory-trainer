// Ajoute à answerNode la représentation des notes choisie dans settings.showNotes (guitare, piano, portée).
// extraPianoNodes : éléments affichés sous le piano (ex. doigtés).
function appendNoteVisuals(
  answerNode,
  notes,
  { tonique = notes[0], stacked = false, forceOctaveBreaks = [], repeatFirstNote = false, extraPianoNodes = [] } = {}
) {
  if (settings.showNotes === "guitar") {
    const guitarWrapper = createGuitar({ notes: [], fretCount: 13 })
    answerNode.appendChild(guitarWrapper)
    highlightNotes(guitarWrapper, notes, tonique)
  }
  if (settings.showNotes.includes("piano")) {
    answerNode.appendChild(createPiano({ notes, forceOctaveBreaks }, repeatFirstNote)._svg)
    extraPianoNodes.forEach((node) => answerNode.appendChild(node))
  }
  if (settings.showNotes.includes("staff")) {
    answerNode.appendChild(simpleNotesStaff(notes, stacked, forceOctaveBreaks))
  }
}
