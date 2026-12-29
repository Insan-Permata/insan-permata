-- Adds an optional image carousel (max 3 images) and an optional YouTube video
-- to news articles. Purely additive: existing rows and columns are untouched.
-- Existing rows get an empty carousel and no video.
--
-- Placement inside the article body is controlled by the @carousel and @video
-- placeholders written in news.content, so no extra position columns are needed.

ALTER TABLE news ADD COLUMN IF NOT EXISTS carousel_images TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE news ADD COLUMN IF NOT EXISTS youtube_url TEXT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'news_carousel_images_max_3'
  ) THEN
    ALTER TABLE news
      ADD CONSTRAINT news_carousel_images_max_3
      CHECK (cardinality(carousel_images) <= 3);
  END IF;
END $$;
