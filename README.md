# GameScope: Video Game Sales Exploratory Data Analysis (EDA)

## Project Overview
This project explores global video game sales trends from **1980 to 2016** using Python (`pandas`, `matplotlib`, and `seaborn`). It covers regional performance, top genres, platforms, publishers, and the relationship between critic scores and global sales.

## Links
- **Live website:** https://gamescope-omega.vercel.app
- **Live API:** https://gamescope-backend.vercel.app/docs
- **Backend repository:** https://github.com/syedarameesha1004/gamescope-backend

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

## Screenshots
1980s design, with the time machine set to 1985:

![Website in 1985](screenshots/1985.png)

1990s design, with the time machine set to 1994:

![Website in 1994](screenshots/1994.png)

Overview page in the 2000s design, with the time machine set to 2003:

![Overview page](screenshots/overview.png)

Comparing Wii Sports and Mario Kart Wii, in the 2010s design:

![Compare page](screenshots/compare.png)

Chatbot answering a question about "rio" games, in the 2010s design:

![Chatbot page](screenshots/chatbot.png)

## Run it on your computer
You need [Node.js](https://nodejs.org). In the project folder, run:

```
npm install
npm run dev
```

Then open the address it shows, usually http://localhost:5173. The website gets its data from the live API.

## The 3D Game Room
The background is a 3D room made with Three.js. Move the time machine slider to a year, and that year's best-selling games stand on the shelves. The room, title and colours change for the 80s, 90s, 00s and 10s.

- The room is drawn again only when something changes, so it does not keep the computer busy.
- If a computer cannot draw 3D, the website still works with a normal background.
- The game covers are our own designs, not the real ones. Credits for the free files are in [CREDITS.txt](src/assets/room/CREDITS.txt).
- [tools/make-letters](tools/make-letters/README.md) explains how the 3D letters were made.

## Team
| Person | Work |
| :--- | :--- |
| Rameesha Fatima | Backend API, data cleaning, model, chatbot and 3D design |
| Nimra Muaz | First version of the website, its pages, charts and time machine |
