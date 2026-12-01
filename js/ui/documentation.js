// <select> de toutes les toniques, tonalités enharmoniques en premier
function keyRootSelect(attributes) {
  return select([...new Set(notes.map((n) => n.root))].sortEnharmonicFirst(), attributes)
}

function printAllGammes() {
  const gammesEl = document.getElementById("gammes")
  gammesEl.innerHTML = ""

  const gammeSelector = div("flex")
  const gammeSelect = select(
    [
      ...new Set(
        gammes.map((g) => {
          return { value: g.name, label: t(g.name) }
        })
      ),
    ],
    { id: "gammeSelect", style: "margin-right: 10px;" }
  )
  const keySelect = keyRootSelect({ id: "keyGammeSelect" })
  const gammeSelectorResult = div("")
  gammeSelectorResult.id = "gammeSelectorResult"

  function updateGammeDisplay() {
    const selectedGamme = document.getElementById("gammeSelect").value
    const selectedKey = document.getElementById("keyGammeSelect").value
    let wrapper = div("gamme")
    let keyIndex = notes.findIndex((n) => n.root === selectedKey)
    let gammeIndex = gammes.findIndex((g) => g.name === selectedGamme)
    let gamme = getGamme(keyIndex, gammeIndex)
    const gammeTitle = h5(t("gamme")(printNote(notes[keyIndex].root), t(gamme.type.name)))
    wrapper.appendChild(gammeTitle)
    wrapper.appendChild(p(join(gamme.notes.map((x) => printNote(x)))))
    let gammeHint = p(join(gamme.type.notes))
    gammeHint.classList.add("hint")
    wrapper.appendChild(gammeHint)
    gammeSelectorResult.innerHTML = ""
    gammeSelectorResult.appendChild(wrapper)
  }
  gammeSelect.addEventListener("change", updateGammeDisplay)
  keySelect.addEventListener("change", updateGammeDisplay)
  gammeSelector.appendChild(gammeSelect)
  gammeSelector.appendChild(keySelect)
  gammesEl.appendChild(gammeSelector)
  gammesEl.appendChild(gammeSelectorResult)
  for (let gammeIndex = 0; gammeIndex < gammes.length; gammeIndex++) {
    let { detailsEl, summary } = details()
    summary.innerText = t(gammes[gammeIndex].name)
    detailsEl.appendChild(p(join(gammes[gammeIndex].notes), "mb-small"))
    detailsEl.appendChild(p(getDescriptionGamme(gammeIndex), "mb-small"))
    for (let noteIndex = 0; noteIndex < notes.length; noteIndex++) {
      let wrapper = div("gamme")
      let gamme = getGamme(noteIndex, gammeIndex)
      const gammeTitle = h5(t("gamme")(printNote(notes[noteIndex].root), t(gamme.type.name)))
      wrapper.appendChild(gammeTitle)
      wrapper.appendChild(p(join(gamme.notes.map((x) => printNote(x)))))
      detailsEl.appendChild(wrapper)
    }
    gammesEl.appendChild(detailsEl)
  }
  updateGammeDisplay()

}

