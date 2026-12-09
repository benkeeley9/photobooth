import { Link } from 'react-router-dom';

// Placeholder until phase 2 builds the real booth interior.
export default function Inside() {
  return (
    <main className="h-full flex flex-col items-center justify-center gap-8 text-center p-8">
      <p className="boil-text text-5xl">you're inside the booth</p>
      <p className="boil-text text-3xl opacity-70">(controls arrive in phase 2)</p>
      <Link to="/" className="boil-text text-3xl underline p-4">step back out</Link>
    </main>
  );
}
