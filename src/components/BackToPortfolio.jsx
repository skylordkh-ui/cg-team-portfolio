import { Link } from 'react-router-dom';

export default function BackToPortfolio() {
  return (
    <Link
      to="/"
      className="fixed bottom-6 left-6 z-50 inline-flex items-center gap-2 rounded-full border border-[#facc15]/40 bg-[#111827]/95 px-4 py-2.5 text-sm font-semibold text-[#facc15] shadow-lg shadow-black/50 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#facc15] hover:bg-[#facc15] hover:text-[#0a0a0f] focus:outline-none focus:ring-2 focus:ring-[#facc15]"
    >
      <span aria-hidden="true">&larr;</span>
      <span>Back to CG Team</span>
    </Link>
  );
}
