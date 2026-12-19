const phones = [['iphone','iPhone'],['android','Android'],['ipad','iPad']];
const computers = [['mac','MacBook'],['laptop','Laptop'],['pc','PC']];

export function isWeb(project) {
  return project.type==='Websites' || project.stats.platform==='Web + Camera';
}

export function devicesFor(project) {
  const desktop=project.stats.platform==='Windows' ? computers.slice(1) : computers;
  const models=project.type==='Mobile' ? phones : isWeb(project) ? [...phones,...computers] : desktop;
  return [['original','Original'],...models];
}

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
