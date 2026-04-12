# Digital Obesity & Academic Procrastination Analytics

A React and Vite-based dashboard designed to clean, analyze, and visualize research data collected via Google Forms. 

**Live Environment:** [Digital Obesity Analytics Dashboard](https://digital-obesity.netlify.app/)

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Data Processing Pipeline](#data-processing-pipeline)
4. [Installation & Development](#installation--development)
5. [Deployment](#deployment)
6. [Data Ingestion](#data-ingestion)
7. [Extensibility](#extensibility)
8. [License](#license)

---

## Project Overview

This application serves as an automated data processing and visualization pipeline for psychological research data. It directly ingests raw CSV exports from Google Forms, cleans the data, applies statistical reverse-coding, and renders the output through interactive categorical and heatmap visualizations.

---

## System Architecture

The project follows a component-driven architecture with a dedicated utility layer for data mutation.

```text
digital-obesity-analytics/
├── public/
│   └── data.csv              # Primary data source (Google Forms CSV export)
├── src/
│   ├── components/
│   │   ├── PieChart.js       # Categorical distribution visualizations
│   │   └── Heatmap.js        # Likert-scale frequency heatmaps
│   ├── utils/
│   │   └── dataCleaner.js    # Core data transformation and validation module
│   ├── App.jsx               # Dashboard entry component
│   ├── main.jsx              # React DOM entry point
│   └── styles.css            # Global stylesheet
├── netlify.toml              # Deployment configuration
├── vite.config.js
└── package.json
