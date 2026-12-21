# jycsec.com

A small, static Jekyll site served by GitHub Pages. It uses no client framework, analytics, external fonts, or third-party assets.

## Publish a post

1. Copy `_drafts/template.md`.
2. Save the copy as `_posts/YYYY-MM-DD-short-title.md`.
3. Update the front matter and write the post in Markdown.
4. Commit to `main`. GitHub Pages rebuilds the site automatically.

Posts appear on the home page, in `/writing/`, and in `/feed.xml`.

## Add an offering

Create a Markdown page with `layout: offering`. Use an existing page under `services/` as the front-matter and content pattern, then link it from the relevant category page and the services index.

## Theme behavior

The site follows the browser or operating-system preference by default. The header toggle cycles through system, light, and dark and stores an explicit choice locally in the browser.
