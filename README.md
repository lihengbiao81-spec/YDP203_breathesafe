# BreatheSafe

USM YDP203 campaign site. [Open the website](https://lihengbiao81-spec.github.io/YDP203_breathesafe/).

## Editing the site

| Area | Source |
| --- | --- |
| Homepage markup and styling | index.html and css/ |
| Location selection, official stations and map | js/forecast.js and js/map.js |
| Quiz and poll | js/questions.js, js/quiz.js and js/poll.js |
| Event tracking | js/analytics.js |
| Reports, login and poster exports | js/admin/ |
| Feedback, sharing and comments | js/community/ |
| Articles and Instagram | js/blog/ |
| Dorm room | js/room-launcher.js and room/ |
| Campus Dash | game/ |
| Logos and fallback photo | assets/ |

The HTML files are templates. The build combines related scripts in the order listed in build.mjs. Scripts within each bundle share scope. The admin and community code runs inside a separate closure. Keep the admin print styles inline through the printCSS placeholder.

## Local preview

Run these commands from the repository root with Node.js 20 or newer, npm and Python 3.

```sh
node build.mjs
npm install --prefix .preview --ignore-scripts three@0.160.0
cp .preview/node_modules/three/build/three.min.js public/game/three.js
cp .preview/node_modules/three/LICENSE public/game/three-license.txt
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000/?preview and rerun the build after editing sources. The preview flag suppresses ordinary analytics. Explicit votes, game records, comments and admin actions can still reach production. Mock network requests when testing submissions.

## Publishing

The GitHub Pages workflow builds public/ from main, adds Three.js and the station snapshot, then publishes the generated files. A local build can use the direct DOE fallback. The room loads on demand from the same origin. Keep all three pages together when deploying. CSS and JS filenames change when their contents change.
