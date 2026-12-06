import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, BarChart3, Users, FileText, Award,
  TrendingUp, RefreshCw, Layers, CheckCircle2
} from 'lucide-react';
import { adminUniversalApi } from '../../api';

export default function AdminUniversalAnalyticsView() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await adminUniversalApi.analytics();
      setAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        <RefreshCw style={{ width: '28px', height: '28px', animation: 'spin 1s linear infinite', margin: '0 auto 12px auto' }} />
        <div>Computing platform analytics from real application data...</div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
        No analytics data available yet.
      </div>
    );
  }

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
            SYSTEM OPERATIONS & GOVERNANCE
          </span>
          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Strict Real Application Telemetry</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>
          Platform Analytics & Multi-Branch Engineering Governance
        </h1>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1', maxWidth: '850px' }}>
          Real-time aggregated indicators across users, resume intelligence signals, assessment completion rates, branch representation, and verified skill growth. Zero fabricated metrics.
        </p>
      </div>

      {/* Top Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '18px' }}>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>TOTAL REGISTERED USERS</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#0B1F3A', marginTop: '4px' }}>
            {analytics.totalUsers}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '18px' }}>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>RESUMES PARSED</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
            {analytics.totalResumesParsed}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '18px' }}>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>ASSESSMENTS COMPLETED</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
            {analytics.totalAssessmentsCompleted}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '18px' }}>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>AVG SKILL GROWTH</span>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#F59E0B', marginTop: '4px' }}>
            +{analytics.averageGrowthPercent}%
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Branch Distribution */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', marginBottom: '16px' }}>
            Engineering Branch Representation
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Object.entries(analytics.branchDistribution || {}).map(([branch, count]) => (
              <div key={branch}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>{branch}</span>
                  <span style={{ color: '#64748B' }}>{count} candidates</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(count * 25, 100)}%`, height: '100%', background: '#2563EB' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Competency Tiers */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0B1F3A', marginBottom: '16px' }}>
            Competency Tier Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Object.entries(analytics.competencyTierDistribution || {}).map(([tier, count]) => (
              <div key={tier} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontWeight: 700, color: '#334155', fontSize: '13px' }}>{tier}</span>
                <span style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 800 }}>
                  {count} skills
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
