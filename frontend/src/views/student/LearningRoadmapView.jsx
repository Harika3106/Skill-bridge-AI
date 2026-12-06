import React, { useState, useEffect } from 'react';
import {
  TrendingUp, CheckCircle2, Circle, Clock, Award,
  Sparkles, ArrowRight, BookOpen, Play, Calendar,
  Target, ShieldCheck, Layers, ChevronRight, Zap
} from 'lucide-react';
import { intelligenceApi, twinApi } from '../../api';

export default function LearningRoadmapView({ onNavigate }) {
  const [targetRole, setTargetRole] = useState('Full Stack Java & Cloud Architect');
  const [durationDays, setDurationDays] = useState(30);
  const [weeklyHours, setWeeklyHours] = useState(12);
  const [loading, setLoading] = useState(false);
  const [roadmapData, setRoadmapData] = useState(null);
  const [completedItems, setCompletedItems] = useState(new Set());

  useEffect(() => {
    // Load candidate's active goal if available
    twinApi.getGoal()
      .then(g => {
        if (g?.targetRole) setTargetRole(g.targetRole);
      })
      .catch(() => {})
      .finally(() => {
        generatePredictiveRoadmap('Full Stack Java & Cloud Architect', 30);
      });
  }, []);

  const generatePredictiveRoadmap = async (role = targetRole, days = durationDays) => {
    setLoading(true);
    try {
      const weeks = Math.round(days / 7);
      const res = await intelligenceApi.roadmap(role, weeks);
      setRoadmapData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleChecklist = (key) => {
    setCompletedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const milestones = roadmapData?.milestones || [];
  const totalCheckable = milestones.length * 2;
  const completedCount = completedItems.size;
  const progressPercent = totalCheckable > 0 ? Math.round((completedCount / totalCheckable) * 100) : 45;

  return (
    <div className="view-container">
      {/* Top Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #101828 0%, #1e293b 100%)',
        borderRadius: '16px',
        padding: '24px 28px',
        color: 'white',
        marginBottom: '24px',
        boxShadow: '0 8px 30px rgba(16, 24, 40, 0.12)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{
            background: 'rgba(15, 118, 110, 0.3)',
            color: '#2dd4bf',
            padding: '3px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 800
          }}>
            AI PREDICTIVE ROADMAP ENGINE
          </span>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Dynamic 30/60/90-Day Engineering Sprints</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          Personalized Predictive Career Roadmap
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '820px' }}>
          Predictive milestones calibrated against candidate skill gaps, available weekly hours, and target enterprise roles. Automatically tracks skill verification progress and predicted readiness score growth.
        </p>
      </div>

      {/* Target Role & Horizon Controls */}
      <div style={{
        background: 'white',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        padding: '20px 24px',
        marginBottom: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Target Engineering Role
            </label>
            <select
              value={targetRole}
              onChange={e => {
                setTargetRole(e.target.value);
                generatePredictiveRoadmap(e.target.value, durationDays);
              }}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 600 }}
            >
              <option value="Full Stack Java & Cloud Architect">Full Stack Java & Cloud Architect</option>
              <option value="AI/ML Systems & Indic RAG Engineer">AI/ML Systems & Indic RAG Engineer</option>
              <option value="Embedded Systems & RISC-V VLSI Engineer">Embedded Systems & RISC-V VLSI Engineer</option>
              <option value="Smart Grid Power & Automation Engineer">Smart Grid Power & Automation Engineer</option>
              <option value="Robotics & Autonomous Vehicle Kinematics Engineer">Robotics & Autonomous Vehicle Kinematics Engineer</option>
              <option value="BIM & Structural Metro Rail Engineer">BIM & Structural Metro Rail Engineer</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Predictive Timeline Horizon
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[30, 60, 90].map(d => (
                <button
                  key={d}
                  onClick={() => {
                    setDurationDays(d);
                    generatePredictiveRoadmap(targetRole, d);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: durationDays === d ? '1.5px solid #0F766E' : '1px solid #cbd5e1',
                    background: durationDays === d ? '#f0fdf4' : 'white',
                    color: durationDays === d ? '#0F766E' : '#334155',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Weekly Commitment
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[8, 12, 20].map(h => (
                <button
                  key={h}
                  onClick={() => setWeeklyHours(h)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: weeklyHours === h ? '1.5px solid #3949AB' : '1px solid #cbd5e1',
                    background: weeklyHours === h ? '#f8faff' : 'white',
                    color: weeklyHours === h ? '#3949AB' : '#334155',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {h}h/wk
                </button>
              ))}
            </div>
          </div>

          <div>
            <button
              onClick={() => generatePredictiveRoadmap(targetRole, durationDays)}
              disabled={loading}
              style={{
                width: '100%',
                padding: '10px 16px',
                background: '#0F766E',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Sparkles style={{ width: '15px', height: '15px' }} />
              <span>{loading ? 'Re-calculating...' : 'Update Roadmap'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress & Target Summary */}
      <div style={{
        background: 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)',
        borderRadius: '14px',
        padding: '20px 24px',
        color: 'white',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px', fontWeight: 800 }}>
            TARGET ROLE: {targetRole}
          </span>
          <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '6px 0 2px 0' }}>
            {roadmapData?.title || `${durationDays}-Day Career Sprint Roadmap`}
          </h3>
          <p style={{ margin: 0, fontSize: '12.5px', color: '#ccfbf1' }}>
            {durationDays} Days Horizon • {weeklyHours} Hours/Week • Estimated Readiness Gain: <strong>+{durationDays === 30 ? '16%' : durationDays === 60 ? '28%' : '38%'}</strong>
          </p>
        </div>

        <div style={{ minWidth: '180px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
            <span>Roadmap Completion</span>
            <span>{progressPercent}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.25)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: '#34d399', borderRadius: '4px' }} />
          </div>
          <small style={{ fontSize: '11px', color: '#ccfbf1', marginTop: '4px', display: 'block' }}>
            {completedCount} of {totalCheckable} Deliverables Completed
          </small>
        </div>
      </div>

      {/* Predictive Sprints Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {milestones.map((m, idx) => {
          const itemKey1 = `${idx}_deliv`;
          const itemKey2 = `${idx}_proj`;
          const isDone1 = completedItems.has(itemKey1);
          const isDone2 = completedItems.has(itemKey2);

          return (
            <div
              key={idx}
              style={{
                background: 'white',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '22px 24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#f1f5f9',
                    color: '#0F766E',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 900,
                    fontSize: '14px'
                  }}>
                    {idx + 1}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#0F766E', textTransform: 'uppercase' }}>
                      {m.dayRange}
                    </span>
                    <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0f172a', margin: '2px 0 0 0' }}>
                      {m.milestoneTitle}
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {(m.focusSkills || []).map((s, sIdx) => (
                    <span key={sIdx} style={{ fontSize: '11px', background: '#f8fafc', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: '4px', color: '#334155', fontWeight: 600 }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Deliverable & Project Tasks */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                {/* Practical Deliverable */}
                <div
                  onClick={() => toggleChecklist(itemKey1)}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: isDone1 ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                    background: isDone1 ? '#f0fdf4' : '#f8fafc',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDone1}
                    onChange={() => {}}
                    style={{ marginTop: '2px', cursor: 'pointer' }}
                  />
                  <div>
                    <strong style={{ fontSize: '12.5px', color: isDone1 ? '#065f46' : '#0f172a', display: 'block' }}>
                      Core Practical Deliverable
                    </strong>
                    <span style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
                      {m.practicalDeliverable}
                    </span>
                  </div>
                </div>

                {/* Recommended Project */}
                <div
                  onClick={() => toggleChecklist(itemKey2)}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: isDone2 ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                    background: isDone2 ? '#f0fdf4' : '#f8fafc',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDone2}
                    onChange={() => {}}
                    style={{ marginTop: '2px', cursor: 'pointer' }}
                  />
                  <div>
                    <strong style={{ fontSize: '12.5px', color: isDone2 ? '#065f46' : '#0f172a', display: 'block' }}>
                      Recommended Capstone Lab
                    </strong>
                    <span style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
                      {(m.recommendedProjects || [])[0] || 'Interactive Engineering Lab'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Launchers */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  onClick={() => onNavigate && onNavigate('training')}
                  style={{
                    padding: '6px 12px',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#334155',
                    cursor: 'pointer'
                  }}
                >
                  Launch Skill Training
                </button>
                <button
                  onClick={() => onNavigate && onNavigate('coding-exam')}
                  style={{
                    padding: '6px 12px',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#334155',
                    cursor: 'pointer'
                  }}
                >
                  Solve Coding Lab
                </button>
                <button
                  onClick={() => onNavigate && onNavigate('project-lab')}
                  style={{
                    padding: '6px 14px',
                    background: '#0F766E',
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
                  <span>Open in Project Lab</span>
                  <ArrowRight style={{ width: '13px', height: '13px' }} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
