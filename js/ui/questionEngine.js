const gameEl = document.getElementById("game")

function question() {
  if (questionCount === 0 && settings.desactiverEncouragements == "false") {
    encourageMe()
    return
  }

  resetLectureQuestion()
  stopRepeated()
  stopProgression()
  const questionFunc = chooseOne(settings.questions)

  let isContinuousType = possibleQuestions.find(x => x.func === questionFunc).continuous
  if (isContinuousType && settings.continuousQuestions == "true") {
    stopContinousQuestionsFlag = false
    document.querySelector("#newQuestion").style.display = "none"
    document.querySelector("#stopContinuousQuestions").style.display = "block"
  }
  if (!isContinuousType) {
    stopContinousQuestionsFlag = true
  }

  if (window[questionFunc]) {
    let seed = random(2147483647)
    gtag("event", "question", { questionFunc, seed })
    let seededRandom = new SeededRandom(seed)
    try {
      let { questionText, key } = window[questionFunc](seededRandom)
      addHistory({ questionFunc, questionTitle: questionText, key, seed, date: new Date().valueOf() })
      questionCount = (questionCount + 1) % 6
    } catch (ex) {
      console.error("Erreur pour la question:")
      console.error(`${questionFunc}(new SeededRandom(${seed}))`)
      console.error(ex)
      gtag("event", "question_error", { questionFunc, seed, ex })
    }
  }
}

let stopContinousQuestionsFlag = false
function stopContinuousQuestions() {
  stopContinousQuestionsFlag = true
  document.querySelector("#newQuestion").style.display = "block"
  document.querySelector("#stopContinuousQuestions").style.display = "none"
}

function clearGame() {
  gameEl.innerHTML = ""
  resetLectureQuestion()
  stopRepeated()
  stopProgression()
}

function createGuitarQuestion({ questionText = "Test", notes = [], answerText = "", delayedNotes = false, notTimed = false }) {
  const questionWrapper = div("question")
  const question = h4(questionText)
  questionWrapper.appendChild(question)

  const guitar = createGuitar({ notes: delayedNotes ? [] : notes, fretCount: FRET_COUNT })
  questionWrapper.appendChild(guitar)

  let stopTimer = () => {}
  if (!notTimed) {
    stopTimer = addCorrectionAndTimer(questionWrapper, questionWrapper)
  }

  questionWrapper.addEventListener("click", () => {
    if (!questionWrapper.classList.contains("answered")) {
      questionWrapper.classList.add("answered")
      stopTimer()
      question.innerText = questionText + " " + answerText
      if (delayedNotes) {
        addNotesToGuitar(guitar, notes)
      }
    }
  })

  gameEl.prepend(questionWrapper)
}

function correction() {
  const correctionWrapper = div("correction")
  const buttonGood = button("✅")
  const buttonBad = button("❌")
  correctionWrapper.appendChild(buttonGood)
  correctionWrapper.appendChild(buttonBad)
  buttonGood.addEventListener("click", () => {
    addResult({ succes: true })
    buttonGood.classList.add("selected")
    buttonGood.disabled = true
    buttonBad.disabled = true
  })
  buttonBad.addEventListener("click", () => {
    addResult({ succes: false })
    buttonBad.classList.add("selected")
    buttonGood.disabled = true
    buttonBad.disabled = true
  })
  return { correctionWrapper, buttonBad, buttonGood }
}

// Retourne une fonction qui arrête le minuteur (et le son qui le précède, s'il y en a un)
function addCorrectionAndTimer(questionWrapper, answer, forceCorrectionButtons, playBeforeTimer) {

  let buttonBad
  if (settings.afficherCorrection == "true" || forceCorrectionButtons) {
    let correctionElements = correction()
    buttonBad = correctionElements.buttonBad
    questionWrapper.appendChild(correctionElements.correctionWrapper)
  }

  let timeoutId
  let cancelled = false
  const startTimer = () => {
    if (cancelled || !(settings.timerInSeconds > 0)) {
      return
    }
    questionWrapper.classList.add("timed")
    questionWrapper.style.setProperty("--question-timer", settings.timerInSeconds + "s")
    timeoutId = setTimeout(() => {
      answer.click()
      if (settings.afficherCorrection == "true" && settings.autoSelectBadAfterTimer === "true") {
        buttonBad.click()
      }
    }, settings.timerInSeconds * 1000)
  }

  let stopSound = () => {}
  if (playBeforeTimer) {
    stopSound = playBeforeTimer(startTimer)
  } else {
    startTimer()
  }

  return () => {
    cancelled = true
    clearTimeout(timeoutId)
    stopSound()
  }
}

// playBeforeTimer(startTimer) : lance un son, appelle startTimer quand le minuteur peut débuter
// et retourne une fonction qui arrête le son (appelée si on répond avant la fin)
function createQuestion({ questionText, answerText, extraInfos, answerNode, light, autoAnswer, notTimed = false, forceCorrectionButtons = false, questionTts, answerTts, playBeforeTimer }) {
  const questionWrapper = div("question")
  if (light) {
    questionWrapper.classList.add("light")
  }
  const question = h4(questionText)
  questionWrapper.appendChild(question)

  const answer = div("answer")
  answer.innerText = t("clickForAnswer")

  questionWrapper.appendChild(answer)

  if (extraInfos) {
    const extrInfosEl = div("extraInfos")
    extrInfosEl.innerText = t(extraInfos)
    questionWrapper.appendChild(extrInfosEl)
  }

  if (questionTts && settings.ttsQuestion == "true") {
    speak(questionTts)
  }

  let stopTimer = () => {}
  if (!notTimed) {
    stopTimer = addCorrectionAndTimer(questionWrapper, answer, forceCorrectionButtons, playBeforeTimer)
  }

  answer.addEventListener("click", (a) => {
    if (!questionWrapper.classList.contains("answered")) {
      if (answerNode) {
        a.target.innerHTML = ""
        a.target.appendChild(answerNode)
      } else {
        a.target.innerText = answerText
      }
      questionWrapper.classList.add("answered")
      stopTimer()
      if (answerTts && settings.ttsQuestion == "true") {
        speak(answerTts, checkContinuousQuestion)
      } else {
        checkContinuousQuestion()
      }

    }
  })

  if (autoAnswer) {
    answer.click()
  }

  gameEl.prepend(questionWrapper)
  return questionWrapper
}

function checkContinuousQuestion() {
  if (settings.continuousQuestions == "true" && settings.timerInSeconds > 0 && !stopContinousQuestionsFlag) {
    requestAnimationFrame(() => window.question())
    stopContinousQuestionsFlag = false
  }
}
