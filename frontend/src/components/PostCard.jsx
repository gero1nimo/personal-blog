import { Link } from 'react-router-dom';
import Icon from './ui/Icon';
import { CoverImage } from './ui/Decor';
import { formatDate } from '../utils/format';

// Blog kartı (blog_desktop tasarımı). Kartın tamamı yazıya bağlanır.
const PostCard = ({ post, headingLevel = 'h3' }) => {
  const HeadingTag = headingLevel;
  const firstTag = (post.tags ?? [])[0];

  return (
    <article className="relative bg-brand-surface rounded-xl border border-outline-variant hover:border-brand-accent focus-within:border-brand-accent hover:shadow-[0_0_16px_rgba(0,240,255,0.25)] transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      <div>
        <div className="relative h-48 overflow-hidden bg-surface-container-lowest border-b border-outline-variant">
          <CoverImage
            src={post.coverImgUrl}
            alt=""
            icon="article"
            imgClassName="transition-transform duration-300 group-hover:scale-105"
          />
          {firstTag ? (
            <span className="absolute top-3 left-3 bg-brand-black/90 border border-brand-accent/40 text-brand-accent px-2.5 py-1 font-mono text-label-mono-xs uppercase tracking-wider">
              {firstTag}
            </span>
          ) : null}
        </div>
        <div className="p-5 md:p-6">
          <div className="flex items-center justify-between gap-2 mb-3 font-mono text-label-mono text-on-surface-variant">
            <time dateTime={post.createdAt}>{formatDate(post.createdAt).toUpperCase()}</time>
            {(post.tags ?? []).length > 1 ? (
              <span className="text-outline truncate">+{post.tags.length - 1} TAGS</span>
            ) : null}
          </div>
          <HeadingTag className="font-display text-headline-sm text-primary font-bold mb-3 group-hover:text-brand-accent transition-colors duration-150">
            <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {post.title}
            </Link>
          </HeadingTag>
          <p className="text-body-md text-on-surface-variant line-clamp-3">{post.summary}</p>
        </div>
      </div>
      <div className="px-5 md:px-6 pb-5 md:pb-6 flex items-center justify-between border-t border-outline-variant/60 pt-4 font-mono text-label-mono">
        <span className="text-on-surface-variant">{post.readingTime ? `${post.readingTime} MIN READ` : ''}</span>
        <span className="inline-flex items-center gap-1 text-brand-accent group-hover:translate-x-1 transition-transform duration-150">
          READ LOG <Icon name="arrow_forward" className="text-[16px]" />
        </span>
      </div>
    </article>
  );
};

export default PostCard;
