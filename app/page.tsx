import Link from "next/link";
import Navbar from "../components/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <section className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <span className="px-4 py-2 rounded-full bg-slate-800 text-sm">
            AI Powered Task Management
          </span>

          <h1 className="text-6xl font-bold mt-8">
            Organize Work.
            <br />
            Boost Productivity.
          </h1>

          <p className="mt-6 text-slate-400 text-lg">
            TaskFlow AI helps teams and individuals manage tasks, deadlines, and
            projects effortlessly.
          </p>

          <div className="flex justify-center gap-4 mt-10">
            <Link
              href="/register"
              className="bg-white text-black px-6 py-3 rounded-lg font-semibold"
            >
              Get Started
            </Link>

            <Link
              href="/login"
              className="border border-slate-700 px-6 py-3 rounded-lg"
            >
              Login
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
