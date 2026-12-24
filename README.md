# Noopur Chowdhary — ML portfolio

A standalone Next.js portfolio. The homepage is a compact identity masthead with a sequence-to-biological-complexity animation and a reusable six-project card grid. The former live XOR training experiment remains available in Research Lab. ReadNext's original Python project, reports, data and model artifacts stay independent.

## Run on macOS

Extract the ZIP in `~/Desktop/`, preserving the top-level `Next_ML_Portfolio_ReadNext_Complete` directory. Keep your previous directory as a backup. Stop any existing development server with Ctrl+C. Copy your own photo, resume PDF and any configured links or personal content from your old folder if applicable.

```bash
cd ~/Desktop/Next_ML_Portfolio_ReadNext_Complete
node -v
npm ci
npm run dev -- --port 3001
```

Visit http://localhost:3001 (a separate port avoids accidentally opening an old portfolio server). Open http://localhost:3001/projects/readnext directly to check the ReadNext case study. The entire project card uses a native anchor link, including its cover image and title. Node.js 20.9 or later. Python and Conda are not required. To run the production build: `npm test`, `npm run build`, `npm start`.

## Pages

- `/` — identity, conceptual DNA-to-structure visualization and featured projects
- `/projects` — all published projects
- `/projects/readnext` — compact cream-and-forest-green case study with a generated library cover and the verified model results
- Five additional project routes — brief summaries for ProductPulse, Distributed ML, Adaptive Asset Allocation, ResolveIQ and EdgeVision. These are case-study drafts until their verified results are supplied.
- `/research-lab` — working activation explorer and live training experiment
- `/about` — professional/academic profile
- `/resume` — PDF preview and download when the real PDF is supplied; otherwise a representative profile summary

## Homepage biological-complexity animation

The sequence tokens, layered network, moving signal trails, rotating 3D-projected molecular ribbon, gene-regulation graph and realistic butterfly wing patterns, flower pigmentation and leaf shape are illustrative. This scene does not run a genomics model; it does not infer a protein, regulation mechanism or organism trait from the displayed DNA. The original geometry is procedurally rendered on a Canvas, with pointer parallax, pause/resume, off-screen suspension and reduced-motion support.

`components/BioIntelligence.jsx` handles animation; `lib/bio-scene.mjs` contains geometry and rendering. The locally bundled, AI-generated specimen illustration lives at `public/images/phenotype-specimens.png`. No 3D engine, remote asset requests or live backend are required. The canvas is transparent and integrated into the page background.

## Live neural-network animation in Research Lab

- A small multilayer perceptron (2 inputs → 8 ReLU units → 6 ReLU units → sigmoid output) trains on 96 deterministic, balanced synthetic XOR-like examples, using binary cross-entropy and full-batch gradient descent (learning rate 0.32).
- The animation performs real forward passes and analytic backpropagation in JavaScript. Cyan and lavender edges encode the actual sign and magnitude of the learned weights. Glass neuron colors alternate decoratively; neuron brightness represents actual activations from a displayed sample; amber backward pulses show the sample gradient. Updates use the average gradient over all 96 examples.
- Training loss, training accuracy, update count and one tracked weight are calculated from the running model, not invented or pre-recorded. These metrics belong to the synthetic demonstration, not ReadNext.
- The scene uses perspective projection of 3D coordinates onto a Canvas, with layered glass illumination, signal trails, gentle orbit and pointer parallax. Training is bounded to 240 updates and stops when off-screen, paused or the browser is hidden. Reduced-motion users start paused. Reset restarts from the same seed.
- The engine is in `lib/neural-training.mjs`; rendering is separate in `lib/neural-visual.mjs` and `components/LiveNeuralNetwork.jsx`. Unit tests check gradients against finite differences and verify optimization reduces loss. No TensorFlow.js or Python backend required.

## Add real personal assets

- Copy your photograph as `public/images/profile.jpg` (also supports .webp, .jpeg, and .png). The page will automatically use it. 
- Copy your actual résumé PDF to `public/resume.pdf`. The Resume page will automatically display and link it.
- Edit `content/profile.json` to update the profile and optional verified GitHub/LinkedIn URLs.
- Restart dev server or rebuild after adding files. For a public site, ensure you want the photo and the entire PDF publicly accessible, and remove private contact information if needed.

## ReadNext design

The ReadNext case study has a compact introduction, a locally bundled AI-generated library cover (`public/images/readnext-library.png`), a four-metric summary strip, and a concise continuous case study with a compact holdout comparison table. Its paper and forest-green palette is scoped to that route. The header distinguishes the real recommendation methods (optimized LambdaMART, item–item cosine collaborative filtering and adaptive RRF) from the software stack. Streamlit is part of the tech stack because the separate dashboard has been implemented; the public URL remains unset until deployment. The GitHub icon and link appear when `repo_url` is set to the real HTTPS repository URL in `content/projects/readnext.json`.

### Streamlit integration and live demo

ReadNext has one consolidated Case study tab and two interactive tabs:

- **Interactive dashboard**, after Case study: embeds the published Streamlit dashboard of verified experiment results. Build that Python app in your ReadNext project (for example `dashboard/app.py`) and have it consume approved, aggregated evaluation outputs from the reusable Python evaluation pipeline or saved notebook reports. It should not rerun training or use raw interaction records on every page load.
- **Live demo**, after Interactive dashboard: embeds a hosted Streamlit recommendation interface (for example `demo/app.py`) or links to a separately hosted HTTPS demo. The interface should call the deployed FastAPI catalogue/search and recommend endpoints, using frozen artifacts and no public historical reader IDs. The Python demo and API are not implemented or deployed by this portfolio.

In `content/projects/readnext.json`, set `dashboard_url` to the deployed HTTPS Streamlit Community Cloud app URL and `live_demo_url` to the deployed demo URL; configure `repo_url` with the actual GitHub repository. No example URL is included as if it were operational. The tabs display a transparent deployment status until those URLs are supplied. Only configured Streamlit Cloud URLs are embedded, and the iframe loads when its tab is opened. Other HTTPS demo URLs open in a new tab. The original, recorded results remain independently available.

## Add or update projects

Use one JSON file per project in `content/projects/`. The six initial cards map to six unique case-study routes. Copy a short draft JSON (e.g., `edgevision.json`) for a new project, or the full ReadNext JSON for a completed case study. Change the slug, title, category, text, metrics, charts and URLs. Use unique lowercase slugs. Set `featured: true` to show a project on the homepage; all projects appear under /projects unless `published: false`. Both pages use the same case-study route. No need to duplicate any project data.

`repo_url`, `dashboard_url`, and `live_demo_url` default to null; links are rendered only when their valid HTTPS URLs are configured. ReadNext additionally displays its two integration tabs with deployment notices before the URLs are configured. Once a public Streamlit Community Cloud dashboard is available, set `dashboard_url` to its .streamlit.app URL. This is an integration hook, not a deployed app.

The five draft project cards do not include invented metrics, repository links or claims of a completed model. Replace their draft summaries with your verified information. Card graphics are conceptual artwork rather than generated evaluation plots. Only publish actual project results and data you have permission to redistribute. The portfolio ships display metrics from the completed notebook reports, not Goodreads files or historical reader IDs.

Fonts are bundled from Fontsource (Inter and Great Vibes); npm ci installs them locally. No CDN fonts required.
