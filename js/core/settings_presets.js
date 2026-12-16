// Réglages par défaut : base de tous les presets et valeurs de repli de loadSettings
const settingsPresets = {
  default: {
    notation: "letter",
    tempo: 80,
    repeats: 3,
    frets: 7,
    progressionChords: "G",
    progressionByEarChords: ["I", "ii", "iii", "IV", "V", "vi"],
    plingAtFirstTempo: false,
    accords: ["majeur", "mineur", "7", "maj7", "chord_m7", "dim", "aug", "sus2", "sus4"],
    gammes: ["ionian", "minorPentatonic", "majorPentatonic"],
    lang: "en",
    roots: enharmonicKeys,
    questions: [
      "intervalle",
      "gamme",
      "chord",
      "chordChange",
      "chordsInKey",
      "nthNoteInKey",
      "chordsInProgression",
      "relativeKey",
    ],
    timerInSeconds: 0,
    autoSelectBadAfterTimer: "true",
    instruments: "piano",
    audioLatency: 0, // setOption convertit les valeurs numériques en Number ; ms, compensation des écouteurs Bluetooth pour les indicateurs visuels
    showNotes: "piano_staff",
    continuousReading: "non",
    octavesDifficulty: "medium",
    clefs: ["treble", "bass"],
    afficherCorrection: "false",
    pianoRythm: possibleTiming.map((x) => x.name).filter((x) => !x.includes("Rest")),
    melodyMaxGapInDegrees: 3,
    melodyDegreeLimitHigh: 8,
    melodyDegreeLimitLow: -3,
    melodyAccidentals: "none", // none, some, lot
    continuousQuestions: "false",
    ttsQuestion: "false",
    handsfreeRepeats: 1, // nombre de fois que le son est joué (chordQualityByEar, intervalByEar, progressionByEar) en mode TTS
    desactiverEncouragements: "false"
  },
}

// Presets par objectif : partent des réglages par défaut et ne changent que ce qui compte
const goalPresetBase = settingsPresets.default
settingsPresets.goals = {
  // Théorie à l'écran : intervalles, gammes, accords, clés, transposition
  theory: {
    ...goalPresetBase,
    questions: [
      "intervalle",
      "gamme",
      "chord",
      "chordsInKey",
      "nthNoteInKey",
      "relativeKey",
      "chordsInProgression",
      "transposition",
    ],
    gammes: ["ionian", "aeolian", "harmonicMinor", "majorPentatonic", "minorPentatonic"],
    showNotes: "piano_staff",
  },
  // Théorie sans écran : seules ces questions lisent leur réponse à voix haute et s'enchaînent
  theoryHandsfree: {
    ...goalPresetBase,
    questions: ["intervalle", "nthNoteInKey", "relativeKey"],
    timerInSeconds: 7,
    autoSelectBadAfterTimer: "true",
    continuousQuestions: "true",
    ttsQuestion: "true",
    showNotes: "none",
    desactiverEncouragements: "true",
  },
  // Sans écran : la question et la réponse sont lues à voix haute et s'enchaînent
  earHandsfree: {
    ...goalPresetBase,
    questions: ["intervalByEar", "chordQualityByEar", "progressionByEar"],
    accords: ["majeur", "mineur", "7", "maj7", "chord_m7", "dim", "aug", "sus4", "sus2"],
    timerInSeconds: 3,
    autoSelectBadAfterTimer: "true",
    continuousQuestions: "true",
    ttsQuestion: "true",
    handsfreeRepeats: 3,
    showNotes: "none",
    desactiverEncouragements: "true",
  },
  // Reconnaître à l'oreille, sans instrument à portée de main
  earNoPiano: {
    ...goalPresetBase,
    questions: ["intervalByEar", "chordQualityByEar", "progressionByEar"],
    accords: ["majeur", "mineur", "7", "maj7", "chord_m7", "dim", "aug", "sus2", "sus4"],
    progressionByEarChords: ["I", "ii", "iii", "IV", "V", "vi"],
    showNotes: "piano_staff",
  },
  // Entendre puis retrouver au clavier
  earWithPiano: {
    ...goalPresetBase,
    questions: ["intervalByEar", "melodyByEar", "progressionByEar"],
    progressionByEarChords: ["I", "ii", "iii", "IV", "V", "vi"],
    instruments: "piano",
    showNotes: "piano",
    melodyMaxGapInDegrees: 3,
    melodyDegreeLimitHigh: 8,
    melodyDegreeLimitLow: -3,
    melodyAccidentals: "none",
  },
  // Lecture à vue, rythme, technique et renversements
  pianoFluency: {
    ...goalPresetBase,
    questions: ["chord", "gamme", "transposition", "chordChange", "pratiquezLecturePiano", "pianoRythm", "chordSimilarities"],
    showNotes: "piano_staff",
    continuousReading: "non",
    octavesDifficulty: "medium",
    clefs: ["treble", "bass"],
  },
  // Gammes majeures et mineures dans toutes les clés, avec accords et degrés de la clé
  pianoScales: {
    ...goalPresetBase,
    questions: ["gamme", "chordsInKey", "nthNoteInKey", "relativeKey"],
    gammes: ["ionian", "aeolian", "harmonicMinor", "melodicMinorAsc"],
    roots: enharmonicKeys,
    showNotes: "piano_staff",
  },
}


