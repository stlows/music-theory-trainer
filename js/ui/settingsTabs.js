// Réglages en onglets : chaque enfant de #settingsBody porte un data-section (voir index.html).
// Les blocs sont déplacés dans un panneau par section, jamais recréés :
// leurs boutons gardent les écouteurs posés par core/settings.js.

const settingsSectionLabels = {
  presets: "presets",
  questions: "questionsAsked",
  content: "contentCategory",
  display: "displayCategory",
  timer: "timedQuestionCategory",
  reading: "readingQuestionsCategory",
  melody: "melodyTrainingCategory",
  progressionByEar: "progressionByEarCategory",
  rythm: "rythmCategory",
  pianoRythm: "pianoRythmCategory",
  practiceTimers: "practiceTimerCategory",
}

function renderSettingsTabs() {
  const body = document.getElementById("settingsBody")
  const groups = new Map()
  for (const node of Array.from(body.children)) {
    const section = node.dataset.section || "other"
    if (!groups.has(section)) {
      groups.set(section, [])
    }
    groups.get(section).push(node)
  }

  const nav = div("settingsTabs")
  const panels = div("settingsPanels")
  const order = ["questions", ...Array.from(groups.keys()).filter((section) => section !== "questions")]
  for (const section of order) {
    if (!groups.has(section)) {
      continue
    }
    const panel = document.createElement("section")
    panel.classList.add("settingsPanel")
    panel.dataset.section = section
    for (const node of groups.get(section)) {
      if (node.tagName === "DETAILS") {
        // L'onglet remplace le <details> : on garde seulement son contenu
        for (const child of Array.from(node.children)) {
          if (child.tagName !== "SUMMARY") {
            panel.appendChild(child)
          }
        }
        node.remove()
      } else {
        panel.appendChild(node)
      }
    }
    panels.appendChild(panel)

    const tab = document.createElement("button")
    tab.classList.add("settingsTab")
    tab.dataset.section = section
    tab.dataset.t = settingsSectionLabels[section] || section
    tab.innerText = t(tab.dataset.t)
    tab.addEventListener("click", () => showSettingsTab(section))
    nav.appendChild(tab)
  }
  body.append(nav, panels)

  // Dernier onglet ouvert, gardé le temps de la session
  const savedTab = sessionStorage.getItem("settingsTab")
  showSettingsTab(groups.has(savedTab) ? savedTab : "questions", false)
}

function showSettingsTab(section, smooth = true) {
  document.querySelectorAll("#settings .settingsTab, #settings .settingsPanel").forEach((el) => {
    el.classList.toggle("active", el.dataset.section === section)
  })
  sessionStorage.setItem("settingsTab", section)
  centerSettingsTab(document.querySelector(`#settings .settingsTab[data-section="${section}"]`), smooth)
}

// Barre horizontale (mobile) : centre l'onglet choisi pour voir ses voisins
function centerSettingsTab(tab, smooth) {
  const nav = tab && tab.parentElement
  if (!nav || nav.scrollWidth <= nav.clientWidth) {
    return // tout est visible (ou barre verticale sur desktop)
  }
  const tabRect = tab.getBoundingClientRect()
  const navRect = nav.getBoundingClientRect()
  nav.scrollTo({
    left: nav.scrollLeft + tabRect.left - navRect.left - (nav.clientWidth - tabRect.width) / 2,
    behavior: smooth ? "smooth" : "auto",
  })
}
