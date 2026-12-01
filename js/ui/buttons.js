// Petit bouton de jeu (classes "gameBtn small" + classes supplémentaires)
function gameButton(text, ...classes) {
  const btn = button(text)
  btn.classList.add("gameBtn", "small", ...classes)
  return btn
}

// Bouton "Réécouter"
function replayButton(onClick, marginClass = "mb-small") {
  const replay = gameButton(t("replay"), marginClass)
  replay.addEventListener("click", onClick)
  return replay
}

// Interrupteur 🔈/🔊 ; onChange(isOn) est appelé à chaque clic
function soundToggle(label, initial, onChange) {
  let isOn = initial
  const el = h4("")
  el.classList.add("soundSetting")
  const render = () => (el.innerText = `${label}: ${isOn ? "🔊" : "🔈"}`)
  render()
  el.addEventListener("click", (e) => {
    e.stopPropagation()
    isOn = !isOn
    render()
    onChange(isOn)
  })
  return el
}
