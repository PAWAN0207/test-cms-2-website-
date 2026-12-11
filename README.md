# HabitFlow — Rust habit tracker

A responsive two-page habit tracker served by Rust + Axum. The Today page supports adding, completing, and deleting habits; the Insights page shows a seven-day completion chart and streaks. User data is stored in that browser's local storage, so it stays on the device and doesn't require a database.

## Run locally

```powershell
cargo run
```

Open http://localhost:3000. The Insights page is at http://localhost:3000/insights. Press Ctrl+C in the terminal to stop the server.

## Push to GitHub

Create a blank GitHub repository, then run these from this folder:

```powershell
git init -b main
git add .
git commit -m "Build HabitFlow Rust website"
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```

## Deploy on Render

Create a new Web Service from the GitHub repository. Set Language to **Docker**, Dockerfile Path to `./Dockerfile`, and choose a plan. Leave custom build/start commands blank so Render uses the included Dockerfile. It listens on Render's `PORT` environment variable.

Free Render services may sleep after 15 minutes idle; the first request after that can take about a minute to wake up.
