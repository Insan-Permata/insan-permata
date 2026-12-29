"use client";

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface NewsImageCarouselProps {
    images: string[];
    alt: string;
    interval?: number;
}

export default function NewsImageCarousel({ images, alt, interval = 5000 }: NewsImageCarouselProps) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = images.length;

    const go = useCallback((next: number) => setIndex((next + count) % count), [count]);

    useEffect(() => {
        if (count <= 1 || paused) return;
        const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
        return () => clearInterval(timer);
    }, [count, interval, paused, index]); // index resets the timer after manual navigation

    if (count === 0) return null;

    return (
        <div
            className="not-prose relative w-full aspect-video my-8 rounded-xl overflow-hidden shadow-lg bg-gray-100"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carousel"
        >
            {images.map((src, i) => (
                <div
                    key={src + i}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden={i !== index}
                >
                    <Image
                        src={src}
                        alt={`${alt} — photo ${i + 1} of ${count}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 768px"
                        quality={75}
                    />
                </div>
            ))}

            {count > 1 && (
                <>
                    <button
                        type="button"
                        onClick={() => go(index - 1)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                        aria-label="Previous photo"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => go(index + 1)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                        aria-label="Next photo"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                        {images.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => go(i)}
                                className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/60 hover:bg-white/80'}`}
                                aria-label={`Show photo ${i + 1}`}
                                aria-current={i === index}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
