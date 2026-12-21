# jycsec.com

GitHub Pages renders the Markdown and Liquid templates in this folder with
Jekyll. **Edit the source, not the generated HTML.** The large offline
`index.html` includes the compiled board, CSS and JavaScript. Changes made
there disappear the next time you build.

## Preview and check

Use Ruby 3.3 with Bundler and native build tools (RubyInstaller with Devkit
on Windows, or Ruby in WSL). From the project root:

```sh
bundle install
bundle exec rake preview
```

Double-click `_preview/index.html` to browse offline. Keep the folder together
for navigation. The homepage also works by itself. Run the preview command
again after edits. For live reload instead, use `bundle exec jekyll serve`
and open `http://localhost:4000`. Restart the server after config changes.

`bundle exec rake check` builds the normal site in `_site/`. Both Rake tasks
run [the same checks](_tools/site_check.rb) before writing: duplicate output
paths, internal links and fragments, service listings and contact routes,
post order, Atom entries, chess data, and inline JavaScript that the
Content-Security-Policy would block. Fix the named source and rerun the
command if a check fails. This checks the build, not external links or email
delivery. Stop `jekyll serve` before rebuilding `_site/`.

Both output directories are disposable, and Git ignores them. Don't keep
anything else in them. Neither command publishes. To publish, check
`git status`, commit the source, and push it to `main` directly or through a
pull request. Keep [CNAME](CNAME), and check the Pages deployment.
The Pages build does **not** run the local Rake checks.

## Common edits

| To change | Edit |
| --- | --- |
| Introduction before the first post | `description` and the intro paragraph in [index.html](index.html) |
| Site name, tagline, post URL pattern, home and feed limits | [_config.yml](_config.yml) |
| Header, footer, canonical links, site mark and Content-Security-Policy | [_layouts/default.html](_layouts/default.html) |
| Shared appearance and theme control | [site.css](assets/site.css) and [theme.js](assets/theme.js) |
| Chess position, queen timing, moves and outcomes | [desperado.yml](_data/desperado.yml) |
| General inquiries | [outreach/index.html](outreach/index.html) |

The theme follows the browser unless a visitor chooses a preference. The
button cycles from System to the opposite appearance, the preferred appearance,
then System. Returning to System clears the saved choice.

The Content-Security-Policy allows scripts, stylesheets and images from this
site, plus inline styles and `data:` images. Put JavaScript in `assets/` and
load it with `<script defer src>`. The policy blocks inline scripts, `onclick`
attributes and `javascript:` links, and the checks reject them. Images,
scripts, fonts and embeds from other sites won't load unless you change the
policy. The offline preview omits the policy, so test changes to it with
`bundle exec jekyll serve`.

## Publish a post

1. Copy [_drafts/template.md](_drafts/template.md) to
   `_posts/YYYY-MM-DD-short-title.md`. Create `_posts/` for the first post.
2. Choose a unique slug. For example, `2026-12-21-clock-pressure.md` becomes
   `/writing/clock-pressure/`. A different date does not change the URL.
3. Set `title`, optionally `description` and `topics`, then write Markdown.
   Quote YAML values containing `: ` or `#`. The [summary](_includes/summary.html)
   uses the opening paragraph when `description` is omitted.
4. Check the homepage, [archive](writing/index.html), and [feed](feed.xml).
   The first post replaces the intro; there is no second list to edit.
   Git ignores `_drafts/` except the template, so drafts stay on this computer.
   Everything you commit is public, even posts marked `published: false`.

## Add or change a service

Copy an [offering](services/games/chess.md) into the appropriate category
folder under [services/](services/). Keep `layout: offering`. The filename
sets the public slug. The **index.html in the same folder** supplies its
category, even if a custom permalink changes the URL.

- The category uses `layout: category`. Set `title`, `description`, `section`
  (accent in [services.css](assets/services.css)), `order`, `reply` and
  optionally a shared `contact`. Each game supplies its own address.
- For the offer, set `title` (also the email subject), `headline`, `description`,
  `kicker`, `order`, and the body. Its `contact` overrides the category's.
- Set `action`, the `focus` list, and a brief `example` for the form.
  The [directory and comparison lists](_includes/offerings.html) update automatically.

Check `#request` and the email draft after changing a service. The shared
[form](_includes/request.html) and [script](assets/request.js) prepare a draft
locally. Visitors send it from their own mail app or copy it into webmail.
There is no backend, booking confirmation, or storage of inquiries.
Direct email works without JavaScript.

## Chess study

In [desperado.yml](_data/desperado.yml), `queen.duration_ms` sets the animation
duration. Reduced motion skips the animation. The rows show the position
**after** the horizontal queen move, from rank 8 to rank 1. Uppercase is White.
Each destination belongs to one knight. The [board](_includes/chess-study.html)
and its [controls](assets/study.js) use the same data as the static solution.
Only the homepage loads the study and [its styles](_includes/study.css).

This is a one-move study, not a chess engine. After changing the position,
verify the chess rules separately. In the current position, both knights
start selected, `Nxh4` is stalemate, `Nc7#` is mate, and the nine other
moves leave Black a reply. Replay should restore all eleven choices.

## Updating the build

Keep [Gemfile](Gemfile) and [Gemfile.lock](Gemfile.lock) together. Compare
renderer versions with [GitHub Pages](https://pages.github.com/versions.json)
before updating. After dependency or template changes, run both Rake tasks,
check the homepage in both themes, and try a keyboard move and an inquiry
draft. Rake and the HTML parser are local tooling, not site plugins.