function printAllAccords() {
  const accordsEl = document.getElementById("accords")
  accordsEl.innerHTML = ""
  const accordSelector = div("flex")
  const accordSelect = select(
    [
      ...new Set(
        accords.map((a) => {
          return { value: a.name, label: t(a.name) }
        })
      ),
    ],
    { id: "accordSelect" }
  )
  const keySelect = keyRootSelect({ id: "keyAccordSelect", style: "margin-right: 10px;" })
  const accordSelectorResult = div("")
  accordSelectorResult.id = "accordSelectorResult"

  function updateAccordDisplay() {
    const selectedChord = document.getElementById("accordSelect").value
    const selectedKey = document.getElementById("keyAccordSelect").value
    let wrapper = div("accord")
    let keyIndex = notes.findIndex((n) => n.root === selectedKey)
    let chordIndex = accords.findIndex((a) => a.name === selectedChord)
    let chord = getAccord(keyIndex, chordIndex)
    const chordTitle = h5(t("chord")(printNote(notes[keyIndex].root), chord.type.symbol))
    wrapper.appendChild(chordTitle)
    wrapper.appendChild(p(join(chord.notes.map((x) => printNote(x)))))
    accordSelectorResult.innerHTML = ""
    accordSelectorResult.appendChild(wrapper)
  }
  accordSelect.addEventListener("change", updateAccordDisplay)
  keySelect.addEventListener("change", updateAccordDisplay)

  accordSelector.appendChild(keySelect)
  accordSelector.appendChild(accordSelect)
  accordsEl.appendChild(accordSelector)
  accordsEl.appendChild(accordSelectorResult)

  for (let accordIndex = 0; accordIndex < accords.length; accordIndex++) {
    let { detailsEl, summary } = details()
    summary.innerText = t(accords[accordIndex].name)
    if (accords[accordIndex].symbol && accords[accordIndex].symbol !== t(accords[accordIndex].name)) {
      summary.innerText += ` (${accords[accordIndex].symbol})`
    }
    detailsEl.appendChild(p(join(accords[accordIndex].notes), "mb-small"))
    detailsEl.appendChild(p(getDescriptionAccord(accordIndex), "mb-small"))
    for (let noteIndex = 0; noteIndex < notes.length; noteIndex++) {
      let wrapper = div("accord")
      let accord = getAccord(noteIndex, accordIndex)
      const accordTitle = h5(t("chord")(printNote(notes[noteIndex].root), accord.type.symbol))
      wrapper.appendChild(accordTitle)
      wrapper.appendChild(p(join(accord.notes)))
      detailsEl.appendChild(wrapper)
      const accordTypesGuitare = accordsManches[accord.type.name]
      if (accordTypesGuitare) {
        const accordNotesGuitare = accordTypesGuitare[notes[noteIndex].letter]
        if (accordNotesGuitare) {
          const guitare = createGuitar({ notes: accordNotesGuitare })
          wrapper.appendChild(guitare)
        }
      }
    }
    accordsEl.appendChild(detailsEl)
  }
  updateAccordDisplay()
}

function printAllIntervalles() {
  const intervallesEl = document.getElementById("intervalles")
  intervallesEl.innerHTML = ""
  const intervalleSelector = div("flex")
  const intervalles = Object.keys(notes[0])

  const intervalleSelect = select(
    [
      ...new Set(
        Object.keys(notes[0]).map((i) => {
          return { value: i, label: t(i) }
        })
      ),
    ],
    { id: "intervalleSelect", style: "margin-right: 10px;" }
  )
  const keySelect = keyRootSelect({ id: "keyIntervalleSelect" })
  const intervalleSelectorResult = div("")
  intervalleSelectorResult.id = "intervalleSelectorResult"

  function updateIntervalleDisplay() {
    const selectedIntervalle = document.getElementById("intervalleSelect").value
    const selectedKey = document.getElementById("keyIntervalleSelect").value
    let wrapper = div("intervalle")
    const intervalleTitle = h5(`${t(selectedIntervalle)} ${t("of")} ${selectedKey}`)
    wrapper.appendChild(intervalleTitle)
    wrapper.appendChild(p(notes.find((n) => n.root === selectedKey)[selectedIntervalle]))
    intervalleSelectorResult.innerHTML = ""
    intervalleSelectorResult.appendChild(wrapper)
  }
  intervalleSelect.addEventListener("change", updateIntervalleDisplay)
  keySelect.addEventListener("change", updateIntervalleDisplay)

  intervalleSelector.appendChild(intervalleSelect)
  intervalleSelector.appendChild(keySelect)
  intervallesEl.appendChild(intervalleSelector)
  intervallesEl.appendChild(intervalleSelectorResult)

  updateIntervalleDisplay()
}

function printAllStrumming() {
  const patternsEl = document.getElementById("patterns");
  patternsEl.innerHTML = "";
  for (let patternIndex = 0; patternIndex < patterns.length; patternIndex++) {
    let patternEl = createPattern(patterns[patternIndex], printNote("C"));
    patternsEl.appendChild(patternEl);
  }
}
