import React, { useState, useEffect } from 'react';
import {
  Award, ShieldCheck, TrendingUp, Sparkles, RefreshCw,
  BarChart3, Brain, ArrowRight, Layers, CheckCircle2
} from 'lucide-react';
import { skillMasteryApi } from '../../api';

export default function SkillMasteryMatrixView({ onNavigate }) {
  const [matrixData, setMatrixData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatrix();
  }, []);

  const loadMatrix = async () => {
    setLoading(true);
    try {
      const res = await skillMasteryApi.matrix();
      setMatrixData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Helper to render dynamic SVG Competency Radar
  const renderRadarChart = (points) => {
    if (!points || points.length < 3) {
      return (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
          Need at least 3 verified skills to construct the Competency Radar.
        </div>
      );
    }

    const size = 320;
    const center = size / 2;
    const radius = 110;
    const total = points.length;

    // Helper to calculate polygon coordinates
    const getCoordinates = (value, index) => {
      const angle = (Math.PI * 2 / total) * index - Math.PI / 2;
      const r = (value / 100) * radius;
      return {
        x: center + r * Math.cos(angle),
        y: center + r * Math.sin(angle)
      };
    };

    const beforeCoords = points.map((p, i) => getCoordinates(p.beforeScore, i));
    const afterCoords = points.map((p, i) => getCoordinates(p.afterScore, i));

    const beforePolygon = beforeCoords.map(c => `${c.x},${c.y}`).join(' ');
    const afterPolygon = afterCoords.map(c => `${c.x},${c.y}`).join(' ');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <svg width={size} height={size} style={{ overflow: 'visible' }}>
          {/* Background Concentric Circles */}
          {[0.25, 0.5, 0.75, 1.0].map((level, idx) => (
            <circle
              key={idx}
              cx={center}
              cy={center}
              r={radius * level}
              fill="none"
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          ))}

          {/* Radial Axis Lines */}
          {points.map((p, i) => {
            const axisEnd = getCoordinates(100, i);
            const labelPos = getCoordinates(118, i);
            return (
              <g key={i}>
                <line
                  x1={center}
                  y1={center}
                  x2={axisEnd.x}
                  y2={axisEnd.y}
                  stroke="#cbd5e1"
                  strokeWidth="1"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="11"
                  fontWeight="700"
                  fill="#334155"
                >
                  {p.skill}
                </text>
              </g>
            );
          })}

          {/* Before Training Polygon (Amber/Slate) */}
          <polygon
            points={beforePolygon}
            fill="rgba(245, 158, 11, 0.2)"
            stroke="#F59E0B"
            strokeWidth="2"
          />

          {/* After Training Polygon (Blue/Emerald) */}
          <polygon
            points={afterPolygon}
            fill="rgba(37, 99, 235, 0.3)"
            stroke="#2563EB"
            strokeWidth="2.5"
          />

          {/* Points */}
          {afterCoords.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r="4" fill="#2563EB" stroke="white" strokeWidth="1.5" />
          ))}
        </svg>

        {/* Radar Legend */}
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', fontSize: '12px', fontWeight: 700 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', background: '#F59E0B', borderRadius: '3px' }} />
            <span style={{ color: '#64748B' }}>Before Training</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', background: '#2563EB', borderRadius: '3px' }} />
            <span style={{ color: '#0B1F3A' }}>Current / Post-Training</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="view-container">
      {/* Banner */}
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
            VERIFIED COMPETENCY TELEMETRY
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Multi-Dimensional Evidence Matrix</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
              Full Skill Mastery Matrix & Dynamic Competency Radar
            </h1>
            <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '750px' }}>
              Quantitative breakdown across Knowledge, Practical Execution, Problem Solving, Coding, and Consistency. Calculated dynamically from real assessments.
            </p>
          </div>

          <button
            onClick={() => onNavigate && onNavigate('reassessment')}
            style={{
              padding: '12px 20px',
              background: '#10B981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Sparkles style={{ width: '16px', height: '16px' }} />
            <span>Launch Re-Assessment</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
          <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto' }} />
          <div>Computing real skill telemetry and mastery indices...</div>
        </div>
      ) : !matrixData || matrixData.skills.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', padding: '36px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <BarChart3 style={{ width: '40px', height: '40px', color: '#94a3b8', margin: '0 auto 12px auto' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>No Assessment Data Available</h3>
          <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '6px auto 16px auto' }}>
            Complete an engineering assessment to calculate your multi-dimensional skill mastery matrix.
          </p>
          <button
            onClick={() => onNavigate && onNavigate('universal-assessment')}
            style={{ padding: '10px 20px', background: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
          >
            Start Assessment
          </button>
        </div>
      ) : (
        <>
          {/* Summary Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>OVERALL COMPETENCY AVG</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
                {Math.round(matrixData.overallCompetencyAverage)}%
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>AVERAGE SKILL GROWTH</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#10B981', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp style={{ width: '20px', height: '20px' }} />
                +{Math.round(matrixData.averageGrowth)}%
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>EXPERT / ADVANCED BADGES</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#0B1F3A', marginTop: '4px' }}>
                {matrixData.verifiedExpertCount + matrixData.verifiedAdvancedCount} / {matrixData.totalSkillsTracked}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginBottom: '24px' }}>
            {/* Visual Skill Radar */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', marginBottom: '20px' }}>
                Visual Competency Radar (Before vs After Training)
              </h3>
              {renderRadarChart(matrixData.radarPoints)}
            </div>

            {/* Quick Passport Snapshot */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0B1F3A', marginBottom: '12px' }}>
                  Digital Skill Passport Status
                </h3>
                <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                  Your competencies are evaluated against engineering industry benchmarks. All verified skills are bundled into your Digital Skill Passport with a cryptographic verification hash.
                </p>

                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', marginTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>CANDIDATE:</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0B1F3A' }}>{matrixData.candidateName}</div>
                  <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: 700, marginTop: '2px' }}>Branch: {matrixData.branch}</div>
                </div>
              </div>

              <button
                onClick={() => onNavigate && onNavigate('skill-passport')}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#0B1F3A',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '16px'
                }}
              >
                <ShieldCheck style={{ width: '16px', height: '16px', color: '#10B981' }} />
                <span>View Full Digital Skill Passport</span>
              </button>
            </div>
          </div>

          {/* Detailed Skill Mastery Matrix Table */}
          <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0B1F3A', marginBottom: '16px' }}>
              Multi-Dimensional Competency Matrix
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>SKILL</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>KNOWLEDGE</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>PRACTICAL</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>PROBLEM SOLVING</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>CODING / IMPL</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>CONSISTENCY</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>OVERALL SCORE</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>MASTERY LEVEL</th>
                  </tr>
                </thead>
                <tbody>
                  {matrixData.skills.map((s) => (
                    <tr key={s.skill} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 700, color: '#1e293b' }}>
                        {s.skill}
                      </td>
                      <td style={{ padding: '12px 14px', color: '#334155' }}>{Math.round(s.knowledgeScore)}%</td>
                      <td style={{ padding: '12px 14px', color: '#334155' }}>{Math.round(s.practicalScore)}%</td>
                      <td style={{ padding: '12px 14px', color: '#334155' }}>{Math.round(s.problemSolvingScore)}%</td>
                      <td style={{ padding: '12px 14px', color: '#334155' }}>{Math.round(s.codingScore)}%</td>
                      <td style={{ padding: '12px 14px', color: '#334155' }}>{Math.round(s.consistencyScore)}%</td>
                      <td style={{ padding: '12px 14px', fontWeight: 800, color: '#2563EB' }}>
                        {Math.round(s.currentScore)}%
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '16px',
                          fontSize: '11px',
                          fontWeight: 800,
                          background: s.masteryLevel === 'Expert' ? '#dcfce7' :
                            s.masteryLevel === 'Advanced' ? '#e0f2fe' : '#fef3c7',
                          color: s.masteryLevel === 'Expert' ? '#166534' :
                            s.masteryLevel === 'Advanced' ? '#0369a1' : '#92400e'
                        }}>
                          {s.masteryLevel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
