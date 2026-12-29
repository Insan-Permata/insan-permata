'use client'

import { useEffect, useRef, useState } from 'react';
import { Images, Youtube } from 'lucide-react';
import ImageUpload from './ImageUpload';
import { getYouTubeEmbedUrl } from '@/lib/utils/youtube';
import {
    CAROUSEL_PLACEHOLDER,
    NEWS_CAROUSEL_MAX_IMAGES,
    VIDEO_PLACEHOLDER,
} from '@/lib/utils/news-content';

type Props = {
    /** id of the content <textarea> that placeholders get inserted into */
    contentId: string;
    currentCarouselImages?: string[];
    currentYoutubeUrl?: string | null;
    onUploadStatusChange?: (isUploading: boolean) => void;
};

/** Inserts text at the cursor of an uncontrolled textarea. */
function insertIntoTextarea(id: string, token: string) {
    const el = document.getElementById(id) as HTMLTextAreaElement | null;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    const before = el.value.slice(0, start);
    const after = el.value.slice(end);
    // Put the placeholder on its own line for readability.
    const prefix = before && !before.endsWith('\n') ? '\n' : '';
    const suffix = after.startsWith('\n') ? '' : '\n';
    el.setRangeText(prefix + token + suffix, start, end, 'end');
    el.focus();
}

export default function NewsMediaFields({
    contentId,
    currentCarouselImages = [],
    currentYoutubeUrl,
    onUploadStatusChange,
}: Props) {
    const [youtubeUrl, setYoutubeUrl] = useState(currentYoutubeUrl || '');
    const [uploading, setUploading] = useState<boolean[]>(
        Array(NEWS_CAROUSEL_MAX_IMAGES).fill(false),
    );

    const anyUploading = uploading.some(Boolean);
    useEffect(() => {
        onUploadStatusChange?.(anyUploading);
    }, [anyUploading, onUploadStatusChange]);

    const youtubeInvalid = youtubeUrl.trim() !== '' && !getYouTubeEmbedUrl(youtubeUrl);
    const youtubeRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        // Blocks form submission natively while the link is invalid.
        youtubeRef.current?.setCustomValidity(youtubeInvalid ? 'Please enter a valid YouTube video link.' : '');
    }, [youtubeInvalid]);

    return (
        <div className="space-y-6 rounded-lg border border-gray-200 p-4 bg-gray-50/50">
            <div>
                <h3 className="text-sm font-semibold text-foreground">Article Media (optional)</h3>
                <p className="text-xs text-foreground/60 mt-1">
                    Type <code className="px-1 bg-gray-100 rounded">{CAROUSEL_PLACEHOLDER}</code> or{' '}
                    <code className="px-1 bg-gray-100 rounded">{VIDEO_PLACEHOLDER}</code> in the content
                    where the carousel or video should appear, or use the insert buttons below. If you leave
                    the placeholder out, the media is shown at the end of the article.
                </p>
            </div>

            {/* Carousel */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <span className="block text-sm font-medium text-foreground">
                        Carousel Images (up to {NEWS_CAROUSEL_MAX_IMAGES})
                    </span>
                    <button
                        type="button"
                        onClick={() => insertIntoTextarea(contentId, CAROUSEL_PLACEHOLDER)}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-white transition-colors"
                    >
                        <Images className="w-3.5 h-3.5" />
                        Insert {CAROUSEL_PLACEHOLDER} at cursor
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {Array.from({ length: NEWS_CAROUSEL_MAX_IMAGES }).map((_, i) => (
                        <ImageUpload
                            key={i}
                            label={`Image ${i + 1}`}
                            name="carousel_images"
                            folder="news"
                            currentImage={currentCarouselImages[i]}
                            onUploadStatusChange={(isUp) =>
                                setUploading((prev) => prev.map((v, j) => (j === i ? isUp : v)))
                            }
                        />
                    ))}
                </div>
            </div>

            {/* YouTube */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label htmlFor="youtube_url" className="block text-sm font-medium text-foreground">
                        YouTube Video URL
                    </label>
                    <button
                        type="button"
                        onClick={() => insertIntoTextarea(contentId, VIDEO_PLACEHOLDER)}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-white transition-colors"
                    >
                        <Youtube className="w-3.5 h-3.5" />
                        Insert {VIDEO_PLACEHOLDER} at cursor
                    </button>
                </div>
                <input
                    ref={youtubeRef}
                    type="url"
                    id="youtube_url"
                    name="youtube_url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brown focus:border-transparent ${youtubeInvalid ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="https://www.youtube.com/watch?v=..."
                />
                {youtubeInvalid && (
                    <p className="text-xs text-red-600 mt-1">
                        This doesn&apos;t look like a YouTube video link.
                    </p>
                )}
            </div>
        </div>
    );
}
