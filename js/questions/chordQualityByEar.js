function chordQualityByEar(seededRandom) {
  let key = seededRandom.chooseOne(settings.roots)
  let noteIndex = keyIndex(key)
  const accordSettingsIndex = seededRandom.int(settings.accords.length)
  const accordIndex = accords.findIndex((x) => x.name === settings.accords[accordSettingsIndex])
  const accord = getAccord(noteIndex, accordIndex)

  let startDegree = 0
  if (keyOffset[key] == undefined) {
    throw new Error(`Cette clé ${key} n'est pas prise en compte pour la dictée.`)
  }
  let startMidi = 60 + keyOffset[key]

  let midis = accord.type.notes.map(x => intervalToMidi[x] + startMidi)
  playChord(midis)

  let replay = button(t("replay"))
  replay.classList.add("gameBtn")
  replay.classList.add("small")
  replay.classList.add("mt")
  replay.addEventListener("click", () => playChord(midis))

  let questionText = t("qualityOfThisChord")
  let answerText = t(accord.type.name) + " (" + key + ")"
  let questionWrapper = createQuestion({
    questionText,
    answerText,
    answerTts: noteToSpeech(key) + " " + t(accord.type.tts),
  })

  questionWrapper.appendChild(replay)

  return questionWrapper
}
