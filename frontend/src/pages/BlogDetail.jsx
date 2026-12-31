import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { blogApi } from '../services/api';
import ArticleContent from '../components/ArticleContent';
import PostCard from '../components/PostCard';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { LoadingState, StateMessage } from '../components/ui/States';
import { formatDate } from '../utils/format';
import { useProfile } from '../context/profile';
import usePageMeta from '../hooks/usePageMeta';

// Önceki / sonraki yazı kartı
const NeighborLink = ({ post, direction }) => {
  const isNext = direction === 'next';
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`group block border border-outline-variant bg-brand-surface p-4 hover:border-brand-accent transition-all duration-150 ${isNext ? 'text-right' : ''}`}
    >
      <span className={`font-mono text-label-mono-xs text-brand-accent tracking-wider uppercase flex items-center gap-1 mb-1 ${isNext ? 'justify-end' : ''}`}>
        {!isNext ? <Icon name="arrow_back" className="text-[12px] group-hover:-translate-x-1 transition-transform" /> : null}
        <span>{isNext ? 'Next article' : 'Previous article'}</span>
        {isNext ? <Icon name="arrow_forward" className="text-[12px] group-hover:translate-x-1 transition-transform" /> : null}
      </span>
      <span className="block font-display text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1">{post.title}</span>
      <span className="font-mono text-label-mono-xs text-outline mt-2 block uppercase">
        {formatDate(post.createdAt)}
        {(post.tags ?? [])[0] ? ` // ${post.tags[0]}` : ''}
      </span>
    </Link>
  );
};

const BlogDetail = () => {
  const profile = useProfile();
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(''); // '' | 'not-found' | 'failed'
  const [reloadKey, setReloadKey] = useState(0);
  const [allPosts, setAllPosts] = useState([]);
  const [copied, setCopied] = useState(false);

  const notFound = error === 'not-found';
  usePageMeta({
    title: notFound ? 'Article not found' : post?.title,
    description: post?.summary,
    noIndex: notFound,
  });

  useEffect(() => {
    let cancelled = false;

    const loadPost = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await blogApi.getBySlug(slug); // GET /blogs/slug/{slug}
        if (cancelled) return;
        setPost(data);
      } catch (err) {
        if (cancelled) return;
        setPost(null);
        setError(err.response?.status === 404 ? 'not-found' : 'failed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPost();
    return () => {
      cancelled = true;
    };
  }, [slug, reloadKey]);

  // Önceki/sonraki ve ilgili yazılar için yayınlanmış yazı listesi (başarısız olursa bölümler gizlenir)
  useEffect(() => {
    let cancelled = false;
    blogApi
      .getAll({ size: 100 })
      .then((data) => {
        if (!cancelled) setAllPosts(data?.items ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <LoadingState label="Loading article" className="min-h-[60vh]" />;
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-20">
        <StateMessage
          tone="error"
          icon="error"
          title={notFound ? 'Article not found' : 'This article could not be loaded'}
          text={
            notFound
              ? "The article you're looking for doesn't exist or may have been removed."
              : 'Something went wrong while loading it. Check your connection and try again.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {notFound ? null : (
                <Button onClick={() => setReloadKey((k) => k + 1)} icon="refresh">
                  Retry
                </Button>
              )}
              <Button to="/blog" variant={notFound ? 'primary' : 'outline'} icon="arrow_back">
                Back to Blog
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Pano izni yoksa sessizce geç
    }
  };

  const index = allPosts.findIndex((p) => p.slug === post.slug);
  const prev = index >= 0 && index < allPosts.length - 1 ? allPosts[index + 1] : null; // liste yeniden eskiye
  const next = index > 0 ? allPosts[index - 1] : null;
  const tags = post.tags ?? [];
  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: (p.tags ?? []).filter((t) => tags.includes(t)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ p }) => p);

  return (
    <div className="pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        {/* Başlık alanı (~720px okuma sütunu) */}
        <header className="max-w-[720px] mx-auto mb-10">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 min-h-11 font-mono text-label-mono text-brand-accent hover:underline tracking-widest uppercase mb-4 group transition-colors duration-150"
          >
            <Icon name="arrow_back" className="text-[14px] transition-transform group-hover:-translate-x-1" />
            <span>Back to all articles // Blog</span>
          </Link>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-brand-surface border border-outline-variant px-2.5 py-0.5 font-mono text-label-mono-xs text-brand-accent uppercase tracking-wider"
                >
                  [{tag}]
                </span>
              ))}
            </div>
          )}

          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-primary mb-6">{post.title}</h1>

          <div className="p-3 bg-brand-surface border border-outline-variant flex flex-wrap items-center justify-between font-mono text-label-mono-xs text-on-surface-variant gap-x-4 gap-y-2 uppercase">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Published: <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
              </span>
              {post.readingTime ? (
                <>
                  <span aria-hidden="true" className="text-outline-variant">/</span>
                  <span>Reading time: {post.readingTime} min read</span>
                </>
              ) : null}
            </div>
            <span>Author: {profile.name}</span>
          </div>
        </header>

        {/* Kapak görseli */}
        {post.coverImgUrl ? (
          <figure className="max-w-[720px] mx-auto mb-10 border border-outline-variant bg-brand-surface p-2">
            <img src={post.coverImgUrl} alt={post.title} className="w-full max-h-[420px] object-cover border border-outline-variant" />
          </figure>
        ) : null}

        {/* İçerik: HTML basılmaz, güvenli bloklara bölünür (ArticleContent) */}
        <article className="max-w-[720px] mx-auto text-on-surface">
          <ArticleContent text={post.content ?? ''} lead fallback={<p className="text-on-surface-variant">{post.summary}</p>} />
        </article>

        {/* Paylaşım ve gezinme */}
        <section aria-label="Share and navigate" className="max-w-[720px] mx-auto mt-12 pt-8 border-t border-outline-variant">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-outline-variant">
            <span className="font-mono text-label-mono text-on-surface-variant tracking-wider uppercase">// Share article:</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(post.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="sm"
                icon="share"
              >
                X / Twitter
              </Button>
              <Button
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="sm"
                icon="link"
              >
                LinkedIn
              </Button>
              <Button onClick={copyLink} variant="outline" size="sm" icon={copied ? 'check' : 'content_copy'}>
                <span aria-live="polite">{copied ? 'Copied!' : 'Copy link'}</span>
              </Button>
            </div>
          </div>

          {prev || next ? (
            <nav aria-label="More articles" className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
              {prev ? <NeighborLink post={prev} direction="prev" /> : <span className="hidden md:block"></span>}
              {next ? <NeighborLink post={next} direction="next" /> : null}
            </nav>
          ) : null}
        </section>

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mt-20 pt-10 border-t border-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-8 pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-3 h-3 bg-brand-accent inline-block"></span>
                <h2 id="related-title" className="font-mono text-title-tech uppercase text-primary">
                  &gt;&gt; Related articles
                </h2>
              </div>
              <span className="font-mono text-label-mono-xs text-on-surface-variant tracking-widest uppercase">
                {related.length} matched
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
};

export default BlogDetail;
