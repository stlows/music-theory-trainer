function noteSurManche(seededRandom) {
  const noteATrouver = seededRandom.chooseOne(chromatic)
  const notesSurManche = []
  for (let corde = 0; corde < cordes.length; corde++) {
    for (let fret = 0; fret < FRET_COUNT; fret++) {
      const laNote = note(corde, fret)
      if (laNote === noteATrouver) {
        notesSurManche.push({ corde: corde + 1, fret, color: "#1E90FF", selected: true })
      }
    }
  }
  let questionText = `${t("findSome")} ${printNote(noteATrouver)}?`
  createGuitarQuestion({
    questionText,
    notes: notesSurManche,
    delayedNotes: true,
    notTimed: true
  })

  return { questionText, key: noteATrouver }
}
