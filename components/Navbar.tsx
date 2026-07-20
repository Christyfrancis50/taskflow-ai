import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-5 border-b border-slate-800">
      <Link
        href="/"
        className="text-xl font-bold"
      >
        TaskFlow AI
      </Link>

      <div className="flex gap-4 items-center">
        <Link
          href="/login"
          className="text-slate-300 hover:text-white flex align-middle"
        >
          Login
        </Link>

        <Link
          href="/register"
          className="bg-white text-black px-4 py-2 rounded-lg font-medium"
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
}