import React, { useState, useEffect } from 'react';
import {
  Users, Search, Filter, ShieldCheck, Award, Briefcase,
  ChevronRight, RefreshCw, CheckCircle2, Building2
} from 'lucide-react';
import { industryCandidateApi, branchesApi } from '../../api';

export default function IndustryTalentView({ onNavigate }) {
  const [candidates, setCandidates] = useState([]);
  const [branches, setBranches] = useState([]);
  const [filterBranch, setFilterBranch] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [minScore, setMinScore] = useState(50);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBranches();
    searchCandidates();
  }, []);

  const loadBranches = async () => {
    try {
      const bList = await branchesApi.all();
      setBranches(bList || []);
    } catch (e) {
      console.error(e);
    }
  };

  const searchCandidates = async () => {
    setLoading(true);
    try {
      const res = await industryCandidateApi.search({
        branch: filterBranch || null,
        skill: filterSkill || null,
        minimumMasteryLevel: filterLevel || null,
        minimumReadinessScore: minScore ? parseFloat(minScore) : null
      });
      setCandidates(res || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      {/* Top Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0B1F3A 0%, #1e3a8a 100%)',
        borderRadius: '16px',
        padding: '24px 28px',
        color: 'white',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{
            background: 'rgba(20, 184, 166, 0.25)',
            color: '#14B8A6',
            padding: '3px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 800
          }}>
            INDUSTRY TALENT INTELLIGENCE
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Cross-Branch Verified Engineering Pool</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          Verified Engineering Talent Search
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '850px' }}>
          Discover candidates from all engineering disciplines with cryptographically verified competency proofs. Filter by branch, demonstrated skill levels, and automated test scores.
        </p>
      </div>

      {/* Multi-Criteria Filter Bar */}
      <div style={{
        background: 'white',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        padding: '20px',
        marginBottom: '24px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          {/* Branch Filter */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Engineering Branch
            </label>
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', background: 'white' }}
            >
              <option value="">All Branches</option>
              {branches.map(b => (
                <option key={b.code} value={b.code}>{b.code} – {b.name}</option>
              ))}
            </select>
          </div>

          {/* Skill Filter */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Verified Skill
            </label>
            <input
              type="text"
              placeholder="e.g. Python, AutoCAD, SQL, PLC"
              value={filterSkill}
              onChange={(e) => setFilterSkill(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
            />
          </div>

          {/* Mastery Level */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Min Mastery Level
            </label>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', background: 'white' }}
            >
              <option value="">Any Level</option>
              <option value="Expert">Expert (85%+)</option>
              <option value="Advanced">Advanced (70%+)</option>
              <option value="Intermediate">Intermediate (50%+)</option>
            </select>
          </div>

          {/* Min Readiness Score */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Min Readiness Score: {minScore}%
            </label>
            <input
              type="range"
              min="30"
              max="95"
              step="5"
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
              style={{ width: '100%', accentColor: '#2563EB', marginTop: '6px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            onClick={() => { setFilterBranch(''); setFilterSkill(''); setFilterLevel(''); setMinScore(50); searchCandidates(); }}
            style={{ padding: '8px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >
            Reset Filters
          </button>
          <button
            onClick={searchCandidates}
            style={{ padding: '8px 20px', background: '#2563EB', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Search style={{ width: '14px', height: '14px' }} />
            <span>Search Verified Candidates</span>
          </button>
        </div>
      </div>

      {/* Candidate List */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
          <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto' }} />
          <div>Querying verified candidate pool...</div>
        </div>
      ) : candidates.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', padding: '36px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <Users style={{ width: '40px', height: '40px', color: '#94a3b8', margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>No Candidates Found Matching Filter</h3>
          <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '6px auto 0 auto' }}>
            Try broadening your search criteria or lowering the minimum readiness threshold.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {candidates.map((c) => (
            <div
              key={c.candidateId}
              style={{
                background: 'white',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '20px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', margin: 0 }}>
                      {c.name}
                    </h3>
                    <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: 700, marginTop: '2px' }}>
                      Branch: {c.branch}
                    </div>
                  </div>

                  <span style={{
                    background: '#dcfce7',
                    color: '#166534',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 800
                  }}>
                    {Math.round(c.readinessScore)}% READINESS
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '14px' }}>
                  {c.college || 'Engineering Institute'} • {c.totalVerifiedCount} Verified Badges
                </div>

                {/* Top Skills Badges */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                  {c.topVerifiedSkills?.map((s) => (
                    <span
                      key={s.skill}
                      style={{
                        background: '#f1f5f9',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#334155'
                      }}
                    >
                      {s.skill} ({Math.round(s.score)}%)
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace' }}>
                  ID: {c.reportId}
                </span>

                <button
                  onClick={() => onNavigate && onNavigate('skill-passport')}
                  style={{
                    padding: '6px 12px',
                    background: '#0B1F3A',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <ShieldCheck style={{ width: '13px', height: '13px' }} />
                  <span>Inspect Passport</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
