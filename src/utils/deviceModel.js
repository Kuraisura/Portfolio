export function defaultDevice(project) {
  if (project.type==='Mobile') return project.stats.platform.includes('Android') ? 'android' : 'iphone';
  if (project.type==='Websites') return 'mac';
  return project.type==='Desktop' ? 'laptop' : 'pc';
}

export function captureKey(device) {
  if (device==='android' || device==='iphone') return 'phone';
  if (['mac','laptop','pc'].includes(device)) return 'desktop';
  return device;
}
