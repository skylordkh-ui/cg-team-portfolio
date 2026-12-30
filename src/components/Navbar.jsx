import { Link } from 'react-router-dom';
import { projects } from '../data/projects';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-800/80 bg-[#0a0a0f]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#facc15] text-sm font-extrabold tracking-tight text-[#0a0a0f] shadow-md shadow-[#facc15]/20 transition-transform duration-200 group-hover:scale-105">
            CG
          </span>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-white">
              CG Team
            </span>
            <span className="hidden text-xs text-gray-400 sm:block">
              React Front-End Suite
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6">
          <a
            href="#projects"
            className="text-sm font-medium text-gray-300 transition-colors hover:text-[#facc15]"
          >
            Projects
          </a>
          <a
            href="#about"
            className="hidden text-sm font-medium text-gray-300 transition-colors hover:text-[#facc15] sm:inline-block"
          >
            Stack
          </a>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#facc15]" />
            {projects.length} Apps
          </span>
        </nav>
      </div>
    </header>
  );
}
