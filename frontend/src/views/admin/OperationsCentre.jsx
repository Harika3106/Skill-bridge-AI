import { useState, useEffect } from 'react';
import {
  ShieldAlert, Activity, Users, Database, FileText, CheckCircle2,
  AlertTriangle, RefreshCw, Search, Lock, UserCheck, UserX, Cpu
} from 'lucide-react';
import { api } from '../../api.js';

export default function OperationsCentre() {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('USERS'); // 'USERS' | 'HEALTH' | 'AUDIT'
  const [searchUser, setSearchUser] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sample User Moderation Data
  const [users, setUsers] = useState([
    { id: 'u-1', name: 'Alex Rivera', email: 'student@skillbridge.ai', role: 'STUDENT', status: 'ACTIVE', joined: '2026-01-15' },
    { id: 'u-2', name: 'TechNova Recruiter', email: 'recruiter@technova.com', role: 'INDUSTRY', status: 'ACTIVE', joined: '2026-02-01' },
    { id: 'u-3', name: 'Prof. Sarah Jenkins', email: 'faculty@university.edu', role: 'ACADEMICIAN', status: 'ACTIVE', joined: '2026-01-20' },
    { id: 'u-4', name: 'System Admin', email: 'admin@skillbridge.ai', role: 'ADMIN', status: 'ACTIVE', joined: '2026-01-01' },
    { id: 'u-5', name: 'Pending User', email: 'user@temp.org', role: 'STUDENT', status: 'SUSPENDED', joined: '2026-03-05' },
  ]);

  // System Health Metrics
  const [health, setHealth] = useState({
    status: 'OPERATIONAL',
    apiLatencyMs: 24,
    activeSessions: 142,
    dbConnections: '18 / 50',
    springBoot: '3.4.3 (Up 99.98%)',
    aiEngineLatencyMs: 140
  });

  // Audit Logs Data
  const [auditLogs, setAuditLogs] = useState([
    { id: 'log-101', timestamp: '2026-09-19 16:10', user: 'admin@skillbridge.ai', action: 'USER_ROLE_UPDATE', detail: 'Promoted user@university.edu to ACADEMICIAN' },
    { id: 'log-102', timestamp: '2026-09-19 15:45', user: 'student@skillbridge.ai', action: 'SPRINT_COMPLETED', detail: 'Completed Sprint 3: Kubernetes ML Deployment' },
    { id: 'log-103', timestamp: '2026-09-19 14:30', user: 'recruiter@technova.com', action: 'JOB_POSTED', detail: 'Posted Senior AI Data Engineer role' },
    { id: 'log-104', timestamp: '2026-09-19 12:15', user: 'SYSTEM', action: 'AI_MODEL_SYNC', detail: 'Refreshed skill vector embeddings matrix' },
  ]);

  const handleToggleUserStatus = (userId) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        return { ...u, status: nextStatus };
      }
      return u;
    }));
    setSuccessMsg('User account status updated.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.role.toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className="sb-operations-centre">
      
      {/* Header Banner */}
      <div className="sb-oc-header">
        <div>
          <span className="sb-section-eyebrow">PLATFORM OPERATIONS CENTRE</span>
          <h1 className="sb-oc-title">System Governance & User Moderation</h1>
          <p className="sb-oc-sub">Monitor platform health, audit trail logs, user permissions, and AI recommendation safety.</p>
        </div>
        <div className="sb-oc-health-badge">
          <Activity style={{ width: '16px', height: '16px', color: '#10B981' }} />
          <span>System Status: <b>{health.status}</b> ({health.apiLatencyMs}ms)</span>
        </div>
      </div>

      {successMsg && <div className="sb-alert success" style={{ margin: '16px 0' }}>{successMsg}</div>}

      {/* Tabs */}
      <div className="sb-oc-tabs">
        <button
          className={`sb-oc-tab ${activeTab === 'USERS' ? 'active' : ''}`}
          onClick={() => setActiveTab('USERS')}
        >
          <Users style={{ width: '15px', height: '15px' }} /> User Moderation ({users.length})
        </button>
        <button
          className={`sb-oc-tab ${activeTab === 'HEALTH' ? 'active' : ''}`}
          onClick={() => setActiveTab('HEALTH')}
        >
          <Activity style={{ width: '15px', height: '15px' }} /> System Health & AI Metrics
        </button>
        <button
          className={`sb-oc-tab ${activeTab === 'AUDIT' ? 'active' : ''}`}
          onClick={() => setActiveTab('AUDIT')}
        >
          <FileText style={{ width: '15px', height: '15px' }} /> Audit Trail Logs
        </button>
      </div>


      {/* ─── TAB 1: USER MODERATION ─── */}
      {activeTab === 'USERS' && (
        <div className="sb-oc-card">
          <div className="sb-oc-toolbar">
            <div className="sb-search-wrap">
              <Search style={{ width: '15px', height: '15px', color: '#64748B' }} />
              <input
                placeholder="Search user by name, email, or role..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
              />
            </div>
          </div>

          <table className="sb-oc-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="sb-user-name">{u.name}</div>
                    <div className="sb-user-email">{u.email}</div>
                  </td>
                  <td><span className="sb-role-badge">{u.role}</span></td>
                  <td>
                    <span className={`sb-status-badge ${u.status.toLowerCase()}`}>{u.status}</span>
                  </td>
                  <td>{u.joined}</td>
                  <td>
                    {u.role !== 'ADMIN' ? (
                      <button
                        className={`sb-btn-sm ${u.status === 'ACTIVE' ? 'danger' : 'success'}`}
                        onClick={() => handleToggleUserStatus(u.id)}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend Account' : 'Activate Account'}
                      </button>
                    ) : (
                      <span className="sb-text-muted">Protected Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}


      {/* ─── TAB 2: SYSTEM HEALTH ─── */}
      {activeTab === 'HEALTH' && (
        <div className="sb-oc-grid">
          
          <div className="sb-health-card">
            <div className="sb-hc-title"><Activity style={{ width: '18px', height: '18px', color: '#2563EB' }} /> API Latency</div>
            <div className="sb-hc-val">{health.apiLatencyMs} ms</div>
            <div className="sb-hc-sub">Target &lt; 50ms • Optimal</div>
          </div>

          <div className="sb-health-card">
            <div className="sb-hc-title"><Users style={{ width: '18px', height: '18px', color: '#14B8A6' }} /> Active JWT Sessions</div>
            <div className="sb-hc-val">{health.activeSessions}</div>
            <div className="sb-hc-sub">Authenticated users</div>
          </div>

          <div className="sb-health-card">
            <div className="sb-hc-title"><Database style={{ width: '18px', height: '18px', color: '#10B981' }} /> HikariCP DB Pool</div>
            <div className="sb-hc-val">{health.dbConnections}</div>
            <div className="sb-hc-sub">Healthy connections</div>
          </div>

          <div className="sb-health-card">
            <div className="sb-hc-title"><Cpu style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> AI Matching Engine</div>
            <div className="sb-hc-val">{health.aiEngineLatencyMs} ms</div>
            <div className="sb-hc-sub">Deterministic Scoring Engine</div>
          </div>

        </div>
      )}


      {/* ─── TAB 3: AUDIT TRAIL LOGS ─── */}
      {activeTab === 'AUDIT' && (
        <div className="sb-oc-card">
          <table className="sb-oc-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Event Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td>{log.timestamp}</td>
                  <td><b>{log.user}</b></td>
                  <td><span className="sb-log-action">{log.action}</span></td>
                  <td>{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
