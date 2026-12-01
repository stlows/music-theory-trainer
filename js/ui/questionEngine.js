const gameEl = document.getElementById("game")

function question() {
  if (questionCount === 0 && settings.desactiverEncouragements == "false") {
    encourageMe()
    return
  }

  resetLectureQuestion()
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
}

function createGuitarQuestion({ questionText = "Test", notes = [], answerText = "", delayedNotes = false, notTimed = false }) {
  const questionWrapper = div("question")
  const question = h4(questionText)
  questionWrapper.appendChild(question)

  const guitar = createGuitar({ notes: delayedNotes ? [] : notes, fretCount: FRET_COUNT })
  questionWrapper.appendChild(guitar)

  let timeoutId
  if (!notTimed) {
    timeoutId = addCorrectionAndTimer(questionWrapper, questionWrapper)
  }

  questionWrapper.addEventListener("click", () => {
    if (!questionWrapper.classList.contains("answered")) {
      questionWrapper.classList.add("answered")
      clearInterval(timeoutId)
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

function addCorrectionAndTimer(questionWrapper, answer, forceCorrectionButtons) {

  let buttonBad
  if (settings.afficherCorrection == "true" || forceCorrectionButtons) {
    let correctionElements = correction()
    buttonBad = correctionElements.buttonBad
    questionWrapper.appendChild(correctionElements.correctionWrapper)
  }

  if (settings.timerInSeconds > 0) {
    questionWrapper.classList.add("timed")
    questionWrapper.style.setProperty("--question-timer", settings.timerInSeconds + "s")
    const timeoutId = setTimeout(() => {
      answer.click()
      if (settings.afficherCorrection == "true" && settings.autoSelectBadAfterTimer === "true") {
        buttonBad.click()
      }
    }, settings.timerInSeconds * 1000)
    return timeoutId
  }
}

function createQuestion({ questionText, answerText, extraInfos, answerNode, light, autoAnswer, notTimed = false, forceCorrectionButtons = false, questionTts, answerTts }) {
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
    let utterance = new SpeechSynthesisUtterance(questionTts)
    utterance.lang = "fr-CA"
    utterance.voice = voice
    window.speechSynthesis.speak(utterance)
  }

  let timeoutId = 0
  if (!notTimed) {
    timeoutId = addCorrectionAndTimer(questionWrapper, answer, forceCorrectionButtons)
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
      clearInterval(timeoutId)
      if (answerTts && settings.ttsQuestion == "true") {
        let utterance = new SpeechSynthesisUtterance(answerTts)
        utterance.lang = "fr-CA"
        utterance.voice = voice
        utterance.onend = checkContinuousQuestion
        window.speechSynthesis.speak(utterance)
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
