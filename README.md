# HUMAN LIMIT — Interactive Physiology Survival Game

**Nature sets the challenge. Your physiology determines whether you survive.**

HUMAN LIMIT is an interactive survival expedition game built with React, TypeScript, Tailwind CSS, and Vite. Guide your explorer across five extreme environments—**Summit Everest**, **Desert Survival**, **The Deep**, **The Ultramarathon**, and **Arctic Survival**—controlling your character with keyboard or on-screen directional controls, scavenging supplies on the trail, and making physiological survival decisions with real coupled vital-sign consequences.

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Optional ATLAS AI Guide (Full-Stack Mode)

The game works completely offline using its deterministic physiology engine and built-in Field Manual. To enable the live **ATLAS** AI assistant locally or on a Node host:

1. Copy `.env.example` to `.env`
2. Set `GEMINI_API_KEY` in `.env`
3. Start the server:
   - Development: `npm run dev`
   - Production: `npm run build && npm start`

## Publishing to GitHub Pages

Two GitHub Actions workflows are included in `.github/workflows/`:

- **`ci.yml`**: Runs TypeScript checks (`npm run lint`), builds the bundle (`npm run build`), and verifies that all images are copied into `dist/`.
- **`deploy-pages.yml`**: Automatically builds with the correct repository `VITE_BASE_PATH` and deploys `dist/` to GitHub Pages on pushes to `main` or `master` (or manually via **Run workflow**).

To enable GitHub Pages in your repository:

1. Open your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or `master`) to publish the site.

> Educational disclaimer: HUMAN LIMIT is an educational simulation designed to demonstrate human physiological principles, not medical or real-world wilderness survival advice.
