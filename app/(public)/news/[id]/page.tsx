import { notFound } from 'next/navigation';
import PageHero from '../../(component)/PageHero';
import Breadcrumbs from '../../(component)/Breadcrumbs';
import { getNewsById } from '@/lib/repositories/news.repository';
import { Calendar, User } from 'lucide-react';
import NewsImageCarousel from '../../(component)/NewsImageCarousel';
import { parseNewsContent } from '@/lib/utils/news-content';
import { getYouTubeEmbedUrl } from '@/lib/utils/youtube';

interface NewsDetailPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
    const { id } = await params;
    const newsItem = await getNewsById(id);

    if (!newsItem) {
        notFound();
    }

    // Format date
    const formattedDate = new Date(newsItem.published_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    const carouselImages = newsItem.carousel_images ?? [];
    const videoEmbedUrl = newsItem.youtube_url ? getYouTubeEmbedUrl(newsItem.youtube_url) : null;
    const blocks = parseNewsContent(newsItem.content, {
        carousel: carouselImages.length > 0,
        video: videoEmbedUrl !== null,
    });

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <PageHero
                imageSrc={newsItem.image_url || '/news_bg_photos/2.jpg'}
                imageAlt={newsItem.title}
                title={newsItem.title}
                height="40vh"
                overlayOpacity={0.5}
            />

            {/* Breadcrumbs */}
            <Breadcrumbs
                items={[
                    { label: 'Home', href: '/' },
                    { label: 'News', href: '/news' },
                    { label: newsItem.title, href: `/news/${newsItem.id}` },
                ]}
            />

            {/* Article Content */}
            <article className="py-12 px-6">
                <div className="max-w-3xl mx-auto">
                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b border-gray-200">
                        <div className="flex items-center gap-2 text-foreground/70">
                            <User className="w-5 h-5" />
                            <span className="font-medium">{newsItem.author}</span>
                        </div>
                        <div className="flex items-center gap-2 text-foreground/70">
                            <Calendar className="w-5 h-5" />
                            <time dateTime={newsItem.published_at}>
                                {formattedDate}
                            </time>
                        </div>
                    </div>

                    {/* Excerpt */}
                    {newsItem.excerpt && (
                        <div className="mb-8 p-6 bg-gray-50 rounded-lg border-l-4 border-brown">
                            <p className="text-lg text-foreground/80 italic">
                                {newsItem.excerpt}
                            </p>
                        </div>
                    )}

                    {/* Article Body */}
                    <div
                        className="prose prose-lg max-w-none
              prose-headings:text-foreground prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
              prose-p:text-foreground/80 prose-p:leading-relaxed prose-p:mb-6
              prose-ul:my-6 prose-li:text-foreground/80 prose-li:mb-2
              prose-strong:text-foreground prose-strong:font-semibold
              prose-img:rounded-xl prose-img:shadow-lg prose-img:my-8 prose-img:w-full"
                    >
                        {blocks.map((block, i) => {
                            if (block.type === 'carousel') {
                                return <NewsImageCarousel key={i} images={carouselImages} alt={newsItem.title} />;
                            }
                            if (block.type === 'video' && videoEmbedUrl) {
                                return (
                                    <div key={i} className="not-prose relative w-full aspect-video my-8 rounded-xl overflow-hidden shadow-lg bg-black">
                                        <iframe
                                            src={videoEmbedUrl}
                                            title={newsItem.title}
                                            className="absolute inset-0 w-full h-full"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            referrerPolicy="strict-origin-when-cross-origin"
                                            allowFullScreen
                                            loading="lazy"
                                        />
                                    </div>
                                );
                            }
                            if (block.type === 'text') {
                                return (
                                    <div key={i} style={{ whiteSpace: 'pre-wrap' }}>
                                        {block.text}
                                    </div>
                                );
                            }
                            return null;
                        })}
                    </div>
                </div>
            </article>
        </div>
    );
}
