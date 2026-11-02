import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogApi } from '../services/api';
import { FramedTitle, ZigzagDivider } from './ui/SectionTitle';
import PostCard from './PostCard';
import Icon from './ui/Icon';

// Ana sayfadaki "Latest Posts" bölümü: son 3 yayınlanmış yazı. Yazı yoksa bölüm gizlenir.
const LatestPosts = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    blogApi
      .getAll({ size: 3 })
      .then((data) => {
        if (!cancelled) setPosts(data?.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (posts.length === 0) return null;

  return (
    <section id="blog" aria-labelledby="latest-posts-title" className="py-20 md:py-28 border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-12 md:mb-16 gap-6">
          <FramedTitle id="latest-posts-title">Latest Posts</FramedTitle>
          <ZigzagDivider />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 min-h-11 font-mono text-label-mono uppercase tracking-widest text-brand-accent hover:text-brand-accent-hover"
          >
            View all articles <Icon name="arrow_forward" className="text-[16px]" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestPosts;
