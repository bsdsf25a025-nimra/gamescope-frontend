export default function About() {
  return (
    <div>
      <h2>About & Methodology</h2>
      <h3>Dataset</h3>
      <p>Video Game Sales with Ratings (Kaggle).</p>

      <h3>Features</h3>
      <p>Name, platform, release year, genre, publisher, regional sales, global sales and ratings.</p>

      <h3>Model</h3>
      <p>A Random Forest Regressor estimates global sales and is compared with a simple baseline.</p>

      <h3>Limitations</h3>
      <p>Ratings are only available for some games. Past sales do not guarantee future performance.</p>
    </div>
  );
}