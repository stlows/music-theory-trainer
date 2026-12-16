function noteToSpeech(note, lang = 'fr') {

  const base = note[0]

  let result = wordLetter[base]

  if (!result) return note

  if (note.includes('♯♯') || note.includes('##') || note.includes('♭♭') || note.includes('bb')) {
    result += ' double '
  }

  if (note.includes('♯') || note.includes('#')) {
    result += ' dièse'
  }

  if (note.includes('♭') || note.includes('b')) {
    result += ' bémol'
  }

  if (note.includes('m')) {
    result += " mineur"
  }

  return result
}

function romanToSpeech(roman) {
  return {
    "I": "un",
    "ii": "deux",
    "iii": "trois",
    "IV": "quatre",
    "V": "cinq",
    "vi": "six"
  }[roman]
}

// Degré et qualité d'un accord de romanChords : "I" -> "un majeur", "iii" -> "trois mineur", "♭VII" -> "sept bémol majeur"
function romanChordToSpeech(roman) {
  const degrees = { I: "un", II: "deux", III: "trois", IV: "quatre", V: "cinq", VI: "six", VII: "sept" }
  const qualities = { "": "majeur", m: "mineur", dim: "diminué", 7: "dominant 7" }
  const degree = degrees[roman.match(/[IV]+/i)[0].toUpperCase()]
  const flat = roman.startsWith("♭") ? " bémol" : ""
  return `${degree}${flat} ${qualities[romanChords[roman].suffix]}`
}

function progressionToSpeech(romans) {
  return romans.map(romanChordToSpeech).join(", ")
}
