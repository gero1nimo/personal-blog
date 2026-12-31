import { useEffect, useState } from 'react';
import { blogApi } from '../services/api';
import { FramedTitle, ZigzagDivider } from './ui/SectionTitle';
import PostCard from './PostCard';
import Button from './ui/Button';
import { SkeletonCard, StateMessage } from './ui/States';

// Ana sayfadaki "Latest Posts" bölümü: son 3 yayınlanmış yazı. Yazı yoksa bölüm gizlenir.
// Yüklenirken iskelet kartlar yer tutar; altındaki iletişim bölümü sonradan aşağı kaymasın.
const LatestPosts = () => {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  useEffect(() => {
    let cancelled = false;
    blogApi
      .getAll({ size: 3 })
      .then((data) => {
        if (cancelled) return;
        setPosts(data?.items ?? []);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'ready' && posts.length === 0) return null;

  return (
    <section id="blog" aria-labelledby="latest-posts-title" className="py-20 md:py-28 border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-12 md:mb-16 gap-6">
          <FramedTitle id="latest-posts-title">Latest Posts</FramedTitle>
          <ZigzagDivider />
        </div>
        {status === 'loading' ? (
          <p role="status" className="sr-only">
            Loading posts
          </p>
        ) : null}
        {status === 'error' ? (
          <StateMessage tone="error" icon="cloud_off" title="Posts could not be loaded" text="Please try again later." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {status === 'loading'
              ? [0, 1, 2].map((n) => <SkeletonCard key={n} className="min-h-108" />)
              : posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        )}
        <div className="mt-12 text-center">
          <Button to="/blog" variant="outline" iconRight="arrow_forward">
            View all articles
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LatestPosts;
