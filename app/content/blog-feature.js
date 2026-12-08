import { filterPublishedBlogPosts } from "./blog-publication.js"

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const ROTATION_EPOCH = Date.UTC(2026, 0, 5) // Monday, 00:00 UTC

/**
 * Select one feature using the canonical catalog order. The clock belongs to
 * the request loader; the browser renders its serialized result.
 * @param {import("./blog").BlogPost[]} posts
 * @param {import("./blog-series").BlogSeriesGroup[]} seriesGroups
 * @param {Date} now
 */
export function selectBlogFeature(posts, seriesGroups, now) {
  const published = filterPublishedBlogPosts(posts)
  const publishedSlugs = new Set(published.map((post) => post.slug))
  const articles = published.map((post) => ({
    kind: "article",
    title: post.title,
    description: post.description,
    href: `/blog/${post.slug}`,
  }))
  const series = seriesGroups
    .filter((group) =>
      group.posts.some((post) => publishedSlugs.has(post.slug)),
    )
    .map((group) => ({
      kind: "series",
      title: group.title,
      description: group.description,
      href: `/blog/series/${group.slug}`,
    }))

  const week = Math.max(
    0,
    Math.floor((now.getTime() - ROTATION_EPOCH) / WEEK_MS),
  )
  if (articles.length === 0 && series.length === 0) return null
  if (series.length === 0) return articles[week % articles.length]
  const pool = week % 2 === 0 ? articles : series
  return pool[Math.floor(week / 2) % pool.length]
}
