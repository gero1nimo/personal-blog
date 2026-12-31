import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogApi } from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/ui/Pagination';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { CoverImage } from '../components/ui/Decor';
import { LoadingState, StateMessage } from '../components/ui/States';
import { searchInput } from '../components/ui/fieldStyles';
import { formatDate } from '../utils/format';
import usePageMeta from '../hooks/usePageMeta';

const PAGE_SIZE = 6; // öne çıkan yazının altındaki 3 sütunlu ızgara

// Büyük öne çıkan yazı kartı
const FeaturedPost = ({ post }) => (
  <article className="group relative bg-brand-surface border border-outline-variant hover:border-brand-accent focus-within:border-brand-accent hover:shadow-[0_0_16px_rgba(0,240,255,0.25)] transition-all duration-200 overflow-hidden">
    <div className="grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 relative h-64 lg:h-auto lg:min-h-80 overflow-hidden bg-brand-black">
        <CoverImage src={post.coverImgUrl} alt="" icon="article" imgClassName="transition-transform duration-500 group-hover:scale-105 opacity-85" />
        <div className="absolute top-4 left-4 font-mono text-label-mono-xs bg-brand-black/90 border border-brand-accent/40 text-brand-accent px-2.5 py-1 uppercase tracking-wider backdrop-blur-sm">
          {post.featured ? 'Featured article' : 'Latest article'}
        </div>
      </div>
      <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-label-mono">
            {(post.tags ?? []).slice(0, 2).map((tag) => (
              <span key={tag} className="bg-brand-accent/10 border border-brand-accent text-brand-accent px-2 py-0.5 uppercase tracking-wider font-semibold">
                {tag}
              </span>
            ))}
            <time dateTime={post.createdAt} className="text-on-surface-variant">
              {formatDate(post.createdAt).toUpperCase()}
            </time>
            {post.readingTime ? (
              <>
                <span aria-hidden="true" className="text-outline-variant">•</span>
                <span className="text-on-surface-variant">{post.readingTime} MIN READ</span>
              </>
            ) : null}
          </div>
          <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary mb-4 group-hover:text-brand-accent transition-colors duration-150">
            <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {post.title}
            </Link>
          </h2>
          <p className="text-body-md text-on-surface-variant leading-relaxed mb-6">{post.summary}</p>
        </div>
        <div className="pt-6 border-t border-outline-variant flex items-center justify-end">
          <span className="inline-flex items-center gap-1 font-mono text-label-mono font-bold text-brand-accent uppercase tracking-wider">
            Read full article <Icon name="arrow_forward" className="text-[16px] group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  </article>
);

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [allTags, setAllTags] = useState(['all']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  usePageMeta({
    title: 'Blog',
    description: 'Articles and tutorials on backend development, DevOps practices and the technologies behind modern applications.',
  });

  useEffect(() => {
    let cancelled = false;

    const loadPosts = async () => {
      try {
        setLoading(true);
        setError('');
        // Etiket filtresi backend'de ?tag= ile; arama istemci tarafında yapılır.
        const data = await blogApi.getAll({
          size: 100,
          ...(selectedTag !== 'all' ? { tag: selectedTag } : {}),
        });
        if (cancelled) return;
        const items = data?.items ?? [];
        setPosts(items);
        // Çip listesini yalnızca filtresiz ("all") yüklemede tazele ki çipler sabit kalsın.
        if (selectedTag === 'all') {
          setAllTags(['all', ...new Set(items.flatMap((post) => post.tags ?? []))]);
        }
      } catch {
        if (cancelled) return;
        setPosts([]);
        setError('Failed to load articles. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPosts();
    return () => {
      cancelled = true;
    };
  }, [selectedTag, reloadKey]);

  // Arama: başlık + özet (summary) üzerinde istemci tarafı filtre.
  const filteredPosts = posts.filter((post) => {
    const q = searchTerm.toLowerCase();
    return post.title.toLowerCase().includes(q) || (post.summary ?? '').toLowerCase().includes(q);
  });

  // Arama yokken listenin başında büyük öne çıkan kart: önce featured, yoksa en yeni yazı
  const showFeatured = !searchTerm && filteredPosts.length > 0;
  const featuredPost = showFeatured ? filteredPosts.find((p) => p.featured) ?? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.filter((p) => p.id !== featuredPost.id) : filteredPosts;

  const pages = Math.max(1, Math.ceil(gridPosts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const pageItems = gridPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const selectTag = (tag) => {
    setSelectedTag(tag);
    setPage(1);
  };

  const changePage = (p) => {
    setPage(p);
    document.getElementById('recent-writings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-10 w-full">
      {/* Başlık */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-4 font-mono text-label-mono text-brand-accent tracking-widest uppercase">
          <span aria-hidden="true" className="inline-block w-2 h-2 bg-brand-accent"></span>
          <span>// Latest articles</span>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6 mb-6">
          <div className="inline-block border-2 border-brand-accent px-6 py-2 bg-brand-surface">
            <h1 className="font-display text-headline-lg text-brand-accent tracking-widest m-0">BLOG</h1>
          </div>
          <div className="font-mono text-label-mono text-brand-accent tracking-widest pb-2">
            {posts.length} {posts.length === 1 ? 'ARTICLE' : 'ARTICLES'} / {allTags.length - 1} {allTags.length === 2 ? 'TOPIC' : 'TOPICS'}
          </div>
        </div>
        <p className="text-body-lg text-on-surface-variant max-w-3xl mb-8">
          Insights &amp; tutorials: deep dives into backend development, DevOps practices, and the technologies that power modern
          applications.
        </p>

        <div className="flex flex-col lg:flex-row lg:items-center gap-4 pt-4 border-t border-outline-variant">
          <div role="group" aria-label="Filter by tag" className="flex flex-wrap items-center gap-2 flex-1">
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectTag(tag)}
                  className={`px-3.5 py-1.5 min-h-11 sm:min-h-9 border font-mono text-label-mono font-semibold tracking-wider uppercase transition-all duration-150 ${
                    active
                      ? 'bg-brand-accent text-brand-black border-brand-accent font-bold'
                      : 'bg-brand-surface text-on-surface-variant border-outline-variant hover:text-brand-accent hover:border-brand-accent'
                  }`}
                >
                  {tag === 'all' ? `All${selectedTag === 'all' ? ` (${posts.length})` : ''}` : tag}
                </button>
              );
            })}
          </div>
          <div className="relative w-full lg:w-80">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input
              id="blog-search"
              type="search"
              placeholder="Search articles, topics..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className={searchInput}
            />
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingState label="Loading articles" />
      ) : error ? (
        <StateMessage
          tone="error"
          icon="error"
          title={error}
          action={
            <Button onClick={() => setReloadKey((k) => k + 1)} icon="refresh">
              Try again
            </Button>
          }
        />
      ) : filteredPosts.length > 0 ? (
        <>
          {featuredPost ? (
            <section aria-label="Featured article" className="mb-14">
              <FeaturedPost post={featuredPost} />
            </section>
          ) : null}

          {gridPosts.length > 0 ? (
            <section id="recent-writings" aria-labelledby="recent-title" className="mb-14 scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-2 border-b border-outline-variant">
                <h2 id="recent-title" className="font-mono text-title-tech text-brand-accent uppercase">
                  // Recent writings
                </h2>
                <span className="font-mono text-label-mono text-on-surface-variant uppercase" aria-live="polite">
                  Showing {pageItems.length} of {gridPosts.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pageItems.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          ) : null}

          <div className="border-t border-outline-variant pt-8 flex justify-center sm:justify-end">
            <Pagination page={currentPage} pages={pages} onChange={changePage} />
          </div>
        </>
      ) : posts.length === 0 && selectedTag === 'all' ? (
        // Filtresiz liste de boş: henüz yazı yok, filtre önermek yanıltıcı olur
        <StateMessage icon="menu_book" title="No articles yet" text="Nothing has been published here yet. Please check back later." />
      ) : (
        <StateMessage
          icon="search_off"
          title="No articles found"
          text="Try adjusting your search or filter criteria."
          action={
            <Button
              variant="outline"
              icon="filter_alt_off"
              onClick={() => {
                setSearchTerm('');
                selectTag('all');
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}
    </div>
  );
};

export default Blog;
