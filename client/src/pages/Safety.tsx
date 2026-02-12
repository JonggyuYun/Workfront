import { useState, useEffect } from 'react';
import { api } from '../api';
import type { SafetyInspection, SafetyIncident } from '../types';

const inspectionStatusLabels: Record<string, string> = {
  scheduled: '예정', in_progress: '진행중', completed: '완료',
};

const riskLabels: Record<string, string> = {
  low: '낮음', medium: '보통', high: '높음', critical: '심각',
};

const incidentStatusLabels: Record<string, string> = {
  reported: '보고됨', investigating: '조사중', resolved: '해결', closed: '종료',
};

const severityLabels: Record<string, string> = {
  near_miss: '아차사고', minor: '경미', major: '중대', critical: '심각',
};

export default function Safety() {
  const [tab, setTab] = useState<'inspections' | 'incidents'>('inspections');
  const [inspections, setInspections] = useState<SafetyInspection[]>([]);
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.safety.inspections.list(),
      api.safety.incidents.list(),
    ]).then(([insp, inc]) => {
      setInspections(insp as SafetyInspection[]);
      setIncidents(inc as SafetyIncident[]);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <>
      {/* 안전 통계 */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon blue">🔍</div>
          <div className="stat-info">
            <h4>안전 점검</h4>
            <div className="stat-value">{inspections.length}</div>
            <div className="stat-sub">예정 {inspections.filter(i => i.status === 'scheduled').length}건</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚠</div>
          <div className="stat-info">
            <h4>고위험 점검</h4>
            <div className="stat-value">
              {inspections.filter(i => i.risk_level === 'high' || i.risk_level === 'critical').length}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">🚨</div>
          <div className="stat-info">
            <h4>사고 보고</h4>
            <div className="stat-value">{incidents.length}</div>
            <div className="stat-sub">
              미해결 {incidents.filter(i => i.status !== 'resolved' && i.status !== 'closed').length}건
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🏥</div>
          <div className="stat-info">
            <h4>부상자 수</h4>
            <div className="stat-value">{incidents.reduce((sum, i) => sum + i.injury_count, 0)}</div>
            <div className="stat-sub">명</div>
          </div>
        </div>
      </div>

      {/* 탭 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${tab === 'inspections' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('inspections')}>
          안전 점검 ({inspections.length})
        </button>
        <button className={`btn ${tab === 'incidents' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('incidents')}>
          사고 보고 ({incidents.length})
        </button>
      </div>

      {tab === 'inspections' && (
        <div className="card">
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>점검번호</th>
                    <th>프로젝트</th>
                    <th>점검 유형</th>
                    <th>위치</th>
                    <th>점검자</th>
                    <th>위험도</th>
                    <th>상태</th>
                    <th>점검일</th>
                    <th>기한</th>
                    <th>발견사항</th>
                  </tr>
                </thead>
                <tbody>
                  {inspections.map((insp) => (
                    <tr key={insp.id}>
                      <td style={{ fontWeight: 600 }}>{insp.inspection_number}</td>
                      <td>
                        <div style={{ fontSize: 13 }}>{insp.project_name}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{insp.project_number}</div>
                      </td>
                      <td>{insp.inspection_type}</td>
                      <td>{insp.location}</td>
                      <td>{insp.inspector_name}</td>
                      <td>
                        <span className={`badge badge-${insp.risk_level}`}>
                          {riskLabels[insp.risk_level] || insp.risk_level}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${insp.status}`}>
                          {inspectionStatusLabels[insp.status] || insp.status}
                        </span>
                      </td>
                      <td>{insp.inspection_date}</td>
                      <td>{insp.due_date || '-'}</td>
                      <td style={{ maxWidth: 200, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {insp.findings || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'incidents' && (
        <div className="card">
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>사고번호</th>
                    <th>프로젝트</th>
                    <th>사고 유형</th>
                    <th>심각도</th>
                    <th>위치</th>
                    <th>보고자</th>
                    <th>부상자</th>
                    <th>상태</th>
                    <th>사고일</th>
                    <th>설명</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((inc) => (
                    <tr key={inc.id}>
                      <td style={{ fontWeight: 600 }}>{inc.incident_number}</td>
                      <td>
                        <div style={{ fontSize: 13 }}>{inc.project_name}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{inc.project_number}</div>
                      </td>
                      <td>{inc.incident_type}</td>
                      <td>
                        <span className={`badge badge-${inc.severity}`}>
                          {severityLabels[inc.severity] || inc.severity}
                        </span>
                      </td>
                      <td>{inc.location}</td>
                      <td>{inc.reporter_name}</td>
                      <td>{inc.injury_count}명</td>
                      <td>
                        <span className={`badge badge-${inc.status}`}>
                          {incidentStatusLabels[inc.status] || inc.status}
                        </span>
                      </td>
                      <td>{inc.incident_date}</td>
                      <td style={{ maxWidth: 200, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {inc.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
