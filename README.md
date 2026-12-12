# The Gifting Lamp

A colourful, handmade-inspired static product catalogue with a browser-based admin studio.

## Admin publishing

GitHub Pages serves static HTML, CSS and JavaScript and cannot run Git commands. For local one-click publishing, run `npm start` from the repository root and open `http://127.0.0.1:4173/admin.html`. The Studio Save button then writes `data/products.json` and creates a local Git commit. The server binds to localhost only and does not ask for or embed a GitHub token.

The Studio dashboard (`admin.html`) lets you add/edit/delete products and photos in the current browser. When run through the local publishing server, uploaded photos are saved as compressed files under `assets/products/`, while `data/products.json` stores only their paths. The server commits both the catalogue and image files. The included GitHub Actions workflow deploys on every push to `main`.

The browser-local draft is not shared across devices and clearing browser storage can remove it. Export backups regularly. The local service commits only; push the commit separately. For a remote admin, add a server-side authenticated upload service. Do not put a personal access token in frontend JavaScript.

## Deploy to GitHub Pages

1. Create a new GitHub repository, e.g. `the-gifting-lamp`.
2. Upload the contents of this folder to the repository root (including `.github`).
3. In repository **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source.
4. Push to the `main` branch. The workflow deploys the site. Check the Actions tab for the deployment URL.
5. Open the public URL. The admin studio is at `/admin.html`.

For a project repository, GitHub Pages URL normally looks like `https://YOUR-USERNAME.github.io/the-gifting-lamp/`.

## Add products

1. Open `https://YOUR-USERNAME.github.io/the-gifting-lamp/admin.html`.
2. Add product name, category, optional display price and description, and photo.
3. Save. The browser keeps a local draft.
4. Click **Export products.json**.
5. In GitHub, replace `data/products.json` with the downloaded file and commit to `main`.
6. GitHub Actions automatically deploys the updated catalogue.

The storefront is a display catalogue only; it has no checkout or payment collection.

## GitHub Pages terms

GitHub's current Pages documentation says Pages is not intended or allowed as free hosting for an online business, e-commerce site, or a website primarily facilitating commercial transactions. A gifting-brand showcase may still be considered a business website depending on its purpose. Review the current policy and ask GitHub Support if uncertain before using Pages for the live brand: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
