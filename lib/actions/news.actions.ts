'use server'

import { createNews, updateNews, deleteNews } from '@/lib/repositories/news.repository';
import { NEWS_CAROUSEL_MAX_IMAGES } from '@/lib/utils/news-content';
import { getYouTubeEmbedUrl } from '@/lib/utils/youtube';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function parseMediaFields(formData: FormData) {
    const carousel_images = formData
        .getAll('carousel_images')
        .map((v) => String(v).trim())
        .filter((v) => v.startsWith('https://'))
        .slice(0, NEWS_CAROUSEL_MAX_IMAGES);

    const rawYoutube = String(formData.get('youtube_url') ?? '').trim();
    if (rawYoutube && !getYouTubeEmbedUrl(rawYoutube)) {
        throw new Error('Invalid YouTube URL');
    }

    return { carousel_images, youtube_url: rawYoutube || null };
}

export async function createNewsAction(formData: FormData) {
    const title = formData.get('title') as string;
    const excerpt = formData.get('excerpt') as string;
    const content = formData.get('content') as string;
    const author = formData.get('author') as string;
    const image_url = formData.get('image_url') as string;

    await createNews({
        title,
        excerpt,
        content,
        author,
        image_url: image_url || null,
        ...parseMediaFields(formData),
        published_at: new Date().toISOString(),
    });

    revalidatePath('/admin/news');
    redirect('/admin/news');
}

export async function updateNewsAction(id: string, formData: FormData) {
    const title = formData.get('title') as string;
    const excerpt = formData.get('excerpt') as string;
    const content = formData.get('content') as string;
    const author = formData.get('author') as string;
    const image_url = formData.get('image_url') as string;

    await updateNews(id, {
        title,
        excerpt,
        content,
        author,
        ...(image_url ? { image_url } : {}),
        ...parseMediaFields(formData),
    });

    revalidatePath('/admin/news');
    revalidatePath(`/admin/news/${id}/edit`);
    revalidatePath(`/news/${id}`);
    redirect('/admin/news');
}

export async function deleteNewsAction(id: string) {
    await deleteNews(id);
    revalidatePath('/admin/news');
}
