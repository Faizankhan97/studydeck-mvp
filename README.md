# Studydeck

A browser-based coursework planner with deadline sorting, completion tracking, filters and a contextual AI tutor.

## Architecture

React and Vinext render the planner. A Cloudflare Worker handles POST /api/planner and uses prepared SQL queries against D1. Drizzle migrations live in drizzle/. A random browser-local UUID acts as the planner access token. Clearing site storage loses access. Use sample coursework only.

Chat sends up to 60 tasks, six previous messages and the question to OpenRouter using openrouter/free. Open AI tutor settings and enter a personal OpenRouter key. The browser holds it in memory and passes it to the Worker for each request. The app does not save chat or keys to D1. Free models may have availability or quota limits. Leave OPENROUTER_API_KEY unset on public deployments unless you add abuse controls.

## Development

Use Node 22.18+ and npm ci. Run node test.mjs for SQLite CRUD and isolation tests and a mocked provider check. Run npm run dev for local development with the Sites Vinext integration. Apply the SQL migration to the local D1 binding DB before using the planner. Deploy through Sites with DB bound and the project ID in .openai/hosting.json set to your own Site. Hosted migrations run during deployment.

## Demo

Add two assignments, refresh, edit a deadline, complete one and select Completed. Enter an OpenRouter key in tutor settings and ask which assignment is still pending. Delete both tasks when finished.
