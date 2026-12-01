import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';

/**
 * Rules Page
 * Minimal obsidian community boundaries
 */
function Rules() {
  const navigate = useNavigate();

  const rules = [
    {
      number: '01',
      title: 'No Sexual Content',
      description: 'Keep every space clean.'
    },
    {
      number: '02',
      title: 'No Harassment',
      description: 'No threats, bullying, or doxxing.'
    },
    {
      number: '03',
      title: 'No Self-Harm Promotion',
      description: 'Express pain, never methods.'
    },
    {
      number: '04',
      title: 'No Politics',
      description: 'Personal reflection, not debate.'
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-transparent text-white relative" style={{ fontFamily: 'var(--font-body)' }}>
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 50% 20%, rgba(217, 119, 87, 0.03) 0%, transparent 60%)',
            zIndex: 1,
          }}
        />

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 relative z-10">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-[10px] uppercase tracking-[0.2em] transition-colors inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 text-white/55 hover:text-white/90 hover:border-white/25 cursor-pointer"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <h1
            className="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase mb-5"
            style={{
              color: '#F5EFE9',
              fontFamily: 'var(--font-heading)',
            }}
          >
            Rules
          </h1>

          <div
            className="rounded-xl divide-y divide-white/[0.06]"
            style={{
              background: 'rgba(12, 12, 18, 0.84)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            {rules.map((rule) => (
              <div key={rule.number} className="flex items-center gap-4 px-5 py-4">
                <span
                  className="text-[11px] font-bold tracking-[0.16em] tabular-nums flex-shrink-0"
                  style={{ color: '#D97757' }}
                >
                  {rule.number}
                </span>
                <div className="min-w-0">
                  <h2
                    className="text-xs sm:text-sm font-semibold tracking-wide text-[#F5EFE9]"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {rule.title}
                  </h2>
                  <p className="text-[11px] text-[#928B91] mt-0.5">
                    {rule.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
  
  export default Rules;
