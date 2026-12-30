const charts = [
  ["01_global_sales_dist", "Global sales distribution", "Most games sold less than 2 million copies. Only a few became very big hits, so the data is highly skewed."],
  ["02_sales_by_genre", "Sales by genre", "Action has the highest total sales, followed by Sports and Shooter. Strategy has the lowest."],
  ["03_games_count_by_genre", "Number of games by genre", "Action and Sports have the most games. Shooter has fewer games than Misc but higher total sales."],
  ["04_top10_platforms", "Top 10 platforms", "PS2 leads in total sales, followed by X360 and PS3."],
  ["05_top10_publishers", "Top 10 publishers", "Nintendo is far ahead of the other publishers, followed by Electronic Arts and Activision."],
  ["06_sales_by_year", "Sales by year", "Sales peaked around 2008 and then fell. Recent years may be incomplete in the dataset."],
  ["07_regional_sales", "Regional sales", "North America is the largest market, followed by Europe, Japan and other regions."],
  ["08_critic_vs_sales", "Critic score vs sales", "Big hits mostly have high critic scores, but a high score does not guarantee high sales."],
  ["09_correlation_heatmap", "Correlation heatmap", "NA and EU sales are strongly linked to global sales, partly because they are included in it. Critic score has only a weak link (0.25)."],
  ["10_top10_games", "Top 10 games", "Wii Sports is far ahead of all other games. All games in this top 10 are from Nintendo."],
];

export default function Insights() {
  return (
    <div>
      <h2>Insights</h2>
      {charts.map(([file, title, finding]) => (
        <div key={file}>
          <h3>{title}</h3>
          <img src={`/charts/${file}.png`} alt={title} style={{ maxWidth: "100%" }} />
          <p>{finding}</p>
        </div>
      ))}
    </div>
  );
}