# GitHub project map

This folder holds the private map entry for *Lowwater: The Twelve-Minute City*.

- `lowwater.json` — full project entry. It is marked `"visibility": "private"` and `"public": false`.
- `index.json` — a one-project map index. Merge the object into your existing personal map if you already have one.

The entry is already written for the eventual public release. It includes the logline, description, tags, edition facts, cast, city, themes, content notes, rights and a release checklist.

## When the book becomes public

1. Change `visibility` to `"public"`.
2. Change `public` to `true`.
3. Set `links.repository` to the final GitHub URL.
4. Enable GitHub Pages for the `site/` folder.
5. Merge `lowwater.json` into the main map index.

Until then, keep the repository private and do not publish the site.
