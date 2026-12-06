import { useState, useEffect } from 'react';
import {
  Users, CheckCircle2, AlertTriangle, FileCheck, Award, GraduationCap,
  Sparkles, Search, Filter, MessageSquare, ArrowRight, ShieldCheck, Clock, Check, X
} from 'lucide-react';
import { api } from '../../api.js';

export default function MentorStudio() {
  const [loading, setLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sample Assigned Students Data
  const [students, setStudents] = useState([
    {
      id: 'std-1',
      name: 'Alex Rivera',
      rollNo: '2026-AI-042',
      department: 'Computer Science & AI',
      targetRole: 'Senior AI Engineer',
      readinessScore: 84,
      status: 'HIGH_READINESS',
      pendingVerifications: 2,
      lastActive: '10 mins ago',
      skills: ['PyTorch', 'Spark', 'Cloud Arch', 'MLOps'],
      atRisk: false,
      verificationItems: [
        { id: 'v-1', title: 'Kubernetes ML Pipeline Deployment Repo', type: 'GitHub Code', status: 'PENDING' },
        { id: 'v-2', title: 'Deep Learning Specialization (Coursera)', type: 'Certificate', status: 'PENDING' }
      ]
    },
    {
      id: 'std-2',
      name: 'Priya Sharma',
      rollNo: '2026-CS-108',
      department: 'Computer Science',
      targetRole: 'Data Platform Architect',
      readinessScore: 62,
      status: 'AT_RISK',
      pendingVerifications: 1,
      lastActive: '2 days ago',
      skills: ['SQL', 'BigQuery', 'dbt'],
      atRisk: true,
      riskReason: 'Missing real-time streaming pipeline evidence & 3 days behind on Sprint 2',
      verificationItems: [
        { id: 'v-3', title: 'BigQuery Data Warehouse Project', type: 'SQL Scripts', status: 'PENDING' }
      ]
    },
    {
      id: 'std-3',
      name: 'Rohan Verma',
      rollNo: '2026-AI-019',
      department: 'AI & Data Science',
      targetRole: 'MLOps Lead Engineer',
      readinessScore: 78,
      status: 'ON_TRACK',
      pendingVerifications: 0,
      lastActive: '1 hour ago',
      skills: ['Docker', 'FastAPI', 'MLflow', 'Python'],
      atRisk: false,
      verificationItems: []
    }
  ]);

  const handleVerifyItem = (studentId, itemId, action) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const updatedItems = s.verificationItems.map(item =>
          item.id === itemId ? { ...item, status: action === 'APPROVED' ? 'VERIFIED' : 'REJECTED' } : item
        );
        const remainingPending = updatedItems.filter(i => i.status === 'PENDING').length;
        return { ...s, verificationItems: updatedItems, pendingVerifications: remainingPending };
      }
      return s;
    }));
    setSuccessMsg(`Verification item ${action.toLowerCase()} successfully!`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleSendIntervention = (studentId) => {
    if (!feedbackInput.trim()) return;
    setSuccessMsg(`Intervention plan and mentorship notes dispatched to student.`);
    setFeedbackInput('');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.targetRole.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterStatus === 'AT_RISK') return matchesSearch && s.atRisk;
    if (filterStatus === 'PENDING') return matchesSearch && s.pendingVerifications > 0;
    return matchesSearch;
  });

  return (
    <div className="sb-mentor-studio">
      
      {/* Header Banner */}
      <div className="sb-ms-header">
        <div>
          <span className="sb-section-eyebrow">ACADEMICIAN MENTOR STUDIO</span>
          <h1 className="sb-ms-title">Student Cohort Mentorship & Verification</h1>
          <p className="sb-ms-sub">Review portfolio evidence, issue verified skill badges, and author intervention plans for at-risk candidates.</p>
        </div>
        <div className="sb-ms-stats-row">
          <div className="sb-ms-stat-card">
            <span className="sb-ms-stat-num">{students.length}</span>
            <span className="sb-ms-stat-label">Assigned Students</span>
          </div>
          <div className="sb-ms-stat-card warning">
            <span className="sb-ms-stat-num">{students.filter(s => s.atRisk).length}</span>
            <span className="sb-ms-stat-label">At-Risk Alerts</span>
          </div>
          <div className="sb-ms-stat-card success">
            <span className="sb-ms-stat-num">{students.reduce((acc, s) => acc + s.pendingVerifications, 0)}</span>
            <span className="sb-ms-stat-label">Pending Verifications</span>
          </div>
        </div>
      </div>

      {successMsg && <div className="sb-alert success" style={{ margin: '16px 0' }}>{successMsg}</div>}

      {/* Main Grid: Student List & Detailed Verification Panel */}
      <div className="sb-ms-layout">
        
        {/* Left Column: Student List & Filter */}
        <div className="sb-ms-list-panel">
          
          <div className="sb-ms-filter-bar">
            <div className="sb-search-wrap">
              <Search style={{ width: '15px', height: '15px', color: '#64748B' }} />
              <input
                placeholder="Search student or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="sb-filter-chips">
              <button
                className={`sb-chip ${filterStatus === 'ALL' ? 'active' : ''}`}
                onClick={() => setFilterStatus('ALL')}
              >
                All ({students.length})
              </button>
              <button
                className={`sb-chip ${filterStatus === 'AT_RISK' ? 'active' : ''}`}
                onClick={() => setFilterStatus('AT_RISK')}
              >
                At Risk ({students.filter(s => s.atRisk).length})
              </button>
              <button
                className={`sb-chip ${filterStatus === 'PENDING' ? 'active' : ''}`}
                onClick={() => setFilterStatus('PENDING')}
              >
                Pending Review
              </button>
            </div>
          </div>

          <div className="sb-ms-student-cards">
            {filteredStudents.map(student => (
              <div
                key={student.id}
                className={`sb-student-card ${selectedStudent?.id === student.id ? 'active' : ''} ${student.atRisk ? 'at-risk' : ''}`}
                onClick={() => setSelectedStudent(student)}
              >
                <div className="sb-sc-header">
                  <div className="sb-sc-avatar">{student.name.substring(0, 2).toUpperCase()}</div>
                  <div>
                    <h3 className="sb-sc-name">{student.name}</h3>
                    <span className="sb-sc-sub">{student.rollNo} • {student.department}</span>
                  </div>
                  <div className="sb-sc-score">{student.readinessScore}%</div>
                </div>

                <div className="sb-sc-role">Target: <b>{student.targetRole}</b></div>

                {student.atRisk && (
                  <div className="sb-sc-risk-badge">
                    <AlertTriangle style={{ width: '13px', height: '13px' }} />
                    <span>{student.riskReason}</span>
                  </div>
                )}

                <div className="sb-sc-footer">
                  <span>Pending Items: <b>{student.pendingVerifications}</b></span>
                  <span>Active: {student.lastActive}</span>
                </div>
              </div>
            ))}
          </div>

        </div>


        {/* Right Column: Selected Student Inspector & Verification Queue */}
        <div className="sb-ms-detail-panel">
          {selectedStudent ? (
            <div className="sb-ms-inspector-card">
              
              <div className="sb-ic-header">
                <div>
                  <h2>{selectedStudent.name}</h2>
                  <p>{selectedStudent.rollNo} • {selectedStudent.targetRole}</p>
                </div>
                <div className="sb-ic-score-box">
                  <span className="sb-ic-score-val">{selectedStudent.readinessScore}%</span>
                  <span className="sb-ic-score-label">Readiness Match</span>
                </div>
              </div>

              {/* Verification Queue Section */}
              <div className="sb-ic-section">
                <h3><FileCheck style={{ width: '16px', height: '16px', color: '#2563EB' }} /> Portfolio Verification Tasks</h3>
                {selectedStudent.verificationItems.length > 0 ? (
                  <div className="sb-verification-list">
                    {selectedStudent.verificationItems.map(item => (
                      <div key={item.id} className="sb-ver-item">
                        <div>
                          <div className="sb-ver-title">{item.title}</div>
                          <div className="sb-ver-type">{item.type} • Status: <b>{item.status}</b></div>
                        </div>

                        {item.status === 'PENDING' ? (
                          <div className="sb-ver-actions">
                            <button
                              className="sb-btn-icon approve"
                              onClick={() => handleVerifyItem(selectedStudent.id, item.id, 'APPROVED')}
                              title="Approve & Verify"
                            >
                              <Check style={{ width: '14px', height: '14px' }} /> Verify
                            </button>
                            <button
                              className="sb-btn-icon reject"
                              onClick={() => handleVerifyItem(selectedStudent.id, item.id, 'REJECTED')}
                              title="Reject Verification"
                            >
                              <X style={{ width: '14px', height: '14px' }} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className={`sb-ver-status ${item.status.toLowerCase()}`}>{item.status}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="sb-empty-text">No pending verification items for this student.</p>
                )}
              </div>

              {/* Author Intervention Plan */}
              <div className="sb-ic-section">
                <h3><MessageSquare style={{ width: '16px', height: '16px', color: '#10B981' }} /> Author Mentorship & Intervention Plan</h3>
                <textarea
                  className="sb-form-input"
                  rows="3"
                  placeholder="Provide constructive feedback, recommend target sprints, or set deadline extension..."
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                />
                <button
                  className="sb-btn-primary"
                  style={{ marginTop: '10px' }}
                  onClick={() => handleSendIntervention(selectedStudent.id)}
                >
                  Dispatch Intervention Plan →
                </button>
              </div>

            </div>
          ) : (
            <div className="sb-ms-empty-inspector">
              <GraduationCap style={{ width: '48px', height: '48px', color: '#CBD5E1' }} />
              <h3>Select a student from the cohort list</h3>
              <p>View portfolio verification requests, review skill readiness, and issue intervention plans.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
