import { Flame, Menu } from "lucide-react";

type DashboardHeaderProps = {
  completionRate: number;
  onOpenSidebar: () => void;
};

export default function DashboardHeader({
  completionRate,
  onOpenSidebar,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Open sidebar"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-white lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Dashboard
          </h2>

          <p className="hidden text-sm text-slate-400 sm:block">
            Manage tasks and monitor your progress.
          </p>
        </div>
      </div>

      <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 sm:flex">
        <Flame size={17} className="text-orange-400" />
        {completionRate}% complete
      </div>
    </header>
  );
}