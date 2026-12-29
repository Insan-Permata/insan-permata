export const NEWS_CAROUSEL_MAX_IMAGES = 3;

export const CAROUSEL_PLACEHOLDER = '@carousel';
export const VIDEO_PLACEHOLDER = '@video';

export type NewsContentBlock =
    | { type: 'text'; text: string }
    | { type: 'carousel' }
    | { type: 'video' };

// Not preceded by a word character, so e.g. "me@carousel.com" is not treated as a placeholder.
const PLACEHOLDER_REGEX = /(?<!\w)@(carousel|video)\b(?![.\w-]*\.\w)/gi;

/**
 * Splits article content into text and media blocks based on the
 * @carousel / @video placeholders. Placeholders whose media is not available
 * are dropped. Media that exists but has no placeholder is appended at the end
 * so nothing an admin uploaded silently disappears.
 */
export function parseNewsContent(
    content: string,
    available: { carousel: boolean; video: boolean },
): NewsContentBlock[] {
    const blocks: NewsContentBlock[] = [];
    const used = { carousel: false, video: false };

    const pushText = (text: string) => {
        // Trim blank lines around placeholders, keep inner formatting intact.
        const trimmed = text.replace(/^(?:[ \t]*\r?\n)+/, '').replace(/(?:\r?\n[ \t]*)+$/, '');
        if (trimmed.trim()) blocks.push({ type: 'text', text: trimmed });
    };

    let lastIndex = 0;
    for (const match of content.matchAll(PLACEHOLDER_REGEX)) {
        const kind = match[1].toLowerCase() as 'carousel' | 'video';
        pushText(content.slice(lastIndex, match.index));
        lastIndex = match.index! + match[0].length;
        if (available[kind]) {
            blocks.push({ type: kind });
            used[kind] = true;
        }
    }
    pushText(content.slice(lastIndex));

    if (available.carousel && !used.carousel) blocks.push({ type: 'carousel' });
    if (available.video && !used.video) blocks.push({ type: 'video' });

    return blocks;
}
