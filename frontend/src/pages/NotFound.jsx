import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container empty empty--page">
        <span className="mono big-404">404</span>
        <h3>This page does not exist</h3>
        <Link to="/" className="btn btn--dark">
          Go home
        </Link>
      </div>
    </div>
  );
}
