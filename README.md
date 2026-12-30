# GameScope: Video Game Sales Exploratory Data Analysis (EDA)

## Project Overview
This project explores global video game sales trends from **1980 to 2016** using Python (`pandas`, `matplotlib`, and `seaborn`). It covers regional performance, top genres, platforms, publishers, and the relationship between critic scores and global sales.

## Key Insights
- **Total Games Analyzed:** 16,443
- **Total Global Sales:** 8,818.56 million units
- **Time Span:** 1980 – 2016
- **Top-Selling Game:** *Wii Sports* (82.53M units)
- **Top Genre by Sales:** Action
- **Top Platform by Sales:** PS2
- **Top Publisher by Sales:** Nintendo

### Regional Sales Breakdown
| Region | Share of Global Sales |
| :--- | :--- |
| North America (`NA_Sales`) | 49.25% |
| Europe (`EU_Sales`) | 27.22% |
| Japan (`JP_Sales`) | 14.64% |
| Other Regions (`Other_Sales`) | 8.88% |

## Visualizations Generated (`charts/`)
1. `01_global_sales_dist.png` – Distribution of Global Sales
2. `02_sales_by_genre.png` – Total Global Sales by Genre
3. `03_games_count_by_genre.png` – Number of Games Released by Genre
4. `04_top10_platforms.png` – Top 10 Platforms by Global Sales
5. `05_top10_publishers.png` – Top 10 Publishers by Global Sales
6. `06_sales_by_year.png` – Global Video Game Sales Trend Over the Years (`Year_of_Release`)
7. `07_regional_sales.png` – Regional Sales Comparison (NA vs EU vs JP vs Other)
8. `08_critic_vs_sales.png` – Critic Score vs Global Sales
9. `09_correlation_heatmap.png` – Correlation Heatmap of Numeric Features
10. `10_top10_games.png` – Top 10 Best-Selling Video Games Globally