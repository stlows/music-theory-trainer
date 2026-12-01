function chordSimilarities(seededRandom) {
  const accord1 = getRandomChord(seededRandom).accord
  const accord2 = getRandomChord(seededRandom).accord
  const notes1 = [...accord1.notes]
  const notes2 = [...accord2.notes]

  let answerDiv = div()
  for (let i = 0; i < notes1.length; i++) {
    const rotated = rotateArray(notes1, i)
    answerDiv.appendChild(p(join(rotated) + " | " + join(alignNotes(notes2, rotated)), "mb-small"))
  }
  let questionText =
    t("chord")(printNote(accord1.tonique), accord1.type.symbol) + " - " + t("chord")(printNote(accord2.tonique), accord2.type.symbol)
  createQuestion({
    questionText,
    answerNode: answerDiv,
    notTimed: true
  })
  return { questionText, key: "NA" }
}

function alignNotes(arr1, arr2) {
  let bestScore = Infinity
  let bestAlignment = arr1

  for (let i = 0; i < arr1.length; i++) {
    const rotated = rotateArray(arr1, i)
    let score = 0

    for (let j = 0; j < Math.min(rotated.length, arr2.length); j++) {
      let currentScore = getDistance(rotated[j], arr2[j])
      currentScore = currentScore > 6 ? Math.abs(currentScore - 12) : currentScore
      score += currentScore
    }

    if (score < bestScore) {
      bestScore = score
      bestAlignment = rotated
    }
  }

  return bestAlignment
}
