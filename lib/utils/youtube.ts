/**
 * Converts a YouTube watch/share/embed/shorts URL into an embeddable URL.
 * Returns null when the URL is not a recognised YouTube video link.
 */
export function getYouTubeEmbedUrl(url: string): string | null {
    try {
        const u = new URL(url.trim());
        const host = u.hostname.replace(/^(www\.|m\.)/, '');
        let videoId: string | null = null;

        if (host === 'youtu.be') {
            videoId = u.pathname.slice(1).split('/')[0];
        } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
            if (u.pathname === '/watch') {
                videoId = u.searchParams.get('v');
            } else {
                const match = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
                if (match) videoId = match[2];
            }
        }

        if (!videoId || !/^[A-Za-z0-9_-]{6,}$/.test(videoId)) return null;
        return `https://www.youtube.com/embed/${videoId}`;
    } catch {
        return null;
    }
}
