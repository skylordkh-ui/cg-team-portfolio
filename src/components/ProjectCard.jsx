import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-gray-800 bg-[#111827]/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#facc15]/60 hover:bg-[#111827] hover:shadow-xl hover:shadow-[#facc15]/5">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
            {project.category}
          </span>
          <span className="text-xs font-mono text-gray-500">
            #{String(project.id).padStart(2, '0')}
          </span>
        </div>

        <h3 className="mb-2 text-lg font-bold text-white transition-colors group-hover:text-[#facc15]">
          {project.title}
        </h3>

        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-gray-400">
          {project.description}
        </p>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap gap-1.5">
          {project.tech.map((item) => (
            <span
              key={item}
              className="rounded-md border border-gray-700/80 bg-[#0a0a0f]/80 px-2.5 py-1 text-xs font-medium text-gray-300"
            >
              {item}
            </span>
          ))}
        </div>

        <Link
          to={project.path}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#facc15] px-4 py-2.5 text-sm font-semibold text-[#0a0a0f] transition-all duration-200 hover:bg-[#fde047] focus:outline-none focus:ring-2 focus:ring-[#facc15] focus:ring-offset-2 focus:ring-offset-[#111827]"
        >
          <span>Launch App</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
      </div>
    </article>
  );
}
