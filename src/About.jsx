export default function About() {
  return (
    <div>
      <h2>About & Methodology</h2>
      <h3>Dataset</h3>
      <p>Video Game Sales with Ratings (Kaggle). Each row is one game on one platform. Sales are in millions of copies.</p>

      <h3>Features</h3>
      <p>Name, platform, release year, genre, publisher, regional sales, global sales and ratings.</p>

      <h3>How we cleaned the data</h3>
      <p>16,719 rows became 16,443.</p>
      <table width="100%">
        <thead>
          <tr><th>Problem</th><th>Rows</th><th>What we did</th></tr>
        </thead>
        <tbody>
          <tr><td>No name, genre or year</td><td>271</td><td>Removed</td></tr>
          <tr><td>Year after 2016</td><td>4</td><td>Removed</td></tr>
          <tr><td>Same name, platform and year</td><td>1</td><td>Removed</td></tr>
          <tr><td>Missing publisher</td><td>-</td><td>Changed to "Unknown"</td></tr>
          <tr><td>User score "tbd"</td><td>-</td><td>Changed to blank</td></tr>
          <tr><td>Missing critic score</td><td>-</td><td>Left blank</td></tr>
        </tbody>
      </table>

      <h3>Model</h3>
      <p>
        A Random Forest Regressor estimates global sales from platform, genre, publisher and release year.
        We trained it on 80% of the rows and tested it on the other 20%.
      </p>
      <table width="100%">
        <thead>
          <tr><th>Model</th><th>MAE</th><th>RMSE</th><th>R2</th></tr>
        </thead>
        <tbody>
          <tr><td>Baseline (always guesses the average)</td><td>0.619</td><td>2.057</td><td>0.000</td></tr>
          <tr><td>Random Forest, 200 trees</td><td>0.503</td><td>1.932</td><td>0.117</td></tr>
        </tbody>
      </table>
      <p>
        MAE and RMSE measure the error, so lower is better. For R2, higher is better.
        The Random Forest beats the baseline, but it explains only a small part of sales.
      </p>

      <h3>Limitations</h3>
      <p>Ratings are only available for some games. Past sales do not guarantee future performance.</p>

      <h3>Team</h3>
      <p><b>Rameesha Fatima:</b> backend API, data cleaning, model, chatbot and 3D design.</p>
      <p><b>Nimra Muaz:</b> first version of the website, its pages, charts and time machine.</p>
    </div>
  );
}
