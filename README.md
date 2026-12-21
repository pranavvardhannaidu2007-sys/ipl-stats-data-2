# IPL Analytics Dashboard

Complete project folder containing both the **interactive web dashboard** and the companion **Python analysis & visualization script** (`ipl_visualization_v3.py`).

## Folder Structure

```text
ipl/
├── index.html                  # Interactive dashboard entry point
├── css/
│   └── styles.css              # Responsive styles with light/dark themes
├── js/
│   ├── data.js                 # Dashboard dataset (exact sample data; updatable via --export-web)
│   └── app.js                  # Tabs, Chart.js graphs, search/sort/filter table & player cards
├── ipl_visualization_v3.py     # Data cleaning, Pandas analysis, 12 charts & optional web export
├── requirements.txt            # Python dependencies
├── data/
│   ├── matches.csv             # Sample matches dataset (replace with Kaggle CSV for real stats)
│   ├── deliveries.csv          # Sample deliveries dataset (replace with Kaggle CSV for real stats)
│   └── player_records.csv      # Generated combined batting & bowling player summary
└── charts/                     # 12 generated Matplotlib / Seaborn PNG charts
```

## 1. Open the Web Dashboard

- **Direct open:** Double-click `index.html` in your browser.
- **Or local server:**
  ```bash
  python -m http.server 8000
  ```
  Then visit `http://localhost:8000`.

> **Note:** The dashboard loads Chart.js from cdnjs, so an internet connection is needed for the charts on the first visit. The **Players** and **About** tabs work offline.

## 2. Run the Python Script

Install dependencies (if not already installed):

```bash
pip install -r requirements.txt
```

Run the script:

```bash
python ipl_visualization_v3.py
```

Useful flags:

| Flag | Description |
| :--- | :--- |
| `--no-show` | Save all 12 PNG charts to `charts/` without opening popup windows |
| `--export-web` | Regenerate `js/data.js` from the current CSV data so `index.html` updates |
| `--regenerate-sample` | Re-create fresh sample `data/matches.csv` and `data/deliveries.csv` |

## 3. Use Real Kaggle IPL Data

1. Download `matches.csv` and `deliveries.csv` from Kaggle (both classic 2008–2019 and modern 2008–2024 column formats are supported).
2. Place both files in `data/` (or directly next to `ipl_visualization_v3.py`).
3. Run:
   ```bash
   python ipl_visualization_v3.py --no-show --export-web
   ```
   This refreshes all 12 charts in `charts/`, updates `data/player_records.csv`, and updates `js/data.js` for the web dashboard.
