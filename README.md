# Audience Planner

**Customer Segmentation & Win-Back Analysis**

[Open Audience Planner in your browser](https://harshpatil01.github.io/audience-planner/) · Personal demo with synthetic examples

**Which repeat buyers should enter a win-back campaign?** With the fictional sample, switch from 60 to 90 days without a purchase. Keep the minimums at four orders and €200 in past spend.

| Active window | Lapsed regulars | Share of 480 buyers |
| --- | ---: | ---: |
| 60 days | 92 | 19.2% |
| 90 days | 60 | 12.5% |

The longer window excludes 32 buyers whose last purchase was 61–90 days ago. The campaign brief suggests a test for the selected group. Past spend does not predict sales or establish permission to contact buyers.

[![Audience Planner showing the 60-day sample and campaign brief](docs/audience-planner.jpg)](https://harshpatil01.github.io/audience-planner/)

## Audience Planner · personal extension

Which repeat buyers have gone quiet? This independent, AI-assisted browser demo uses 480 fictional buyers and explicit recency, frequency and spend rules. The original internship clustering analysis and Streamlit app remain separate. The planner uses no internship files or trained models.

Run from the repository root with Python 3 and open [the local planner](http://127.0.0.1:4223/).

```sh
python3 -m http.server 4223 --bind 127.0.0.1 --directory docs
```

With Node.js 22, run `node --test tests/segments.test.mjs`. No package install is needed for this extension.

The inactivity rule is strictly greater than the selected number of days. Buyers must meet both minimums to qualify as regulars.

Import or paste one anonymised row per buyer for a consistent reporting period. Use exactly these headers in any order. The planner accepts commas, tabs or semicolons, up to 10,000 rows and 1 MB. Use tabs or semicolons for decimal commas. Omit currency symbols, thousands separators and personal identifiers.

```csv
days,orders,spend
90,5,320.50
14,2,70
```

The browser calculates four exclusive groups and exports totals and threshold settings. Refresh to clear the data. The demo assumes euro amounts and unique buyers. It cannot detect duplicate records or determine contact permission. Campaign ideas are hypotheses to test.

## Customer Personality Analysis – Original Internship Project

This separate Ai Variant internship project (2024–2025) uses a public customer dataset to explore clustering. The Streamlit app lets reviewers compare methods and inspect the groups. No confidential company data is included.

## Features
- **Exploratory Data Analysis (EDA):**
  - Insights into age, income, spending patterns, and more.
  - Interactive visualizations of demographic and behavioral data.
- **Clustering Methods:**
  - **KMeans** for general segmentation.
  - **DBSCAN** for identifying dense clusters and outliers.
  - **Agglomerative Clustering** for hierarchical relationships.
- **Interactive Deployment:**
  - A Streamlit app to explore results dynamically.
  - Options for dimensionality reduction (PCA) and method selection.

## Dataset
**Source:** the public [Customer Personality Analysis dataset on Kaggle](https://www.kaggle.com/datasets/imakash3011/customer-personality-analysis), saved here as `marketing_campaign1.xlsx`.

The dataset contains customer demographics, purchasing habits, and engagement metrics. Key attributes include:
1. **Demographics**: Age, marital status, income
2. **Behavior**: Spending across various product categories (e.g., wine, meat, fruits)
3. **Engagement**: Campaign responses, last purchase date, complaints

## Project Workflow
1. **Data Preprocessing:**
   - Imputation for missing values (e.g., income)
   - Outlier detection and handling
   - Feature engineering (e.g., `Age`, `Total_Spending`)
2. **EDA:**
   - Visualizations like heatmaps, bar charts, and scatter plots.
   - Key insights into customer behavior and patterns.
3. **Clustering:**
   - Implementation of clustering algorithms with tuning and evaluation.
   - Metrics like Silhouette Score for model performance.
4. **Deployment:**
   - A Streamlit web app for interactive clustering visualization.

## Insights
- High-income customers tend to spend more on luxury items like wine.
- Complaints correlate with reduced spending.
- Distinct customer profiles were identified:
  - **Luxury Buyers**: High spenders on premium products.
  - **Discount Seekers**: Frequent, low-cost purchases.

## Challenges and Solutions
1. **Handling Missing Values:** Imputed missing income values to preserve data integrity.
2. **Outlier Detection:** Managed extreme values using Z-score and IQR techniques.
3. **Feature Scaling:** Applied standard scaling to ensure algorithm compatibility.
4. **Model Selection:** Used metrics like Silhouette Score for selecting optimal models.

## Deployment
The repository includes a Streamlit app featuring:
- Clustering visualization
- PCA-based dimensionality reduction
- Dynamic method and parameter selection

**Example:** Select **KMeans**, set clusters to `4`, and view segmentation results.

## Interpreting the clusters

Cluster labels describe patterns in the dataset. Compare group sizes and spending profiles before proposing a campaign. The analysis does not measure campaign lift.

## How to Run
```bash
git clone https://github.com/harshpatil01/audience-planner.git
cd audience-planner
pip install -r requirements.txt
streamlit run app.py
```

## Project Files
- `EDA.ipynb`: exploratory data analysis
- `Model Building.ipynb`: clustering models and evaluation
- `app.py`: Streamlit app
- `marketing_campaign1.xlsx`: dataset
- `Details about the Dataset.docx`: column descriptions
- `Customer Personality Analysis.pptx`: project presentation

## What the two approaches show

Clustering helps explore buyer patterns. The browser planner uses explicit rules so a reviewer can trace why a buyer enters or leaves the audience.

## License

Code is released under the [MIT License](LICENSE). Datasets keep their original source licences.
