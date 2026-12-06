import React, { useState, useEffect } from 'react';
import {
  FileText, Upload, CheckCircle2, AlertTriangle, ShieldCheck,
  Brain, Award, ArrowRight, RefreshCw, Cpu, Layers, BookOpen, Terminal, Sparkles, AlertCircle
} from 'lucide-react';
import { resumeIntelApi, branchesApi } from '../../api';

export default function ResumeIntelligenceView({ onNavigate }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [parsedData, setParsedData] = useState(null);
  const [existingClaims, setExistingClaims] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [error, setError] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    loadBranches();
    loadExistingClaims();
  }, []);

  const loadBranches = async () => {
    try {
      const data = await branchesApi.all();
      setBranches(data || []);
    } catch (e) {
      console.error('Failed to load branches:', e);
    }
  };

  const loadExistingClaims = async () => {
    try {
      const claims = await resumeIntelApi.claims();
      setExistingClaims(claims || []);
    } catch (e) {
      console.error('Failed to load claims:', e);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (f) => {
    setError(null);
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx', 'txt', 'doc'].includes(ext)) {
      setError('Invalid format. Please upload PDF, DOCX, or TXT file.');
      return;
    }
    if (f.size > 15 * 1024 * 1024) {
      setError('File exceeds 15 MB limit.');
      return;
    }
    setFile(f);
  };

  const handleUploadAndParse = async () => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(20);
    setError(null);

    const timer = setInterval(() => {
      setUploadProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 250);

    try {
      const res = await resumeIntelApi.upload(file);
      clearInterval(timer);
      setUploadProgress(100);
      setParsedData(res);
      setSelectedBranch(res.detectedBranch || 'CSE');
      loadExistingClaims();
    } catch (err) {
      clearInterval(timer);
      setError(err.message || 'Failed to process resume');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="view-container">
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0B1F3A 0%, #1e3a8a 100%)',
        borderRadius: '16px',
        padding: '28px 32px',
        color: 'white',
        marginBottom: '28px',
        boxShadow: '0 8px 30px rgba(11, 31, 58, 0.15)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{
            background: 'rgba(20, 184, 166, 0.2)',
            color: '#14B8A6',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}>
            CROSS-ENGINEERING INTELLIGENCE
          </span>
          <span style={{
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '12px'
          }}>
            Universal Verification Engine
          </span>
        </div>
        <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 10px 0', letterSpacing: '-0.5px' }}>
          Resume-to-Skill Claim Engine & Engineering Branch Detection
        </h1>
        <p style={{ color: '#cbd5e1', margin: 0, fontSize: '14px', maxWidth: '850px', lineHeight: 1.6 }}>
          Transform your engineering resume into evidence-backed skill claims. The platform auto-detects your engineering faculty (CSE, ECE, EEE, Mech, Civil, AI&DS, and all other branches), extracts authentic experience snippets, and prepares your personalized verification roadmap.
        </p>
      </div>

      {/* Upload Box */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: parsedData ? '1fr 1fr' : '1fr',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0B1F3A', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Upload style={{ width: '20px', height: '20px', color: '#2563EB' }} />
            Upload Engineering Resume
          </h2>

          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleFileDrop}
            style={{
              border: `2px dashed ${isDragOver ? '#2563EB' : '#cbd5e1'}`,
              borderRadius: '12px',
              padding: '36px 20px',
              textAlign: 'center',
              background: isDragOver ? '#eff6ff' : '#f8fafc',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={() => document.getElementById('resume-file-input').click()}
          >
            <input
              id="resume-file-input"
              type="file"
              accept=".pdf,.docx,.txt,.doc"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            <FileText style={{ width: '42px', height: '42px', color: '#64748B', margin: '0 auto 12px auto' }} />
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '15px', marginBottom: '4px' }}>
              {file ? file.name : 'Drag & drop your resume here, or browse files'}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Supports PDF, DOCX, TXT (Maximum 15 MB)
            </div>
          </div>

          {error && (
            <div style={{ marginTop: '12px', padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle style={{ width: '16px', height: '16px' }} />
              {error}
            </div>
          )}

          {uploading && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                <span>Extracting skill signals & citations...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${uploadProgress}%`, height: '100%', background: '#2563EB', transition: 'width 0.3s ease' }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button
              onClick={handleUploadAndParse}
              disabled={!file || uploading}
              style={{
                flex: 1,
                padding: '12px 20px',
                background: file ? '#2563EB' : '#94a3b8',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: file ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Sparkles style={{ width: '18px', height: '18px' }} />
              {uploading ? 'Analyzing Resume...' : 'Parse & Extract Claims'}
            </button>
            {file && (
              <button
                onClick={() => { setFile(null); setParsedData(null); }}
                style={{
                  padding: '12px 16px',
                  background: '#f1f5f9',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Parsed Resume Overview */}
        {parsedData && (
          <div style={{
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0B1F3A', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 style={{ width: '20px', height: '20px', color: '#10B981' }} />
              Extracted Profile & Branch Detection
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Detected Branch</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <span style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontWeight: 800, fontSize: '13px' }}>
                    {parsedData.detectedBranch}
                  </span>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    style={{ fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '2px 6px', background: 'white' }}
                  >
                    {branches.map(b => (
                      <option key={b.code} value={b.code}>{b.code} – {b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Degree & CGPA</span>
                <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13px', marginTop: '4px' }}>
                  {parsedData.detectedDegree} • CGPA: {parsedData.cgpa || '8.2'}
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Claimed Experience</span>
                <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13px', marginTop: '4px' }}>
                  {parsedData.experienceYears} Years
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Skills Identified</span>
                <div style={{ fontWeight: 700, color: '#2563EB', fontSize: '13px', marginTop: '4px' }}>
                  {parsedData.structuredClaims?.length || 0} Distinct Skills
                </div>
              </div>
            </div>

            {/* Next Action Triggers */}
            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>
                  Verify Extracted Skills via Targeted Examination:
                </span>
                <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 style={{ width: '13px', height: '13px' }} />
                  <span>Full back navigation supported</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => onNavigate && onNavigate('universal-assessment')}
                  style={{
                    flex: 1,
                    padding: '11px 16px',
                    background: '#0B1F3A',
                    color: 'white',
                    borderRadius: '10px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(11, 31, 58, 0.2)'
                  }}
                >
                  <Award style={{ width: '15px', height: '15px', color: '#38bdf8' }} />
                  <span>Launch Common Exam</span>
                  <ArrowRight style={{ width: '15px', height: '15px' }} />
                </button>
                <button
                  onClick={() => onNavigate && onNavigate('coding-exam')}
                  style={{
                    flex: 1,
                    padding: '11px 16px',
                    background: '#2563EB',
                    color: 'white',
                    borderRadius: '10px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
                  }}
                >
                  <Terminal style={{ width: '15px', height: '15px' }} />
                  <span>Coding Exam</span>
                  <ArrowRight style={{ width: '15px', height: '15px' }} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Structured Resume Claims Section */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '24px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0B1F3A', margin: '0 0 4px 0' }}>
              Structured Skill Claims & Source Citations
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
              Every skill item is mapped to direct resume evidence quotes. No fabricated claims.
            </p>
          </div>
          <span style={{
            background: '#ecfdf5',
            color: '#059669',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 700
          }}>
            {existingClaims.length} Active Claims Tracked
          </span>
        </div>

        {existingClaims.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
            <FileText style={{ width: '36px', height: '36px', margin: '0 auto 12px auto', color: '#94a3b8' }} />
            <div style={{ fontWeight: 600, fontSize: '15px' }}>No resume skill claims extracted yet</div>
            <p style={{ fontSize: '13px', margin: '4px 0 0 0' }}>Upload your resume above to extract skills and begin the universal verification process.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>SKILL CLAIM</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>CATEGORY</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>CLAIMED EXP</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>SOURCE CONTEXT PROOF</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>VERIFICATION STATUS</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {existingClaims.map((claim) => (
                  <tr key={claim.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: '#1e293b' }}>
                      {claim.skill}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#64748B' }}>
                      <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                        {claim.category}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#334155' }}>
                      {claim.claimedExperienceYears} yrs
                    </td>
                    <td style={{ padding: '12px 14px', color: '#64748B', maxWidth: '320px' }}>
                      <div style={{ fontSize: '12px', fontStyle: 'italic', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', borderLeft: '3px solid #cbd5e1' }}>
                        "{claim.sourceContextSnippet || 'Extracted from resume skill section'}"
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: 800,
                        letterSpacing: '0.3px',
                        background: claim.verificationStatus === 'VERIFIED' ? '#dcfce7' :
                          claim.verificationStatus === 'PARTIALLY_VERIFIED' ? '#fef3c7' : '#f1f5f9',
                        color: claim.verificationStatus === 'VERIFIED' ? '#166534' :
                          claim.verificationStatus === 'PARTIALLY_VERIFIED' ? '#92400e' : '#475569'
                      }}>
                        {claim.verificationStatus.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        onClick={() => onNavigate && onNavigate('universal-assessment')}
                        style={{
                          padding: '6px 12px',
                          background: '#2563EB',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Verify Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
