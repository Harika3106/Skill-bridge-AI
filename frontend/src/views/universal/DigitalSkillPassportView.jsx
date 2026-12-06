import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Award, Printer, Share2, CheckCircle2,
  TrendingUp, RefreshCw, Briefcase, ChevronRight, ExternalLink
} from 'lucide-react';
import { skillPassportApi } from '../../api';

export default function DigitalSkillPassportView() {
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPassport();
  }, []);

  const loadPassport = async () => {
    setLoading(true);
    try {
      const p = await skillPassportApi.get();
      setPassport(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto' }} />
        <div>Retrieving Cryptographic Digital Skill Passport...</div>
      </div>
    );
  }

  if (!passport) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <div>No Digital Skill Passport generated yet. Upload your resume and take an assessment to generate your report.</div>
      </div>
    );
  }

  return (
    <div className="view-container">
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase' }}>
            OFFICIAL VERIFICATION ARTIFACT
          </span>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0B1F3A', margin: '2px 0 0 0' }}>
            Digital Skill Passport & Competency Report
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handlePrint}
            style={{
              padding: '10px 18px',
              background: '#0B1F3A',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Printer style={{ width: '16px', height: '16px' }} />
            <span>Print Verification Report</span>
          </button>
        </div>
      </div>

      {/* Passport Document Container */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        border: '2px solid #e2e8f0',
        padding: '36px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
        position: 'relative'
      }}>
        {/* Document Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          borderBottom: '2px solid #0B1F3A',
          paddingBottom: '24px',
          marginBottom: '28px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <div style={{
                background: '#0B1F3A',
                color: 'white',
                fontWeight: 900,
                fontSize: '18px',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                SB
              </div>
              <div>
                <span style={{ fontSize: '20px', fontWeight: 900, color: '#0B1F3A', letterSpacing: '-0.5px' }}>
                  SKILLBRIDGE AI
                </span>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '1px' }}>
                  UNIVERSAL ENGINEERING VERIFICATION PLATFORM
                </div>
              </div>
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
              Verification Report ID: <b style={{ color: '#0B1F3A' }}>{passport.reportId}</b>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{
              background: '#dcfce7',
              color: '#166534',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <ShieldCheck style={{ width: '15px', height: '15px' }} />
              VERIFIED REPORT
            </span>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px', fontFamily: 'monospace' }}>
              Security Hash: {passport.securityHash}
            </div>
          </div>
        </div>

        {/* Candidate Profile Details */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          background: '#f8fafc',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '28px'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>CANDIDATE NAME</div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', marginTop: '2px' }}>
              {passport.candidateName}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>FACULTY / BRANCH</div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#2563EB', marginTop: '2px' }}>
              {passport.branchName} ({passport.branchCode})
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>INSTITUTION</div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155', marginTop: '2px' }}>
              {passport.college || 'Engineering Faculty'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>OVERALL READINESS</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#10B981', marginTop: '2px' }}>
              {passport.overallReadinessScore}% • {passport.competencyTier}
            </div>
          </div>
        </div>

        {/* Verified Skills Mastery Table */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', marginBottom: '14px' }}>
            Demonstrated Multi-Dimensional Competency Breakdown
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: '#0B1F3A', color: 'white' }}>
                  <th style={{ padding: '10px 12px' }}>SKILL</th>
                  <th style={{ padding: '10px 12px' }}>CATEGORY</th>
                  <th style={{ padding: '10px 12px' }}>INITIAL</th>
                  <th style={{ padding: '10px 12px' }}>VERIFIED</th>
                  <th style={{ padding: '10px 12px' }}>GROWTH</th>
                  <th style={{ padding: '10px 12px' }}>KNOWLEDGE</th>
                  <th style={{ padding: '10px 12px' }}>PRACTICAL</th>
                  <th style={{ padding: '10px 12px' }}>PROBLEM SOLVING</th>
                  <th style={{ padding: '10px 12px' }}>LEVEL</th>
                </tr>
              </thead>
              <tbody>
                {passport.masteryMatrix.map((m, idx) => (
                  <tr key={m.skill} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e293b' }}>{m.skill}</td>
                    <td style={{ padding: '10px 12px', color: '#64748B' }}>{m.category}</td>
                    <td style={{ padding: '10px 12px', color: '#64748B' }}>{Math.round(m.initialScore)}%</td>
                    <td style={{ padding: '10px 12px', fontWeight: 800, color: '#2563EB' }}>{Math.round(m.currentScore)}%</td>
                    <td style={{ padding: '10px 12px', color: '#10B981', fontWeight: 700 }}>+{Math.round(m.growthPercent)}%</td>
                    <td style={{ padding: '10px 12px' }}>{Math.round(m.knowledgeScore)}%</td>
                    <td style={{ padding: '10px 12px' }}>{Math.round(m.practicalScore)}%</td>
                    <td style={{ padding: '10px 12px' }}>{Math.round(m.problemSolvingScore)}%</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 800,
                        background: m.masteryLevel === 'Expert' ? '#dcfce7' : '#e0f2fe',
                        color: m.masteryLevel === 'Expert' ? '#166534' : '#0369a1'
                      }}>
                        {m.masteryLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cross-Branch Career Match Telemetry */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', marginBottom: '14px' }}>
            Universal Career Readiness & Industry Alignment
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {passport.topCareerMatches?.map((c) => (
              <div key={c.roleTitle} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <span style={{ fontSize: '11px', background: '#dbeafe', color: '#1e40af', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                      {c.domain}
                    </span>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#0B1F3A', margin: '6px 0 2px 0' }}>{c.roleTitle}</h4>
                  </div>
                  <span style={{ fontSize: '18px', fontWeight: 900, color: '#2563EB' }}>
                    {c.matchPercentage}%
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                  Salary Index: <b>{c.medianSalaryRange}</b> • Demand: <b>{c.marketDemandIndex}</b>
                </div>

                <div style={{ fontSize: '11px', color: '#166534', marginBottom: '4px' }}>
                  ✓ Verified: {c.verifiedMatchedSkills.join(', ') || 'Foundational competencies'}
                </div>

                {c.developmentGaps.length > 0 && (
                  <div style={{ fontSize: '11px', color: '#92400e' }}>
                    ⚡ Focus Gaps: {c.developmentGaps.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Platform Legal & Algorithmic Notice */}
        <div style={{
          borderTop: '1px solid #e2e8f0',
          paddingTop: '16px',
          fontSize: '11px',
          color: '#64748B',
          lineHeight: 1.5,
          fontStyle: 'italic'
        }}>
          <b>Platform Notice:</b> {passport.platformNotice} This verification report is generated by SkillBridge AI based on empirical test case executions, non-repeating problem sets, and technical interview evaluations. It does not falsely claim government or accreditation endorsement.
        </div>
      </div>
    </div>
  );
}
