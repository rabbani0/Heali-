# Heali AI – Agentic Health Symptom Checker

**Heali AI** is a production-ready, agentic health symptom checking assistant powered by **React** on the frontend, **Node/Express (Serverless)** on the backend, and **IBM watsonx.ai (Meta Llama 3.3 70B Instruct)** for intelligent processing. 

It conducts empathetic, turn-based symptom check-ins, references a verified symptom guidelines database, assesses urgency levels safely, renders distinct warning callouts, and exports bilingual summary reports as PDFs in multiple languages.

---

## Key Features

1. **Dynamic Conversational Intake (Stateful State Machine)**:
   - Ensures the bot does not instantly dump a report on first input.
   - Guides the user through a structured 5-turn dynamic sequence:
     * **Step 1**: Greets the user and gathers symptom details.
     * **Step 2**: Asks for details (e.g. pain/bruise/discomfort location & duration).
     * **Step 3**: Asks the user to rate their pain level from 1 to 10.
     * **Step 4**: Asks if they are taking any prescription or over-the-counter medications.
     * **Step 5**: Asks about medical history (like diabetes, sugar, blood pressure, allergies).
     * **Step 6**: Warmly concludes and renders the triage report dashboard.

2. **Trusted-Source Retrieval (Lightweight RAG)**:
   - Matches keywords from user symptoms against a curated symptom database (`api/knowledge/symptomGuidelines.json`) containing 30 symptom entries.
   - Dynamically injects context summaries from WHO, CDC, and MedlinePlus as verified grounding text into the model prompt.

3. **High-End UI with Dual Theme**:
   - Beautiful, modern Apple-inspired glassmorphic style with **Inter** typography.
   - Native dark/light mode toggle in the sidebar with browser state persistence (`localStorage`).

4. **Multi-lingual PDF Summaries**:
   - Seamlessly generates PDFs in Spanish, French, German, Portuguese, English, and complex non-Latin scripts (Hindi, Tamil, Arabic, Chinese, Japanese).
   - Fetches Noto Unicode fonts dynamically at runtime to draw characters correctly in jsPDF-AutoTable without bundler weight.

5. **Disclaimers & Urgency Warning Callouts**:
   - Bold, high-contrast banner strips reminding the user that the summary is educational and does not replace medical consultation.
   - Strong orange (`urgent`) or red (`emergency`) notification panels urging immediate professional care when appropriate.
   - Instant safety checks for severe symptoms (like chest pain, difficulty breathing) that bypass the intake sequence to recommend emergency assistance immediately.

6. **Limits & Crash Prevention (Quota Protection)**:
   - Input length validation (rejects messages over 2000 characters).
   - Session request guard (caps client calls at 20 per session via sessionStorage).
   - Message history truncation (sends only the last 12 messages to keep prompt tokens lean).
   - 20-second API timeouts with automatic failover fallback responses.

---

## Project Structure

```
Heal/
├── api/
│   ├── knowledge/
│   │   └── symptomGuidelines.json  # Curated symptom retrieval guidelines
│   ├── prompts.js                  # Llama 3.3 system prompt and schemas
│   ├── safetyRules.js              # Rule-based emergency keyword matcher
│   ├── watsonx.js                  # Serverless function entrypoint & router
│   └── watsonxService.js           # WatsonX client operations, translations
├── src/
│   ├── assets/                     # Stylesheets and images
│   ├── utils/
│   │   └── pdfExporter.js          # jsPDF and dynamic font-loader helper
│   ├── App.css
│   ├── App.jsx                     # Core application view & state machine
│   ├── index.css                   # Theme variables and stylesheet rules
│   └── main.jsx
├── dev-api.js                      # Local development serverless mock
├── package.json
└── vite.config.js
```

---

## Local Setup & Installation

### 1. Prerequisite
Ensure you have **Node.js** (v18+) and **npm** installed on your system.

### 2. Install Dependencies
Open your terminal in the project directory (`Heal/`) and run:
```bash
npm install
```

### 3. Environment Variables
Create a file named `.env` in the root directory and configure your credentials:
```env
WATSONX_APIKEY=your_ibm_cloud_apikey
WATSONX_PROJECT_ID=your_ibm_watsonx_project_id
WATSONX_URL=https://us-south.ml.cloud.ibm.com
```

---

## How to Run Locally

### Step 1: Start the Backend API Server
Launch the local WatsonX API mock server:
```bash
npm run api
```
*(This starts the backend local server at [http://localhost:3001](http://localhost:3001). Keep this terminal running.)*

### Step 2: Start the Frontend React App
Open a **new terminal tab or window** in the same directory and run:
```bash
npm run dev
```
*(This starts the Vite server on [http://localhost:5173](http://localhost:5173).)*

### Step 3: Run in Browser
Navigate to **[http://localhost:5173](http://localhost:5173)** in your web browser.
