import { useState, useMemo } from 'react';
import Navbar from '../components/Navbar';
import ProjectCard from '../components/ProjectCard';
import { CATEGORIES, projects } from '../data/projects';

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'All' || project.category === activeCategory;
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.tech.some((t) => t.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-gray-800/80 bg-gradient-to-b from-[#111827]/70 via-[#0a0a0f] to-[#0a0a0f] py-20 sm:py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#facc15]/10 blur-3xl"
          />
          <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#facc15]">
              <span>10-Project React Front-End Suite</span>
            </div>

            <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              CG <span className="text-[#facc15]">Team</span>
            </h1>

            <p className="mx-auto mb-10 max-w-xl text-base text-gray-400 sm:text-lg">
              10 React + Tailwind mini-apps: productivity, APIs, and games.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={scrollToProjects}
                className="inline-flex items-center gap-2 rounded-xl bg-[#facc15] px-6 py-3.5 text-sm font-bold text-[#0a0a0f] shadow-lg shadow-[#facc15]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#fde047] focus:outline-none focus:ring-2 focus:ring-[#facc15] focus:ring-offset-2 focus:ring-offset-[#0a0a0f]"
              >
                <span>Browse Projects</span>
                <span aria-hidden="true">&darr;</span>
              </button>
              <a
                href="#about"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-700 bg-[#111827]/80 px-6 py-3.5 text-sm font-semibold text-gray-200 transition-colors hover:border-[#facc15]/50 hover:text-[#facc15]"
              >
                Explore Tech Stack
              </a>
            </div>
          </div>
        </section>

        {/* Projects Grid Section */}
        <section id="projects" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Project categories"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#facc15] ${
                      isActive
                        ? 'bg-[#facc15] text-[#0a0a0f] shadow-md shadow-[#facc15]/20'
                        : 'border border-gray-800 bg-[#111827]/70 text-gray-300 hover:border-[#facc15]/40 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or tech..."
                aria-label="Search projects by name or tech stack"
                className="w-full rounded-xl border border-gray-800 bg-[#111827]/80 py-2.5 pl-4 pr-10 text-sm text-gray-100 placeholder-gray-500 transition-colors focus:border-[#facc15] focus:outline-none focus:ring-1 focus:ring-[#facc15]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400 hover:text-[#facc15]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* 3-Column Grid */}
          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-800 bg-[#111827]/40 py-16 text-center">
              <p className="mb-2 text-base font-semibold text-gray-300">
                No matching projects found
              </p>
              <p className="mb-6 text-sm text-gray-500">
                Try clearing your search or switching category tabs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="rounded-xl bg-[#facc15] px-4 py-2 text-sm font-semibold text-[#0a0a0f] hover:bg-[#fde047]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Stack Summary */}
        <section
          id="about"
          className="border-t border-gray-800/80 bg-[#111827]/40 py-12"
        >
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
            <div>
              <h2 className="text-lg font-bold text-white">
                Tech Stack
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                React, Vite, React Router, Tailwind CSS.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {['React 19', 'Vite', 'React Router', 'Tailwind CSS'].map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-gray-700/80 bg-[#0a0a0f] px-3 py-1.5 text-xs font-medium text-gray-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/80 bg-[#0a0a0f] py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          CG Team &mdash; React Front-End Project Suite
        </div>
      </footer>
    </div>
  );
}
