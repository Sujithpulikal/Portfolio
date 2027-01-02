# Sujith CP portfolio

A static portfolio for Sujith CP, an AI/ML engineer. The site uses HTML, CSS, and vanilla JavaScript.

- Edit portfolio content in `index.html`. Mark a project with `data-featured` to show it in the default Projects view.
- Update the layout and color themes in `assets/css/style.css`.
- Update theme, navigation, project filters, and case study dialogs in `assets/js/main.js`.
- The hero uses `assets/images/kochi.webp` in light mode and `assets/images/night.webp` in dark mode. The header logo and favicon share `assets/images/favicon.svg`.
- Project illustrations use `cover.webp`, `archive.webp`, and `internask-print.webp` in `assets/images/`. Each card's `art-*` class selects its illustration in the stylesheet.
- Inter is served locally from `assets/fonts/` under the [SIL Open Font License](assets/fonts/Inter-LICENSE.txt).

## Local preview

Run from the project directory.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/.

## GitHub Pages

1. Open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
2. Push the website files and `.github/workflows/pages.yml` to `main`.
3. Open **Actions → Deploy portfolio to GitHub Pages**. If the first run happened before you changed the source, choose **Run workflow** and run it from `main`.
4. Open the deployment link shown in the successful run.

A repository named `USERNAME.github.io` is served at `https://USERNAME.github.io/`. A project repository is served at `https://USERNAME.github.io/REPOSITORY/`.
