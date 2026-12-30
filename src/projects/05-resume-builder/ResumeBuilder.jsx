import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cg_resume_builder_v1';

const INITIAL_RESUME = {
  fullName: 'Alex Morgan',
  jobTitle: 'Front-End Developer',
  email: 'alex.morgan@email.com',
  phone: '(555) 123-4567',
  location: 'San Francisco, CA',
  website: 'github.com/alexmorgan',
  photo: '',
  summary:
    'Front-end developer with 3+ years of experience building fast, accessible React applications and clean user interfaces.',
  experience: [
    {
      id: 'exp1',
      role: 'Front-End Developer',
      company: 'PixelCraft Studio',
      period: '2024 - Present',
      details: 'Built responsive React dashboards and improved page load speed by 35%.',
    },
    {
      id: 'exp2',
      role: 'Junior Web Developer',
      company: 'BrightWeb Agency',
      period: '2022 - 2024',
      details: 'Created reusable UI components with Tailwind CSS and collaborated with designers.',
    },
  ],
  education: [
    {
      id: 'edu1',
      degree: 'B.S. in Computer Science',
      school: 'State University',
      year: '2022',
    },
  ],
  skills: ['React', 'JavaScript', 'Tailwind CSS', 'Git', 'REST APIs'],
};

export default function ResumeBuilder() {
  const [resume, setResume] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_RESUME;
  });

  const [template, setTemplate] = useState('modern'); // 'modern' | 'classic'
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // ignore
    }
  }, [resume]);

  const updateField = (field, value) => {
    setResume((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('photo', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Experience helpers
  const addExperience = () => {
    setResume((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          role: 'New Role',
          company: 'Company Name',
          period: '2025 - Present',
          details: 'Describe what you built or achieved.',
        },
      ],
    }));
  };

  const updateExperience = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeExperience = (id) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  // Education helpers
  const addEducation = () => {
    setResume((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: 'Degree / Certificate',
          school: 'School Name',
          year: '2025',
        },
      ],
    }));
  };

  const updateEducation = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeEducation = (id) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  // Skills helpers
  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = skillInput.trim();
    if (!trimmed || resume.skills.includes(trimmed)) return;
    setResume((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] px-4 pb-24 pt-10 text-gray-100 sm:px-6 lg:px-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header (hidden when printing) */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#facc15]/30 bg-[#facc15]/10 px-3 py-1 text-xs font-semibold text-[#facc15]">
              Project #05 &bull; Productivity
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Live Resume Builder
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Fill in your details on the left, see your resume update live on the right.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl bg-[#111827] p-1">
              {['modern', 'classic'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTemplate(t)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    template === t
                      ? 'bg-[#facc15] text-[#0a0a0f]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-[#facc15] px-4 py-2 text-xs font-bold text-[#0a0a0f] hover:bg-[#fde047]"
            >
              Print / Save PDF
            </button>

            <button
              type="button"
              onClick={() => setResume(INITIAL_RESUME)}
              className="rounded-xl border border-gray-800 bg-[#111827]/70 px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
            >
              Reset Sample
            </button>
          </div>
        </div>

        {/* Split Screen: Editor + Live Preview */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Editor (hidden when printing) */}
          <div className="space-y-6 lg:col-span-5 print:hidden">
            {/* Basic Info */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
                1. Basic Info
              </h2>
              <div className="flex items-center gap-4">
                {resume.photo ? (
                  <img
                    src={resume.photo}
                    alt="Profile"
                    className="h-14 w-14 rounded-full border border-[#facc15]/50 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-gray-700 bg-[#0a0a0f] text-xs text-gray-500">
                    Photo
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer rounded-xl bg-[#facc15]/15 px-3 py-1.5 text-xs font-semibold text-[#facc15] hover:bg-[#facc15] hover:text-[#0a0a0f]">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {resume.photo && (
                    <button
                      type="button"
                      onClick={() => updateField('photo', '')}
                      className="rounded-xl border border-gray-800 px-3 py-1.5 text-xs text-gray-400 hover:text-rose-400"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={resume.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Full Name"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="text"
                  value={resume.jobTitle}
                  onChange={(e) => updateField('jobTitle', e.target.value)}
                  placeholder="Job Title"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="email"
                  value={resume.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="Email"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="text"
                  value={resume.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="Phone"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="text"
                  value={resume.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="City, Country"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <input
                  type="text"
                  value={resume.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  placeholder="Website or GitHub"
                  className="rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                value={resume.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                placeholder="Short summary about yourself..."
                className="w-full rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
              />
            </section>

            {/* Experience */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
                  2. Work Experience
                </h2>
                <button
                  type="button"
                  onClick={addExperience}
                  className="rounded-lg bg-[#facc15]/15 px-3 py-1 text-xs font-semibold text-[#facc15] hover:bg-[#facc15] hover:text-[#0a0a0f]"
                >
                  + Add Job
                </button>
              </div>

              {resume.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="space-y-2.5 rounded-xl border border-gray-800 bg-[#0a0a0f]/70 p-3.5"
                >
                  <div className="flex justify-between gap-2">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                      placeholder="Role"
                      className="w-full rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-sm font-semibold text-white focus:border-[#facc15] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="text-xs text-gray-500 hover:text-rose-400"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      placeholder="Company"
                      className="rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-xs text-gray-200 focus:border-[#facc15] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) => updateExperience(exp.id, 'period', e.target.value)}
                      placeholder="2023 - Present"
                      className="rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-xs text-gray-200 focus:border-[#facc15] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.details}
                    onChange={(e) => updateExperience(exp.id, 'details', e.target.value)}
                    placeholder="What did you do?"
                    className="w-full rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-xs text-gray-200 focus:border-[#facc15] focus:outline-none"
                  />
                </div>
              ))}
            </section>

            {/* Education */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
                  3. Education
                </h2>
                <button
                  type="button"
                  onClick={addEducation}
                  className="rounded-lg bg-[#facc15]/15 px-3 py-1 text-xs font-semibold text-[#facc15] hover:bg-[#facc15] hover:text-[#0a0a0f]"
                >
                  + Add School
                </button>
              </div>

              {resume.education.map((edu) => (
                <div
                  key={edu.id}
                  className="space-y-2 rounded-xl border border-gray-800 bg-[#0a0a0f]/70 p-3.5"
                >
                  <div className="flex justify-between gap-2">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                      placeholder="Degree"
                      className="w-full rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-sm font-semibold text-white focus:border-[#facc15] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="text-xs text-gray-500 hover:text-rose-400"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={edu.school}
                      onChange={(e) => updateEducation(edu.id, 'school', e.target.value)}
                      placeholder="School"
                      className="rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-xs text-gray-200 focus:border-[#facc15] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) => updateEducation(edu.id, 'year', e.target.value)}
                      placeholder="Year"
                      className="rounded-lg border border-gray-800 bg-[#111827] px-2.5 py-1.5 text-xs text-gray-200 focus:border-[#facc15] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </section>

            {/* Skills */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827]/80 p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#facc15]">
                4. Skills
              </h2>
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add a skill (e.g. TypeScript)"
                  className="flex-1 rounded-xl border border-gray-800 bg-[#0a0a0f] px-3 py-2 text-sm text-white focus:border-[#facc15] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#facc15] px-4 py-2 text-xs font-bold text-[#0a0a0f]"
                >
                  Add
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {resume.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#0a0a0f] px-2.5 py-1 text-xs text-gray-200"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="text-gray-500 hover:text-rose-400"
                      aria-label={`Remove ${skill}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Live Printable Resume Preview */}
          <div className="lg:col-span-7 print:col-span-12">
            <div className="rounded-2xl bg-white p-8 text-gray-900 shadow-2xl sm:p-10 print:rounded-none print:p-0 print:shadow-none">
              {/* Resume Header */}
              <header
                className={
                  template === 'modern'
                    ? 'flex items-center gap-4 border-l-4 border-amber-500 pl-4'
                    : 'border-b border-gray-300 pb-4 text-center'
                }
              >
                {resume.photo && (
                  <img
                    src={resume.photo}
                    alt={resume.fullName || 'Profile'}
                    className={`h-20 w-20 shrink-0 rounded-full object-cover border-2 border-amber-500/40 ${
                      template === 'classic' ? 'mx-auto mb-3' : ''
                    }`}
                  />
                )}
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
                    {resume.fullName || 'Your Name'}
                  </h2>
                  <p className="mt-1 text-base font-semibold text-amber-600">
                    {resume.jobTitle || 'Your Role'}
                  </p>
                  <p className="mt-2 text-xs text-gray-600">
                    {[resume.email, resume.phone, resume.location, resume.website]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                </div>
              </header>

              {/* Summary */}
              {resume.summary && (
                <section className="mt-6">
                  <h3 className="border-b border-gray-200 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Summary
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700">
                    {resume.summary}
                  </p>
                </section>
              )}

              {/* Experience */}
              {resume.experience.length > 0 && (
                <section className="mt-6">
                  <h3 className="border-b border-gray-200 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Experience
                  </h3>
                  <div className="mt-3 space-y-4">
                    {resume.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between">
                          <h4 className="text-sm font-bold text-gray-900">
                            {exp.role}
                          </h4>
                          <span className="text-xs text-gray-500">{exp.period}</span>
                        </div>
                        <p className="text-xs font-semibold text-amber-700">
                          {exp.company}
                        </p>
                        <p className="mt-1 text-sm text-gray-700">{exp.details}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education */}
              {resume.education.length > 0 && (
                <section className="mt-6">
                  <h3 className="border-b border-gray-200 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Education
                  </h3>
                  <div className="mt-3 space-y-2">
                    {resume.education.map((edu) => (
                      <div
                        key={edu.id}
                        className="flex items-baseline justify-between"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">
                            {edu.degree}
                          </h4>
                          <p className="text-xs text-gray-600">{edu.school}</p>
                        </div>
                        <span className="text-xs text-gray-500">{edu.year}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Skills */}
              {resume.skills.length > 0 && (
                <section className="mt-6">
                  <h3 className="border-b border-gray-200 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Skills
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {resume.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
