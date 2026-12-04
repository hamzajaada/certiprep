// Simule la latence d'une vraie API (≤ 300 ms).
// Pour brancher un back-end plus tard, il suffit de remplacer le corps
// des fonctions des services par des appels fetch/axios.
export function fakeRequest(data, ms = 200) {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))
}

export function fakeError(message, ms = 200) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
