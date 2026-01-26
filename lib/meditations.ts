export interface Meditation {
  id: string
  name: string
  description: string
  partA: string
  partB: string
  category: "meditation" | "ngondro"
}

export interface Practice {
  id: string
  name: string
  description: string
  type: "prostrations" | "mantras"
  category: "ngondro"
}

export const meditations: Meditation[] = [
  {
    id: "16th-karmapa",
    name: "Medytacja na 16. Karmapę",
    description: "Klasyczna medytacja Diamentowej Drogi z wizualizacją 16. Karmapy",
    partA: "/audio/16karmapa-a.m4a",
    partB: "/audio/16karmapa-b.m4a",
    category: "meditation",
  },
  {
    id: "loving-eyes",
    name: "Medytacja na Czenreziga",
    description: "Medytacja współczucia z wizualizacją Buddy o Kochających Oczach",
    partA: "/audio/chenrezig-a.m4a",
    partB: "/audio/chenrezig-b.m4a",
    category: "meditation",
  },
  {
    id: "diamond-mind",
    name: "Medytacja na Diamentowy Umysł",
    description: "Medytacja oczyszczająca z wizualizacją Wadżrasattwy",
    partA: "/audio/vajrasattva-a.m4a",
    partB: "/audio/vajrasattva-b.m4a",
    category: "ngondro",
  },
]

export const practices: Practice[] = [
  {
    id: "prostrations",
    name: "Praktyka Pokłonów",
    description: "Pokłony przed Schronieniem - oczyszczenie ciała",
    type: "prostrations",
    category: "ngondro",
  },
]

export const durationOptions = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]
