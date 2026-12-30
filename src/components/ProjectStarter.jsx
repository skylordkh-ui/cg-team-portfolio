import { projects } from '../data/projects';

export default function ProjectStarter({ projectId }) {
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 py-16 text-gray-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-8 shadow-2xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3.5 py-1 text-xs font-semibold text-[#facc15]">
              {project.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {project.status}
            </span>
          </div>

          <h1 className="mb-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {project.title}
          </h1>

          <p className="mb-8 text-base leading-relaxed text-gray-400">
            {project.description}
          </p>

          <div className="mb-8">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#facc15]">
              Planned Features
            </h2>
            <ul className="space-y-3">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 rounded-xl border border-gray-800/90 bg-[#0a0a0f]/70 px-4 py-3 text-sm text-gray-300"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#facc15]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              Tech Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-gray-700/80 bg-[#0a0a0f] px-3 py-1.5 text-xs font-medium text-gray-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
