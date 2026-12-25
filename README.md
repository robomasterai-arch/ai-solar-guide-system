# Solar Guide AI

AI-powered solar monitoring, simulation and multi-agent guidance platform.

Enter your home appliances and Solar Guide AI estimates your electricity load, recommends solar panel, battery and inverter sizes, simulates the energy flow, and explains the results in plain language.

## Features

- **Solar Calculator**: connected load, peak load, and daily and monthly energy use from a list of appliances
- **Add with AI**: describe your appliances in English or Roman Urdu and Gemini fills in the list
- **System sizing**: solar panel, battery and inverter recommendations for your backup hours and local sun hours
- **24-hour simulation**: hourly solar, grid and battery chart, with or without grid electricity
- **Savings**: monthly and yearly savings and payback time from your own electricity price and system cost
- **Reports**: a report you can print or save as PDF
- **System Design**: 3D workspace that simulates your calculated system
- **Components**: library of solar components with specifications and selection guides
- **AI Assistant**: solar questions answered by Google Gemini, in English or Roman Urdu

## Agents

The orchestrator runs six agents in order:

| Agent | Job |
|---|---|
| Load | Calculates the electricity load from the appliances |
| Solar | Sizes the solar panels |
| Battery | Sizes the battery for the chosen backup hours |
| Inverter | Sizes the inverter from the peak load |
| Energy Flow | Simulates 15 minutes of solar, battery and grid flow |
| Explanation | Explains the results using Gemini |

The first five use local calculations and work without an API key.

## Tech stack

- **Backend:** Python, FastAPI, Google Gemini (`google-genai`)
- **Frontend:** React, Vite, Three.js (React Three Fiber)

## Put it online

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/robomasterai-arch/ai-solar-guide-system)

The app runs without AI features until you add `GEMINI_API_KEY` in the host's environment settings. Anyone who opens the site then uses your key's quota.

## Getting started

On Windows, install Python and Node.js, download this repository, extract it, and double-click `START.bat`. For a manual setup, follow the steps below.

You need [Python](https://www.python.org/), [Node.js](https://nodejs.org/) and a [Gemini API key](https://aistudio.google.com/apikey) for the AI features. The setup below was checked with Python 3.13 and Node.js 22.

### 1. Clone the repository

```bash
git clone https://github.com/robomasterai-arch/ai-solar-guide-system.git
cd ai-solar-guide-system
```

### 2. Start the backend

Windows (Command Prompt):

```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

macOS or Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Open `backend/.env` and set `GEMINI_API_KEY` to your own key. Then start the server:

```bash
uvicorn main:app --reload --port 8001
```

Use port `8001`, because the frontend sends its API requests there. Interactive API docs are at http://127.0.0.1:8001/docs.

### 3. Start the frontend

In a second terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Application status |
| GET | `/api/load/catalog` | Appliance catalog |
| POST | `/api/load/analyze` | Load analysis |
| POST | `/api/solar/analyze` | Solar system sizing |
| POST | `/api/solar/simulate` | Energy flow simulation |
| POST | `/api/orchestrator/analyze` | Full multi-agent analysis |
| POST | `/api/assistant/chat` | AI assistant |
| POST | `/api/assistant/extract-appliances` | Read appliances from a description |

## Tests

```bash
cd backend
pip install pytest httpx
python -m pytest
```

## Project structure

```
backend/
  agents/         Agents and orchestrator
  api/            API routes
  calculations/   Load, sizing and simulation formulas
  data/           Appliance catalog
  tests/          API tests
  main.py         FastAPI application
frontend/
  src/            React application
```

## Security

Never commit `.env` files or API keys. They are excluded by `.gitignore`.

## Disclaimer

All results are preliminary estimates, and the simulation does not read live hardware. Have a qualified electrician check the design before you buy or install equipment.
