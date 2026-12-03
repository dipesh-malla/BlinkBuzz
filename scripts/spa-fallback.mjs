// GitHub Pages has no server-side routing: serving index.html as 404.html lets
// deep links such as /admin load the app instead of GitHub's 404 page.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
console.log('spa-fallback: wrote dist/404.html');
