import previews from '../data/modulePreviews.json';

export function moduleImage(src, thumbnail = false) {
  const entry = previews[src];
  if (!entry) return src;
  const [id, optimized] = entry;
  if (thumbnail) return '/previews/' + id + '.webp';
  return optimized ? '/previews/' + id + '-view.webp' : src;
}

export function findProjectMedia(project, asset) {
  return [
    ...(project.media?.screenshots || []),
    ...(project.media?.additionalScreenshots || []),
    ...(project.media?.videos || []),
  ].find((entry) => entry.asset === asset);
}
