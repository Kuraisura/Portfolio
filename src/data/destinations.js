export const destinations = [
  ['projects','Projects'], ['about','About'], ['skills','Skills'],
  ['work-experience','Experience'], ['certificates','Certificates'],
  ['education','Education'], ['contact','Contact']
];

export function resolveScreen(id) {
  return destinations.some(([key]) => key === id) ? id : 'projects';
}
