# Roman Date Converter (Next.js)

A production-ready starter for converting Roman and Latin calendar expressions into reconstructed Julian dates and proleptic Gregorian equivalents.

## Stack

- Next.js App Router
- React
- TypeScript
- Plain CSS (no database, no backend persistence required)

## Requirements

- Node.js 20.9 or newer
- npm 10+ recommended

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build for production

```bash
npm run build
npm run start
```

## Deploy to GitHub

Create a new empty GitHub repository, then run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

## Deploy to Vercel

### Option 1: Vercel dashboard

1. Push the project to GitHub.
2. In Vercel, click **Add New → Project**.
3. Import the GitHub repository.
4. Vercel should detect Next.js automatically.
5. Deploy.

### Option 2: Vercel CLI

```bash
npm i -g vercel
vercel
vercel --prod
```

## Post-deploy checklist

- Replace `metadataBase` in `app/layout.tsx` with your real domain.
- Add a custom domain in Vercel.
- Add analytics if desired.
- Add more parser variants and tests before public scholarly use.

## Current limitations

- Standard Roman/Latin forms are supported, not every medieval local variant.
- The parser expects the user to provide the year explicitly.
- Historical interpretation issues in ambiguous manuscripts still require human expertise.
