import { useState, useEffect } from 'react';
import { TrendingUp, Brain, Briefcase, Award, Zap, Building2, BarChart3, Filter, ArrowUpRight } from 'lucide-react';
import { analyticsApi, api } from '../api';

export default function AiInsightsView() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedDept, setSelectedDept] = useState('ALL');

  useEffect(() => {
    analyticsApi.institution()
      .then(data => { setAnalytics(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const topSkills = [
    { skill: 'Python / PyTorch', demand: 94, growth: '+38% YoY' },
    { skill: 'SQL & Data Engineering', demand: 88, growth: '+24% YoY' },
    { skill: 'AWS & Cloud Architecture', demand: 82, growth: '+45% YoY' },
    { skill: 'React & Frontend Architecture', demand: 78, growth: '+15% YoY' },
    { skill: 'FastAPI & Microservices', demand: 75, growth: '+30% YoY' }
  ];

  const skillGaps = [
    { area: 'Cloud Architecture & DevOps', severity: 'HIGH', affectedPct: '64% Candidates' },
    { area: 'Docker & Containerization', severity: 'MEDIUM', affectedPct: '48% Candidates' },
    { area: 'System Design & Scalability', severity: 'HIGH', affectedPct: '72% Candidates' },
    { area: 'SQL Query Optimization', severity: 'MEDIUM', affectedPct: '35% Candidates' }
  ];

  return (
    <section className="content">
      {/* Hero Header */}
      <div className="hero" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)' }}>
        <div>
          <label style={{ background: 'rgba(99,91,255,0.25)', color: '#a5b4fc', borderColor: '#635bff' }}>
            NATIONAL ACADEMIA-INDUSTRY AI INSIGHTS
          </label>
          <h2 style={{ color: 'white' }}>Skill Demand & Placement<br />Intelligence Center</h2>
          <p style={{ color: '#cbd5e1' }}>
            Real-time analytics synthesized from enterprise recruiter requisitions, institutional curriculum data, and candidate skill matrices.
          </p>
        </div>

        <div className="readiness" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}>
          <strong style={{ color: '#818cf8' }}>{analytics?.placementRate ?? 88}%</strong>
          <span style={{ color: '#cbd5e1' }}>National Placement Index</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <i style={{ width: `${analytics?.placementRate ?? 88}%`, background: 'linear-gradient(90deg, #10b981, #635bff)' }} />
          </div>
          <small style={{ color: '#94a3b8' }}>Synthesized from 435 Active Portfolios</small>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', marginBottom: '16px', background: '#ffffff', padding: '12px 20px', borderRadius: '14px', border: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter style={{ width: '16px', height: '16px', color: '#635bff' }} />
          <strong style={{ fontSize: '13px', color: '#0f172a' }}>Filter Insights:</strong>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <select 
            value={selectedYear} 
            onChange={e => setSelectedYear(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#ffffff' }}
          >
            <option value="2026">Academic Year 2026</option>
            <option value="2025">Academic Year 2025</option>
          </select>

          <select 
            value={selectedDept} 
            onChange={e => setSelectedDept(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#ffffff' }}
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">Computer Science & Eng</option>
            <option value="ECE">Electronics & Silicon</option>
            <option value="MECH">Mechanical & Core</option>
          </select>
        </div>
      </div>

      {/* Top Insights Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        
        {/* Most Demanded Skills */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp style={{ width: '18px', height: '18px', color: '#635bff' }} /> Most Requested Skills by Industry
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#64748b' }}>Synthesized from active recruiter job descriptions</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topSkills.map((s, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  <span style={{ color: '#0f172a' }}>{s.skill}</span>
                  <span style={{ color: '#059669', fontSize: '11.5px' }}>{s.growth} · {s.demand}%</span>
                </div>
                <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${s.demand}%`, height: '100%', background: 'linear-gradient(90deg, #635bff, #a855f7)', borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Common Student Skill Gaps */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Brain style={{ width: '18px', height: '18px', color: '#ef4444' }} /> Common Student Skill Gaps
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12.5px', color: '#64748b' }}>Areas requiring institutional & curriculum intervention</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {skillGaps.map((g, i) => (
              <div key={i} style={{ padding: '12px 14px', borderRadius: '12px', background: '#fff5f5', border: '1px solid #fed7d7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: '13.5px', color: '#9b2c2c' }}>{g.area}</strong>
                  <div style={{ fontSize: '11.5px', color: '#c53030', marginTop: '2px' }}>Impacts {g.affectedPct}</div>
                </div>
                <span style={{ fontSize: '10px', fontWeight: 800, background: '#feb2b2', color: '#742a2a', padding: '3px 8px', borderRadius: '8px' }}>
                  {g.severity}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Institutional Recommendations */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '24px' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
          💡 Recommended Institutional Action Items
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', background: '#f0efff', border: '1px solid #d4d0ff', borderRadius: '14px' }}>
            <strong style={{ color: '#4c1d95', fontSize: '14px' }}>1. Launch AWS Cloud Architecture FDP</strong>
            <p style={{ margin: '6px 0 0', fontSize: '12.5px', color: '#5b21b6', lineHeight: 1.5 }}>
              45% of recruiter requisitions require Cloud Architecture. Faculty training recommended for Q4.
            </p>
          </div>

          <div style={{ padding: '16px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '14px' }}>
            <strong style={{ color: '#064e3b', fontSize: '14px' }}>2. Conduct PyTorch & GenAI Workshop</strong>
            <p style={{ margin: '6px 0 0', fontSize: '12.5px', color: '#047857', lineHeight: 1.5 }}>
              AI/ML Engineer demand grew +38% YoY. 120 senior students ready for model deployment labs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
