import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ClosingCta, Container, Crumbs, Markdown } from '../components/ui';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import { SITE_URL, useSeo } from '../lib/seo';
import { fmtDate } from './Insights';
import NotFound from './NotFound';
import type { Post } from '../lib/types';

export default function PostPage() {
  const { slug = '' } = useParams();
  const { settings } = useSiteContent();
  const [post, setPost] = useState<Post | null | undefined>(undefined);

  // the article body is only fetched when it's opened
  useEffect(() => {
    setPost(undefined);
    supabase.from('posts').select('*').eq('slug', slug).eq('published', true).maybeSingle().then(({ data }) => setPost((data as Post) ?? null));
  }, [slug]);

  const url = `${SITE_URL}/insights/${slug}`;
  useSeo({
    path: `/insights/${slug}`,
    title: post?.title,
    type: 'article',
    description: post?.seo_description || post?.excerpt,
    image: post?.cover_url,
    jsonLd: post ? { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, datePublished: post.published_at, author: { '@type': 'Person', name: post.author || settings.company_name }, publisher: { '@type': 'Organization', name: settings.legal_name }, image: post.cover_url ?? undefined, mainEntityOfPage: url } : undefined,
  });

  if (post === undefined) return <div className="min-h-screen" />;
  if (post === null) return <NotFound />;

  const share = [
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}` },
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
  ];

  return (
    <>
      <article>
        <header className="pb-12 pt-32 sm:pt-40">
          <Container className="max-w-[860px]">
            <Crumbs items={[{ to: '/', label: 'Home' }, { to: '/insights', label: 'Insights' }, { label: post.title }]} />
            <p className="mt-8 text-sm text-moss">
              <Link to={`/insights?category=${encodeURIComponent(post.category)}`} className="font-medium text-citrus-dark hover:underline">{post.category}</Link> · {fmtDate(post.published_at)}
            </p>
            <h1 className="display mt-4 text-[clamp(2.2rem,5vw,4rem)] font-bold">{post.title}</h1>
            {post.excerpt && <p className="mt-6 text-xl leading-relaxed text-forest/70">{post.excerpt}</p>}
            {post.author && <p className="mt-6 font-medium">By {post.author}</p>}
          </Container>
        </header>
        {post.cover_url && (
          <Container className="max-w-[1100px]"><img src={post.cover_url} alt="" className="aspect-[16/8] w-full rounded-[28px] object-cover" /></Container>
        )}
        <Container className="max-w-[720px] py-16">
          <Markdown source={post.body} />
          <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-forest/10 pt-8">
            <span className="text-sm text-moss">Share</span>
            {share.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-4 py-2 text-sm font-medium hover:bg-sage">{s.name}</a>)}
          </div>
        </Container>
      </article>
      <ClosingCta />
    </>
  );
}
