// Două voci generate: una de bărbat la jocurile cu mașini, mecanică și șantier, una de femeie la celelalte.
// O citește și generatorul din `tools/`. Numerele se aud în ambele feluri de jocuri, deci au câte un fișier de fiecare.
export const BARBAT = ['roti', 'cate', 'scade', 'remorca', 'perechi', 'ridica', 'rampa', 'defect', 'motor', 'desfa', 'curse', 'masina', 'bloc', 'robot', 'total'];

export const fisier = (id, joc) => `audio/${id}${id.startsWith('nr-') && BARBAT.includes(joc) ? '-m' : ''}.m4a`;
