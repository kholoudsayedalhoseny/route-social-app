import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <title>Page not found · Linkup</title>
      <div>
        <p className="bg-gradient-to-r from-brand-500 to-fuchsia-500 bg-clip-text text-8xl font-black text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-bold">This page doesn't exist</h1>
        <p className="mt-2 text-slate-500">The link may be broken or the page may have been removed.</p>
        <Link to="/" className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700">
          Go home
        </Link>
      </div>
    </div>
  );
}
