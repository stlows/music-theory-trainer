// Ajoute à answerNode la représentation des notes choisie dans settings.showNotes (guitare, piano, portée).
// extraPianoNodes : éléments affichés sous le piano (ex. doigtés).
// staffOnlyWithPiano : la portée n'est affichée que si le piano l'est aussi.
function appendNoteVisuals(
  answerNode,
  notes,
  { tonique = notes[0], stacked = false, forceOctaveBreaks = [], repeatFirstNote = false, extraPianoNodes = [], staffOnlyWithPiano = false } = {}
) {
  if (settings.showNotes === "guitar") {
    const guitarWrapper = createGuitar({ notes: [], fretCount: 13 })
    answerNode.appendChild(guitarWrapper)
    highlightNotes(guitarWrapper, notes, tonique)
  }
  const showPiano = settings.showNotes.includes("piano")
  if (showPiano) {
    answerNode.appendChild(createPiano({ notes, forceOctaveBreaks }, repeatFirstNote)._svg)
    extraPianoNodes.forEach((node) => answerNode.appendChild(node))
  }
  if (settings.showNotes.includes("staff") && (showPiano || !staffOnlyWithPiano)) {
    answerNode.appendChild(simpleNotesStaff(notes, stacked, forceOctaveBreaks))
  }
}
