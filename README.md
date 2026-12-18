# Draw 52

[Draw 52](https://draw52.com) is a year of weekly launches. Every project starts with a draw from a standard deck. The card gives it a working name and stays with the project after launch.

## Add a project

Edit [projects.json](https://github.com/GageBachik/draw52/edit/main/projects.json) and commit the updated array to main. The live portfolio reads this file on page load. GitHub can cache changes for a few minutes. Each entry is public, including entries marked `building`. Keep unpublished drafts outside the repo.

| Field | Format |
| --- | --- |
| week | A unique integer from 1 through 52 |
| card | Rank followed by suit, uppercase. Use A, 2 through 10, J, Q or K, followed by S, H, C or D. Use each card once. |
| title | The project name. An empty string uses the card's working name. |
| status | `building` or `launched` |
| date | Launch date in YYYY-MM-DD format or an empty string while building |
| summary | Short project description |
| url | Public project link or an empty string |
| cover | A public HTTPS image URL or an empty string for the playing card |
| story | Write-up with paragraphs, ## headings, **bold** text, links and hyphen lists |

Each project has a permanent address based on its card. For example, a project drawn as the Two of Hearts would live at `https://draw52.com/?project=2H`. Visitor draws run in memory and never change the official deck.

## Run locally

This is a static site. Serve the repository root with a local HTTP server such as `python3 -m http.server 8080`. The site reads the public list on main, then falls back to a cached copy or the bundled JSON when offline. For unpublished local previews, set the remote variable in app.js to `projects.json` and keep that change local. Website layout changes require deployment.

## Artwork

The lettering, fan and suit artwork belong to Draw 52. The self-hosted fonts ship with their respective license files in assets.
