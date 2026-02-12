import { useState, useEffect } from 'react';
import { api } from '../api';
import type { WorkOrder } from '../types';

const statusLabels: Record<string, string> = {
  pending: '대기', in_progress: '진행중', completed: '완료', on_hold: '보류', cancelled: '취소',
};

const priorityLabels: Record<string, string> = {
  low: '낮음', normal: '보통', high: '높음', urgent: '긴급',
};

export default function WorkOrders() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const loadWorkOrders = () => {
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;

    api.workOrders.list(params)
      .then((data) => setWorkOrders(data as WorkOrder[]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadWorkOrders(); }, [statusFilter, priorityFilter]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    await api.workOrders.update(id, { status: newStatus });
    loadWorkOrders();
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <>
      {/* 요약 통계 */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <h4>전체 작업</h4>
            <div className="stat-value">{workOrders.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">▶</div>
          <div className="stat-info">
            <h4>진행 중</h4>
            <div className="stat-value">{workOrders.filter(w => w.status === 'in_progress').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚡</div>
          <div className="stat-info">
            <h4>긴급/높음</h4>
            <div className="stat-value">
              {workOrders.filter(w => w.priority === 'urgent' || w.priority === 'high').length}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div className="stat-info">
            <h4>완료</h4>
            <div className="stat-value">{workOrders.filter(w => w.status === 'completed').length}</div>
          </div>
        </div>
      </div>

      {/* 필터 */}
      <div className="filter-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">전체 상태</option>
          {Object.entries(statusLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">전체 우선순위</option>
          {Object.entries(priorityLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* 작업 목록 */}
      <div className="card">
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>작업번호</th>
                  <th>작업명</th>
                  <th>프로젝트</th>
                  <th>블록</th>
                  <th>부서</th>
                  <th>담당자</th>
                  <th>유형</th>
                  <th>우선순위</th>
                  <th>상태</th>
                  <th>진행률</th>
                  <th>계획기간</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((wo) => (
                  <tr key={wo.id}>
                    <td style={{ fontWeight: 600, fontSize: 13 }}>{wo.order_number}</td>
                    <td>{wo.title}</td>
                    <td style={{ fontSize: 13 }}>{wo.project_name}</td>
                    <td>{wo.block_number || '-'}</td>
                    <td style={{ fontSize: 13 }}>{wo.department_name}</td>
                    <td>{wo.assigned_to_name || '-'}</td>
                    <td>{wo.work_type}</td>
                    <td>
                      <span className={`badge badge-${wo.priority}`}>
                        {priorityLabels[wo.priority] || wo.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${wo.status}`}>
                        {statusLabels[wo.status] || wo.status}
                      </span>
                    </td>
                    <td style={{ minWidth: 100 }}>
                      <div className="progress-bar">
                        <div className={`progress-bar-fill ${wo.progress >= 80 ? 'green' : wo.progress >= 40 ? 'blue' : 'orange'}`}
                          style={{ width: `${wo.progress}%` }} />
                      </div>
                      <div className="progress-text">{wo.progress}%</div>
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                      {wo.planned_start}<br/>~ {wo.planned_end}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {wo.status === 'pending' && (
                          <button className="btn btn-sm btn-primary"
                            onClick={() => handleStatusChange(wo.id, 'in_progress')}>
                            시작
                          </button>
                        )}
                        {wo.status === 'in_progress' && (
                          <button className="btn btn-sm btn-primary"
                            onClick={() => handleStatusChange(wo.id, 'completed')}>
                            완료
                          </button>
                        )}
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
