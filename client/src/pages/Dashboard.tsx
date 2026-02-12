import { useState, useEffect } from 'react';
import { api } from '../api';
import type { DashboardStats, ShipProject, Activity } from '../types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<ShipProject[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboard.getStats(),
      api.dashboard.getProjectProgress(),
      api.dashboard.getRecentActivities(),
    ]).then(([s, p, a]) => {
      setStats(s as DashboardStats);
      setProjects(p as ShipProject[]);
      setActivities(a as Activity[]);
    }).finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--gray-500)' }}>Loading...</div>;
  }

  const statusLabel: Record<string, string> = {
    pending: '대기', in_progress: '진행중', completed: '완료',
    planning: '계획', not_started: '미착수',
    scheduled: '예정', reported: '보고됨', investigating: '조사중',
    resolved: '해결', work_order: '작업', inspection: '점검', incident: '사고',
  };

  return (
    <>
      {/* 주요 통계 카드 */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">🚢</div>
          <div className="stat-info">
            <h4>진행 중 프로젝트</h4>
            <div className="stat-value">{stats.projects.in_progress}</div>
            <div className="stat-sub">전체 {stats.projects.total}건 | 평균 진행률 {stats.projects.avg_progress}%</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <h4>활성 작업 지시서</h4>
            <div className="stat-value">{stats.work_orders.in_progress}</div>
            <div className="stat-sub">
              긴급 {stats.work_orders.urgent}건 | 대기 {stats.work_orders.pending}건
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📦</div>
          <div className="stat-info">
            <h4>블록 진행 현황</h4>
            <div className="stat-value">{stats.blocks.in_progress}/{stats.blocks.total}</div>
            <div className="stat-sub">평균 진행률 {stats.blocks.avg_progress}%</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">🛡</div>
          <div className="stat-info">
            <h4>안전 관리</h4>
            <div className="stat-value">{stats.safety.open_incidents}</div>
            <div className="stat-sub">
              미해결 사고 | 고위험 점검 {stats.safety.high_risk_inspections}건
            </div>
          </div>
        </div>
      </div>

      {/* 프로젝트 진행 현황 + 최근 활동 */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <h3>선박 프로젝트 진행 현황</h3>
          </div>
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>프로젝트</th>
                    <th>선명</th>
                    <th>선종</th>
                    <th>상태</th>
                    <th>진행률</th>
                    <th>납기</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.project_number}</td>
                      <td>{p.ship_name}</td>
                      <td>{p.ship_type}</td>
                      <td><span className={`badge badge-${p.status}`}>{statusLabel[p.status] || p.status}</span></td>
                      <td style={{ minWidth: 120 }}>
                        <div className="progress-bar">
                          <div
                            className={`progress-bar-fill ${p.progress >= 80 ? 'green' : p.progress >= 40 ? 'blue' : 'orange'}`}
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <div className="progress-text">{p.progress}%</div>
                      </td>
                      <td>{p.delivery_date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>최근 활동</h3>
          </div>
          <div className="card-body">
            <ul className="activity-list">
              {activities.slice(0, 10).map((a, i) => (
                <li key={i} className="activity-item">
                  <div className={`activity-dot ${a.type}`} />
                  <div className="activity-text">
                    <div className="activity-ref">
                      [{statusLabel[a.type] || a.type}] {a.reference}
                    </div>
                    <div className="activity-desc">{a.description}</div>
                    <div className="activity-time">
                      {a.actor} | <span className={`badge badge-${a.status}`}>{statusLabel[a.status] || a.status}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 부서별 작업 현황 */}
      <div className="card">
        <div className="card-header">
          <h3>부서별 작업 현황</h3>
        </div>
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>부서</th>
                  <th>코드</th>
                  <th>전체 작업</th>
                  <th>진행 중</th>
                  <th>평균 진행률</th>
                </tr>
              </thead>
              <tbody>
                {stats.department_workload.map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{d.department_name}</td>
                    <td>{d.department_code}</td>
                    <td>{d.total_orders}</td>
                    <td>{d.active_orders}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 100 }}>
                          <div
                            className="progress-bar-fill blue"
                            style={{ width: `${d.avg_progress || 0}%` }}
                          />
                        </div>
                        <span className="progress-text">{d.avg_progress || 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
