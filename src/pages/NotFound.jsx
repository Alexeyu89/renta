import { Link } from "react-router-dom";
import { PageTransition } from "../components/effects.jsx";

export default function NotFound() {
  return (
    <PageTransition>
      <section className="notfound">
        <h1 className="notfound__code gradient-accent">404</h1>
        <p>Такой страницы нет. Возможно, машина уже уехала.</p>
        <Link to="/" className="btn btn--primary">
          На главную
        </Link>
      </section>
    </PageTransition>
  );
}
