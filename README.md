
```markdown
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
```

---

## Data Processing Pipeline

The `src/utils/dataCleaner.js` module is the core engine of this application. It executes a series of automated transformations on the raw dataset before passing it to the visualization layer.

### 1. Likert Scale Normalization
Converts qualitative text responses into quantitative values for statistical analysis.

| Text Response | Integer Value |
| :--- | :---: |
| Kesinlikle Katılmıyorum | 1 |
| Katılmıyorum | 2 |
| Kararsızım | 3 |
| Katılıyorum | 4 |
| Kesinlikle Katılıyorum | 5 |

### 2. Attention Check Validation
To ensure data integrity, the system isolates the specific prompt: *"Lütfen bu madde için 'Katılıyorum' seçeneğini işaretleyiniz."*
* **Validation Rule:** Any respondent answering with a value other than `4` (Katılıyorum) is systematically filtered out of the final dataset.
* The attention check column is dropped post-validation.

### 3. Reverse Coding Logic
Applies the formula `New_Value = 6 - Old_Value` to specific items to maintain directional consistency in aggregate scoring.

**Targeted Items (Digital Obesity):**
* "Dijital medya...kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır."
* "...vakit geçirmediğimde mutlu hissederim."
* "İnternete erişemezsem...huzursuz hissetmem."
* "Dijital cihazların şarjı bittiğinde endişelenmem."
* "Boş vaktimi...geçirmekten hoşlanmam."
* "...giderek daha az içerik tüketiyorum."

**Targeted Items (Academic Procrastination):**
* "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım."

### 4. PSQI (Sleep Quality) Standardization
Maps qualitative sleep quality responses to a standardized numeric index (Higher Score = Poorer Quality).

| Response | Index Value |
| :--- | :---: |
| Çok iyi | 1 |
| Oldukça iyi | 2 |
| Oldukça kötü | 3 |
| Çok kötü | 4 |

### 5. Variable Nomenclature & Aggregation
* **Nomenclature:** Verbose survey questions are mapped to standardized, SPSS/JASP-compatible shortcodes (e.g., `dijital_obezite_1` to `dijital_obezite_24`, `erteleme_1` to `erteleme_12`).
* **Aggregation:** Generates `total_dijital_obezite_score` and `total_erteleme_score` by summing the respective normalized item sets.

---

## Installation & Development

### Prerequisites
* Node.js (v18.0.0 or higher)
* npm or yarn package manager

### Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Initialize development server:**
   ```bash
   npm run dev
   ```
   *The application will be available at `http://localhost:5173`.*

3. **Generate production build:**
   ```bash
   npm run build
   ```

---

## Deployment

The application is optimized for Netlify deployment.

### Option A: CI/CD Pipeline (Recommended)
1. Push the repository to GitHub.
2. In Netlify, select **Add new site** > **Import an existing project**.
3. Connect the target repository.
4. Verify Build Settings:
   * **Build command:** `npm run build`
   * **Publish directory:** `dist`
5. Trigger deploy.

### Option B: Manual Artifact Upload
1. Generate the build artifact locally:
   ```bash
   npm run build
   ```
2. Drag and drop the generated `dist/` directory directly into the Netlify Drop interface.

---

## Data Ingestion

1. Export the raw response data from Google Forms in CSV format.
2. Rename the exported file to `data.csv`.
3. Place the file in the `public/` directory (overwrite the existing file).
4. The dashboard will automatically detect, parse, and clean the new dataset upon refresh.

*Note: If maintaining a custom filename, update the fetch URL reference within `App.jsx`.*

---

## Extensibility

* **Adding Variables:** To map new survey questions, append the exact question string and desired shortcode to the `QUESTION_TO_SHORT_CODE` object within `dataCleaner.js`.
* **Modifying Scales:** For different Likert configurations (e.g., 7-point scale), update the `LIKERT_MAP` object and adjust the integer baseline in the `reverseCode()` function.
* **New Visualizations:** Create new graphical components in `src/components/` and register them within the primary `App.jsx` layout.

---

## License

Distributed under the MIT License.
```
