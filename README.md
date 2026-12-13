# Asif Shaikh — Frontend Development Portfolio

A responsive, interactive portfolio showcasing four frontend demos, developed with HTML, CSS and vanilla JavaScript as an AI-assisted learning project. All demos run entirely in the browser.

## Live demo

[**Open the live portfolio website**](https://asifkshaikh4-eng.github.io/asif-frontend-development-portfolio/)

Once GitHub Pages finishes deployment, visitors can open the website directly in their browser. No download or installation is needed.

## Projects

| Demo | Description |
| --- | --- |
| RoboFleet Monitor | Virtual robot fleet dashboard with simulated sensors, statistics and controls. |
| QuickQuiz | Multiple-choice web development quiz with scoring and instant feedback. |
| TaskFlow Board | Task organization using a Kanban-style board, filters and local storage. |
| SpendWise Tracker | Sample income and expense tracker with calculations, category charts and CSV export. |

## Technologies

- HTML5, CSS3 and JavaScript (ES6+)
- CSS Grid, Flexbox and media queries
- DOM manipulation and event listeners
- Browser localStorage for tasks and transactions

No frameworks, external APIs, backend, API keys or dependencies are required. Fleet telemetry and financial transactions are sample data, not real service integrations.

## Run locally

Clone or download this repository. Open `index.html` in a modern browser, or use VS Code Live Server. For reliable local storage, run a local server from the repository root:

```bash
python -m http.server 8000
```

Visit `http://localhost:8000`.

## Source structure

```text
asif-frontend-development-portfolio/
├── index.html
├── style.css
├── script.js
├── robot-fleet/
├── quick-quiz/
├── task-flow/
├── spendwise/
└── README.md
```

Each demo has its own `index.html`, `style.css` and `script.js`.

## Deploy with GitHub Pages

1. Create a public GitHub repository named `asif-frontend-development-portfolio`.
2. Upload the contents of this project to the root of the `main` branch.
3. In Settings > Pages, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. After the deployment completes, copy the live URL from Settings > Pages.

Future edits to the main branch will be published automatically by GitHub Pages.

## Editing

Edit the root HTML/CSS/JS for the portfolio homepage, or the matching demo folder to edit an individual project. Preview locally before committing and pushing changes.

## About

Asif Shaikh — frontend development and design portfolio.
