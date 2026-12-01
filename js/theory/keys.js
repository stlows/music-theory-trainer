function getRandomRootIndex(seededRandom) {
  const tonic = seededRandom.chooseOne(settings.roots)
  return notes.findIndex((x) => x.root === tonic)
}

function keyIndex(key) {
  return notes.findIndex((x) => x.root === key)
}

function getRandomEnharmonicKey(seededRandom) {
  return seededRandom.chooseOne(settings.roots.filter((x) => enharmonicKeys.indexOf(x) > -1))
}

// Tonique parmi settings.roots puis accord parmi settings.accords (ordre des tirages fixe : rejouable par seed)
function getRandomChord(seededRandom) {
  const key = seededRandom.chooseOne(settings.roots)
  const noteIndex = keyIndex(key)
  const accordSettingsIndex = seededRandom.int(settings.accords.length)
  const accordIndex = accords.findIndex((x) => x.name === settings.accords[accordSettingsIndex])
  const accord = getAccord(noteIndex, accordIndex)
  return { key, noteIndex, accordIndex, accord }
}

Array.prototype.sortEnharmonicFirst = function () {
  return this.sort((a, b) => {
    const aPriority = enharmonicKeys.includes(a)
    const bPriority = enharmonicKeys.includes(b)

    if (aPriority === bPriority) return 0
    return aPriority ? -1 : 1
  })
}

const midiPianoNotes = [
  19, 21, 23, 24, 26, 28, 29, 31, 33, 35, 36, 38, 40, 41, 43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81,
  83, 84, 86, 88, 89, 91, 93, 95, 96, 98, 100, 101, 103,
]
const midiNaturals = ["C", "C", "D", "D", "E", "F", "F", "G", "G", "A", "A", "B"]
const midiNaturalsFlats = ["C", "D", "D", "E", "E", "F", "G", "G", "A", "A", "B", "B"]

function noteToMidiNumber(note, octave, key = "C") {
  const sharpMap = { C: 0, "C♯": 1, D: 2, "D♯": 3, E: 4, "E♯": 5, F: 5, "F♯": 6, G: 7, "G♯": 8, A: 9, "A♯": 10, B: 11, "B♯": 12 }
  const flatMap = { "C♭": -1, C: 0, "D♭": 1, D: 2, "E♭": 3, E: 4, "F♭": 4, F: 5, "G♭": 6, G: 7, "A♭": 8, A: 9, "B♭": 10, B: 11 }

  // Determine if this key uses flats or sharps
  const useSharps = !key.includes("b") && !key.includes("♭") && key !== "F"
  const signature = keySignatureMap[key] || []

  let actualNote = note

  // Apply key signature
  if (useSharps && signature.includes(note)) {
    actualNote = note + "♯"
  } else if (!useSharps && signature.includes(note + "♭")) {
    actualNote = note + "♭"
  }

  // Look up in correct map
  const semitone = useSharps ? sharpMap[actualNote] : flatMap[actualNote]

  if (semitone == null) {
    throw new Error(`Invalid or unhandled note: ${note} in key ${key}`)
  }

  return (octave + 5) * 12 + semitone
}

const keyOffset = { C: 0, "D♭": 1, D: 2, "E♭": 3, E: 4, F: 5, "F♯": 6, G: 7, "A♭": -4, A: -3, B: -1, "B♭": -2 }

// Note MIDI de la tonique autour du Do central (60) pour une tonalité
function startMidiForKey(key) {
  if (keyOffset[key] == undefined) {
    throw new Error(`Cette clé ${key} n'est pas prise en compte pour la dictée.`)
  }
  return 60 + keyOffset[key]
}

// "C#4" -> "C♯4"
function midiToDisplayNote(midi) {
  return midiToPianoNote(midi).replace(/#/g, "♯").replace(/b/g, "♭")
}