function saveCurrentSettings() {
  let settingName = prompt(t("settingNamePlaceholder"))
  if (settingName) {
    saveSettings(settingName, settings)
  }
  else {
    alert(t("invalidSettingName"))
  }
}

function saveSettings(settingName, settings) {
  if (settingName) {
    const savedSettings = JSON.parse(localStorage.getItem("savedSettings")) || []
    savedSettings.push({ name: settingName, settings: settings })
    localStorage.setItem("savedSettings", JSON.stringify(savedSettings))
    notify(t("settingsSaved"), "success")
    renderSavedSettings()
  }
  else {
    return
  }
}

function renderSavedSettings() {
  const savedSettings = JSON.parse(localStorage.getItem("savedSettings")) || []
  const container = document.getElementById("savedSettingsContainer")
  container.innerHTML = ""
  if (savedSettings.length === 0) {
    let pEl = document.createElement("p")
    pEl.innerText = t("noSavedSettings")
    container.appendChild(pEl)
    return
  }
  for (const { name, settings } of savedSettings) {
    let li = document.createElement("li")
    li.style = "display: flex; justify-content: space-between; align-items: center; gap: 1em"
    let link = document.createElement("a")
    link.href = "#"
    link.innerText = name
    link.addEventListener("click", (a) => {
      a.preventDefault()
      presetSetting(settings)
    })
    li.appendChild(link)

    let actions = div()
    actions.style = "font-size: 0.8em; color: var(--text-secondary)"

    let shareLink = document.createElement("a")
    shareLink.href = "#"
    shareLink.innerText = t("share")
    shareLink.addEventListener("click", (a) => {
      a.preventDefault()
      let settingName = prompt(t("settingNamePlaceholder"), name)
      if (settingName) {
        const shareableSettings = { name: settingName, settings: settings }
        const shareableString = encodeSettings(shareableSettings)
        navigator.clipboard.writeText(window.location.href + "?settings=" + shareableString).then(() => {
          notify(t("settingsCopiedToClipboard"), "success")
        })
      }
    })
    actions.appendChild(shareLink)
    actions.appendChild(document.createTextNode(" | "))
    let deleteLink = document.createElement("a")
    deleteLink.href = "#"
    deleteLink.innerText = t("delete")
    deleteLink.addEventListener("click", (a) => {
      a.preventDefault()
      if (!confirm(t("deleteConfirmation"))) {
        return
      }
      savedSettings.splice(savedSettings.indexOf(settings), 1)
      localStorage.setItem("savedSettings", JSON.stringify(savedSettings))
      renderSavedSettings()
    })
    actions.appendChild(deleteLink)

    li.appendChild(actions)

    container.appendChild(li)
  }
}


