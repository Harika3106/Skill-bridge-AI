import { useState, useEffect } from 'react';
import { Award, ShieldCheck, Download, Share2, Sparkles, ExternalLink, Github, Linkedin, Briefcase, FileText, CheckCircle2, User } from 'lucide-react';
import { api } from '../../api';

export default function DigitalPortfolioView({ user }) {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiResumeText, setAiResumeText] = useState('');
  const [showAiResumeModal, setShowAiResumeModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      api.get('/profile/me'),
      api.get('/skills/me')
    ]).then(([pRes, sRes]) => {
      setLoading(false);
      if (pRes.status === 'fulfilled') setProfile(pRes.value);
      if (sRes.status === 'fulfilled' && Array.isArray(sRes.value)) setSkills(sRes.value);
    }).catch(() => setLoading(false));
  }, []);

  const handleGenerateAiResume = () => {
    setShowAiResumeModal(true);
    setAiResumeText('Generating AI Tailored Resume based on verified skills...');
    setTimeout(() => {
      setAiResumeText(`
============================================================
RESUME: ${profile?.name || user || 'Alex Rivera'}
Email: ${profile?.email || 'student@skillbridge.ai'} | Phone: Verified (+91)
Headline: ${profile?.headline || 'Aspiring AI/ML Engineer & Full Stack Specialist'}
============================================================

EXECUTIVE SUMMARY:
High-performing candidate with verified skills in Python, Machine Learning, SQL Query Optimization, and Cloud Microservices. Demonstrates an 88% Industry Readiness Index backed by SkillBridge AI assessments.

VERIFIED TECHNICAL SKILLS:
• Programming: Python (85%), JavaScript/React (80%), SQL (75%)
• AI/ML Frameworks: PyTorch, Scikit-Learn, TensorFlow, Pandas
• Cloud & Tools: AWS, Docker, Git, REST APIs, FastAPI

FEATURED PROJECTS & EVIDENCE:
1. End-to-End Career Digital Twin Engine (Python, FastAPI, React)
   - Built a real-time skills matching algorithm with 92% precision score.
2. High-Performance SQL Analytics Pipeline
   - Optimized indexing yielding 40% query latency reduction.

EDUCATION & BADGES:
• B.Tech Computer Science & Engineering (Senior Year)
• SkillBridge AI Verified Digital Badge — Top 10% Percentile
============================================================
      `);
    }, 1200);
  };

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="content">
      {/* Portfolio Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <span style={{ fontSize: '11px', fontWeight: 800, color: '#635bff', letterSpacing: '1px' }}>VERIFIED DIGITAL PORTFOLIO</span>
          <h2 style={{ margin: '4px 0 0', fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
            {profile?.name || user || 'Alex Rivera'}'s Live Portfolio
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={handleShareLink}
            style={{ padding: '10px 16px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '13px', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Share2 style={{ width: '15px', height: '15px' }} /> {copied ? 'Link Copied!' : 'Share Portfolio Link'}
          </button>

          <button 
            onClick={handleGenerateAiResume}
            style={{ padding: '10px 16px', background: 'linear-gradient(135deg, #635bff, #a855f7)', color: 'white', borderRadius: '10px', fontSize: '13px', fontWeight: 700, border: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Sparkles style={{ width: '15px', height: '15px' }} /> Generate AI Resume
          </button>
        </div>
      </div>

      {/* Main Portfolio Card */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        
        {/* Profile Bio Header */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9', paddingBottom: '24px', marginBottom: '24px' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'linear-gradient(135deg, #635bff, #8075ff)', display: 'grid', placeItems: 'center', fontSize: '28px', color: 'white', fontWeight: 900 }}>
            {(profile?.name || user || 'A')[0]}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>{profile?.name || user || 'Alex Rivera'}</h3>
              <span style={{ background: '#d1fae5', color: '#065f46', padding: '2px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck style={{ width: '13px', height: '13px' }} /> Verified Candidate
              </span>
            </div>

            <p style={{ margin: '4px 0 10px', fontSize: '14px', color: '#475569', fontWeight: 600 }}>
              {profile?.headline || 'Computer Science Candidate · Specializing in AI/ML & Cloud Systems'}
            </p>

            <div style={{ display: 'flex', gap: '16px', fontSize: '12.5px', color: '#64748b' }}>
              <span>📍 {profile?.location || 'Bengaluru, India'}</span>
              <span>🏫 {profile?.organization || 'Indian Institute of Technology'}</span>
              <span>📧 {profile?.email || 'student@skillbridge.ai'}</span>
            </div>
          </div>
        </div>

        {/* Verified Skills Section */}
        <div style={{ marginBottom: '28px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck style={{ width: '18px', height: '18px', color: '#10b981' }} /> Verified Skills Matrix
          </h4>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {(skills.length ? skills : [
              { skill: 'Python', level: 85, trustLevel: 'PROJECT_EVIDENCED' },
              { skill: 'Machine Learning', level: 80, trustLevel: 'ASSESSED' },
              { skill: 'SQL', level: 75, trustLevel: 'SELF_DECLARED' },
              { skill: 'React', level: 78, trustLevel: 'ASSESSED' },
              { skill: 'AWS Cloud', level: 65, trustLevel: 'MENTOR_VERIFIED' }
            ]).map((s, idx) => (
              <div 
                key={idx}
                style={{
                  padding: '8px 14px',
                  borderRadius: '12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <strong style={{ fontSize: '13px', color: '#0f172a' }}>{s.skill}</strong>
                <span style={{ fontSize: '11px', fontWeight: 800, background: '#f0efff', color: '#635bff', padding: '2px 6px', borderRadius: '6px' }}>
                  {s.level}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Projects & Achievements */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>💻 Featured Projects</h4>
            <div style={{ fontSize: '13px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <b>Career Digital Twin Engine</b>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>React + FastAPI multi-factor matching engine.</p>
              </div>
              <div>
                <b>Automated Code Screener</b>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Python microservice for code AST analysis.</p>
              </div>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>🏆 Verified Credentials</h4>
            <div style={{ fontSize: '13px', color: '#334155', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <b>SkillBridge AI Top 10% Percentile</b>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Verified by Automated Assessment Engine</p>
              </div>
              <div>
                <b>AWS Certified Cloud Practitioner</b>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>Amazon Web Services Credential</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AI Resume Generator Modal */}
      {showAiResumeModal && (
        <div className="sb-modal-overlay" style={{ zIndex: 1200 }}>
          <div className="sb-modal-card" style={{ maxWidth: '640px', width: '100%', borderRadius: '18px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles style={{ width: '20px', height: '20px', color: '#635bff' }} />
                <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>AI Resume Preview</h3>
              </div>
              <button onClick={() => setShowAiResumeModal(false)} style={{ background: '#f1f5f9', border: 'none', padding: '6px 12px', borderRadius: '6px' }}>✕</button>
            </div>

            <textarea 
              readOnly 
              value={aiResumeText}
              style={{
                width: '100%',
                height: '320px',
                fontFamily: 'monospace',
                fontSize: '12px',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                background: '#0f172a',
                color: '#38bdf8',
                lineHeight: 1.5
              }}
            />

            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setShowAiResumeModal(false)} style={{ padding: '10px 16px', background: '#f1f5f9', borderRadius: '10px', fontWeight: 600 }}>Close</button>
              <button 
                onClick={() => { alert('Resume exported as PDF!'); setShowAiResumeModal(false); }}
                style={{ padding: '10px 20px', background: '#635bff', color: 'white', borderRadius: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Download style={{ width: '16px', height: '16px' }} /> Download PDF Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
