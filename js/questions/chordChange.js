function chordChange(seededRandom) {
  let degreeFrom = seededRandom.int(6, 1)
  let degreeTo = seededRandom.int(6, 1)
  let inversion = seededRandom.int(3)
  let inversionText = ""
  if (inversion === 0) {
    inversionText = t("rootPosition")
  } else if (inversion === 1) {
    inversionText = t("firstInversion")
  } else if (inversion === 2) {
    inversionText = t("secondInversion")
  }
  let answerNode = div()
  let order = ["C", "F", "B♭", "E♭", "A♭", "D♭", "G♭", "B", "E", "A", "D", "G"]
  //let order = ["C", "G", "D", "A", "E", "B", "F♯", "D♭", "A♭", "E♭", "B♭", "F"]
  for (let i = 0; i < order.length; i++) {
    let key = order[i]
    let chordFrom = getChordDegree(key, degreeFrom)
    let chordTo = getChordDegree(key, degreeTo)
    answerNode.appendChild(p(`(${key}) ${chordFrom} → ${chordTo}`))
  }

  let questionText = `${getRoman(degreeFrom)} (${inversionText}) → ${getRoman(degreeTo)}`
  createQuestion({
    questionText,
    answerNode,
    notTimed: true
  })
  return { questionText, key: "NA" }
}
