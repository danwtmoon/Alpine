/**
 * Stage 1 presentation fixture only, deliberately contains no geometry,
 * live status, coordinates, or claim that resort data has been downloaded.
 */
export const sampleResort = {
  name: 'Tignes',
  region: 'Savoie, France',
  label: 'Example resort',
  source: 'sample',
  mapAvailable: false,
} as const;
