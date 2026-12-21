import VideoPlayer from './VideoPlayer';
export default function ProjectVideos({ project }) {
  if (!project.media?.videos?.length) return null;
  return (
    <section className="project-videos" aria-label="Project videos">
      <h3>Watch the project</h3>
      {project.media.videos.map((video) => (
        <figure key={video.asset}>
          <div className="project-video-label"><h4>{video.title}</h4><span>{video.kind} · {video.duration}</span></div>
          <VideoPlayer src={video.asset} poster={video.poster} title={video.title} preload="none"/>
          <figcaption>{video.description}</figcaption>
        </figure>
      ))}
    </section>
  );
}
