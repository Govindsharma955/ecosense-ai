# 🌍 EcoSense AI — Climate Intelligence Platform

> **An AI/ML-powered web platform for climate change analysis, prediction, and awareness.**  
> *College Project — AI/ML Domain | Climate Change*

---

## 🔗 Live Demo

Open `index.html` directly in your browser — **no server or installation required.**

---

## 📸 Preview

| Dashboard | Temperature Predictor | Carbon Calculator |
|---|---|---|
| 7 animated real-data charts | Polynomial Regression model | Weighted ML classifier |

---

## 🧠 Machine Learning Models

| # | Model | Used In | Algorithm |
|---|---|---|---|
| 1 | Temperature Predictor | Predictor section | Degree-2 Polynomial Regression (Normal Equations) |
| 2 | Carbon Footprint Classifier | Calculator section | Weighted Emission Factor + Threshold Classifier |
| 3 | Extreme Weather Risk Engine | Risk Analyzer | Rule-based ML Hybrid (4 climate hazards) |
| 4 | Climate Sentiment Analyzer | News Sentiment | Lexicon-based NLP (Compound Scoring) |
| 5 | Climate Sensitivity Model | Predictor (CO₂) | Physics-ML Hybrid: ΔT = 1.8 × log₂(CO₂/421) |

> All ML algorithms are implemented **from scratch in pure JavaScript** — no ML libraries used.

---

## 🌿 Features

### 📊 1. Climate Change Dashboard
Real-world climate data from **NASA, NOAA, IEA, and Global Carbon Project** visualized with 7 interactive charts:
- 🌡️ Global Temperature Anomaly (1880–2023) — NASA GISS
- 📈 Atmospheric CO₂ Keeling Curve (1958–2023) — NOAA Mauna Loa
- 🌊 Sea Level Rise via Satellite Altimetry (1993–2023) — NASA
- 🧊 Arctic Sea Ice September Minimum — NSIDC
- ☀️ Renewable Energy Growth (2010–2023) — IEA
- 🔥 CO₂ Emissions by Region — Global Carbon Project
- ⚡ Extreme Weather Events by Decade — CRED EM-DAT

### 🤖 2. Temperature Anomaly Predictor
- Polynomial Regression trained on 74 years of NASA GISS data (**R² = 92%**)
- Physics-informed CO₂ sensitivity correction (IPCC AR6)
- Interactive sliders: predict temperature for any year up to 2060 under any CO₂ scenario
- Outputs: Predicted anomaly, risk label, R², MSE, CO₂ effect

### 🌱 3. Personal Carbon Footprint Calculator
- Weighted emission factor model across 6 lifestyle categories
- Classifies footprint: Low / Average / High / Critical
- AI-generated personalized recommendations per high-emission category
- Calculates vs. global average (4,700 kg CO₂/yr) and trees needed to offset

### ⚡ 4. Extreme Weather Risk Analyzer
- Analyzes Flood, Drought, Heatwave, and Wildfire risk
- 5 geographic/climate inputs: temperature, rainfall, coastal distance, elevation, forest cover
- Visual conic-gradient gauge outputs per hazard type

### 📰 5. Climate News Sentiment Analysis
- NLP classifier using 71-term lexicon (positive/negative/urgency categories)
- 12 pre-analyzed real climate news headlines with confidence scores
- Custom text analyzer — paste any headline or paragraph
- Outputs compound score, urgency level, and sentiment distribution chart

### 📖 6. Methodology & Documentation
- Full technical documentation of all ML algorithms
- Dataset sources with citations
- UN SDG alignment (SDG 13, 14, 15, 7, 9)
- System architecture overview

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | App structure, semantic markup |
| CSS3 (Vanilla) | Full design system — dark mode, glassmorphism, animations |
| JavaScript (ES6+) | All ML logic, app controller, interactivity |
| [Chart.js 4.4](https://www.chartjs.org/) | 9 interactive animated charts |
| Google Fonts (Inter, Outfit) | Typography |

> **No frameworks. No backend. No build step.** Just open `index.html`.

---

## 📂 Project Structure

```
ecosense-ai/
├── index.html           # Main single-page app (6 sections)
├── README.md
├── css/
│   └── styles.css       # Complete design system (~700 lines)
└── js/
    ├── data.js          # Embedded real climate datasets
    ├── ml.js            # ML algorithms (regression, NLP, classifier)
    ├── charts.js        # Chart.js wrappers (9 charts)
    └── app.js           # App controller & navigation
```

---

## 📊 Data Sources

| Dataset | Organization | Years |
|---|---|---|
| GISTEMP v4 Temperature | NASA GISS | 1880–2023 |
| Mauna Loa CO₂ Record | NOAA / Scripps | 1958–2023 |
| Satellite Sea Level | NASA TOPEX/Jason | 1993–2023 |
| Arctic Sea Ice Index | NSIDC | 1980–2023 |
| Global Carbon Budget | Global Carbon Project | 2023 |
| World Energy Outlook | IEA | 2010–2023 |
| EM-DAT Disasters | CRED | 1990–2020 |
| Emission Factors | IPCC / EPA / IEA | 2020–2023 |

---

## 🌐 UN SDG Alignment

This project supports:
- **SDG 13** — Climate Action
- **SDG 14** — Life Below Water
- **SDG 15** — Life on Land
- **SDG 7** — Affordable and Clean Energy
- **SDG 9** — Industry, Innovation and Infrastructure

---

## 🚀 How to Run

```bash
# Option 1: Just open the file
Double-click index.html

# Option 2: Serve locally (optional)
python -m http.server 8080
# Then visit http://localhost:8080
```

---

## 👨‍💻 Author

**Govind** — College AI/ML Project, 2026  
*Climate Change Domain*

---

## 📄 License

This project is built for educational purposes.  
Data sources are credited to their respective organizations (NASA, NOAA, IPCC, IEA, GCP).
