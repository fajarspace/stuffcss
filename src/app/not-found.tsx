import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page narrow empty">
      <p className="eyebrow">404</p>
      <h1>Nothing here</h1>
      <p className="lead">This page doesn&apos;t exist, or it moved when Stuff became a set of skills.</p>
      <p>
        <Link className="button" href="/themes">
          Browse themes
        </Link>
      </p>
    </main>
  );
}
