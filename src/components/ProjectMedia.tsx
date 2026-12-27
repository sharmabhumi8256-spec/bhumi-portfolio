import type { ProjectImage } from '../data/projects';

const url = (src: string) => (/^https?:/.test(src) ? src : import.meta.env.BASE_URL + src);

export function ProjectMedia({ image }: { image: ProjectImage }) {
  return (
    <div className={`media media--${image.kind ?? 'screenshot'}`}>
      <img src={url(image.src)} alt={image.alt} loading="lazy" decoding="async" />
    </div>
  );
}
