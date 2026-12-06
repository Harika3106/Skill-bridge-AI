import { useState } from 'react';
import { X, BookOpen, Award, Code, CheckCircle, ArrowRight, Zap, Target } from 'lucide-react';

export default function SkillGapModal({ skillData, onClose, onStartLearning }) {
  if (!skillData) return null;

  const { skill, current, target, gap, importance, courses, certs, projects } = skillData;

  const gapColor = {
    'Small Gap': { bg: '#dcfce7', text: '#15803d', border: '#86efac' },
    'Medium Gap': { bg: '#fef3c7', text: '#b45309', border: '#fde68a' },
    'Large Gap': { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' }
  }[gap] || { bg: '#e0f2fe', text: '#0369a1', border: '#7dd3fc' };

  return (
    <div className="sb-modal-overlay" onClick={onClose} style={{ zIndex: 1150 }}>
      <div 
        className="sb-modal-card" 
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '640px', width: '100%', borderRadius: '18px', padding: '0', overflow: 'hidden' }}
      >
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', padding: '24px', color: 'white', position: 'relative' }}>
          <button 
            onClick={onClose}
            style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
          >
            <X style={{ width: '16px', height: '16px' }} />
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '8px 14px', background: 'rgba(99,91,255,0.3)', border: '1px solid #635bff', borderRadius: '10px', fontSize: '13px', fontWeight: 800, color: '#a5b4fc' }}>
              AI SKILL INSIGHT
            </div>
            <span style={{ background: gapColor.bg, color: gapColor.text, border: `1px solid ${gapColor.border}`, padding: '4px 10px', borderRadius: '14px', fontSize: '11px', fontWeight: 800 }}>
              {gap}
            </span>
          </div>

          <h2 style={{ color: 'white', margin: '12px 0 6px', fontSize: '22px', fontWeight: 800 }}>{skill} Matrix & Mastery Plan</h2>
          <p style={{ color: '#cbd5e1', margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
            Target alignment for Top Industry Requisitions & Career Digital Twin Score.
          </p>
        </div>

        {/* Body Content */}
        <div style={{ padding: '24px', maxHeight: '70vh', overflowY: 'auto' }}>
          
          {/* Progress Comparison Bar */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 700 }}>
              <span style={{ color: '#0f172a' }}>Current Proficiency: {current}%</span>
              <span style={{ color: '#635bff' }}>Target Level: {target}%</span>
            </div>
            
            <div style={{ position: 'relative', height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
              <div style={{ width: `${current}%`, height: '100%', background: '#10b981', borderRadius: '6px', transition: 'width 0.5s ease' }} />
              <div style={{ position: 'absolute', top: 0, left: `${target}%`, height: '100%', width: '3px', background: '#635bff' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '11px', color: '#64748b' }}>
              <span>Initial Level</span>
              <span>Gap: +{target - current}% Needed</span>
              <span>Target Benchmark</span>
            </div>
          </div>

          {/* Industry Importance Explanation */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Target style={{ width: '16px', height: '16px', color: '#635bff' }} /> Why {skill} is Crucial for Industry Requisitions
            </h4>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: '1.6', background: '#f1f5f9', padding: '12px 16px', borderRadius: '10px' }}>
              {importance || `${skill} is a core requirement across 78% of active enterprise hiring requisitions. Mastery in ${skill} directly affects candidate shortlisting scores and technical interview qualification.`}
            </p>
          </div>

          {/* Recommended Learning Courses */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen style={{ width: '16px', height: '16px', color: '#10b981' }} /> Recommended Fast-Track Courses
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(courses || [
                { name: `Advanced ${skill} Masterclass & Practice`, provider: 'Coursera / SkillBridge', duration: '4 Hours' },
                { name: `Enterprise ${skill} Hands-on Labs`, provider: 'Udemy Industry', duration: '6 Hours' }
              ]).map((c, i) => (
                <div key={i} style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff' }}>
                  <div>
                    <strong style={{ fontSize: '13px', color: '#0f172a' }}>{c.name}</strong>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>{c.provider} · {c.duration}</div>
                  </div>
                  <button 
                    onClick={() => { onClose(); onStartLearning && onStartLearning(); }}
                    style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 700 }}
                  >
                    Start Course
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Industry Certifications & Projects */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h5 style={{ margin: '0 0 6px', fontSize: '12.5px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Award style={{ width: '14px', height: '14px', color: '#f59e0b' }} /> Certifications
              </h5>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                {certs || `Global ${skill} Certified Associate`}
              </p>
            </div>

            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h5 style={{ margin: '0 0 6px', fontSize: '12.5px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Code style={{ width: '14px', height: '14px', color: '#3b82f6' }} /> Recommended Project
              </h5>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                {projects || `Production ${skill} Microservice`}
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => { onClose(); onStartLearning && onStartLearning(); }}
              style={{ flex: 1, padding: '12px', background: '#635bff', color: 'white', borderRadius: '10px', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              Launch Learning Sprint for {skill} <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
