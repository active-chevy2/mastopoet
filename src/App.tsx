import { Link, Route, Switch } from "wouter";

// Main styles
import "./styles/App.scss";

// Themes
import "./themes/BirdUi.scss";
import "./themes/Mastodon.scss";

// Routes
import IndexPage from "./routes";
import EmbedPage from "./routes/embed";

function NotFound() {
  return (
    <div className="center-text" data-testid="not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <p>
        <Link href="/" className="commit-link">
          Back to Mastopoet
        </Link>
      </p>
    </div>
  );
}

function App() {
  return (
    <Switch>
      <Route path="/">
        <IndexPage />
      </Route>
      <Route path="/embed">
        <EmbedPage />
      </Route>
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

export default App;
