import assert from "node:assert/strict"
import test from "node:test"

import { selectBlogFeature } from "../../app/content/blog-feature.js"
import { filterPublishedBlogPosts } from "../../app/content/blog-publication.js"
import { blogPosts } from "../../app/content/blog.generated.ts"

const posts = [
  { slug: "a", status: "published", title: "A", description: "First" },
  { slug: "b", status: "published", title: "B", description: "Second" },
  { slug: "draft", status: "draft", title: "Draft", description: "Private" },
]

const groups = [
  { slug: "one", title: "One", description: "Series one", posts: [posts[0]] },
  { slug: "empty", title: "Empty", description: "Empty", posts: [] },
  {
    slug: "draft-only",
    title: "Draft only",
    description: "Private",
    posts: [posts[2]],
  },
  { slug: "two", title: "Two", description: "Series two", posts: [posts[1]] },
]

const select = (date) => selectBlogFeature(posts, groups, new Date(date))

test("alternates published articles and nonempty series at UTC week boundaries", () => {
  assert.deepEqual(select("2026-01-05T00:00:00Z"), {
    kind: "article",
    title: "A",
    description: "First",
    href: "/blog/a",
  })
  assert.equal(select("2026-01-11T23:59:59.999Z").href, "/blog/a")
  assert.deepEqual(select("2026-01-12T00:00:00Z"), {
    kind: "series",
    title: "One",
    description: "Series one",
    href: "/blog/series/one",
  })
  assert.equal(select("2026-01-19T00:00:00Z").href, "/blog/b")
  assert.equal(select("2026-01-26T00:00:00Z").href, "/blog/series/two")
  assert.equal(select("2026-02-02T00:00:00Z").href, "/blog/a")
  assert.equal(select("2026-02-09T00:00:00Z").href, "/blog/series/one")
  assert.equal(select("2026-01-04T23:59:59Z").href, "/blog/a")
})

test("falls back to article-only rotation when no eligible series exist", () => {
  assert.equal(
    selectBlogFeature(posts, groups.slice(1, 3), new Date("2026-01-12")).href,
    "/blog/b",
  )
})

test("returns no feature without published articles, even for draft-only series", () => {
  assert.equal(
    selectBlogFeature([posts[2]], groups, new Date("2026-01-05")),
    null,
  )
  assert.equal(selectBlogFeature([], [], new Date("2026-01-05")), null)
})

test("catalog titles recur as featured articles in later cycles", () => {
  const catalog = filterPublishedBlogPosts(blogPosts)
  const slug = "governance-native-engineering"
  const series = [
    {
      slug,
      title: "The Assurance Stack",
      description: "Governance notes",
      posts: catalog.filter((post) => post.series?.slug === slug),
    },
  ]

  for (const article of [
    "intent-is-security-state",
    "governance-native-engineering-control-plane",
  ]) {
    const index = catalog.findIndex((post) => post.slug === article)
    assert.notEqual(index, -1)
    // Two complete article cycles: January 4 and 18, 2027 with this catalog.
    // Derive the dates so future catalog growth does not invalidate the test.
    const offsetDays = 14 * (2 * catalog.length + index)
    const date = new Date(Date.UTC(2026, 0, 5 + offsetDays))
    assert.equal(
      selectBlogFeature(catalog, series, date)?.href,
      `/blog/${article}`,
    )
  }
})
