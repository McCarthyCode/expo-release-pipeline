import { A } from './ui/primitives';

/** The footer of the RealWorld templates (web only). */
export function Footer() {
  return (
    <footer>
      <div className="container">
        <A href="/" className="logo-font">
          conduit
        </A>
        <span className="attribution">
          {' '}
          An interactive learning project from{' '}
          <a href="https://github.com/realworld-apps/realworld">RealWorld</a>. Code &amp; design
          licensed under MIT.
        </span>
      </div>
    </footer>
  );
}
