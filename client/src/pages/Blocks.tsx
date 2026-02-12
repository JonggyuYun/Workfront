import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Block } from '../types';

const statusLabels: Record<string, string> = {
  not_started: '미착수', in_progress: '진행중', completed: '완료',
};

export default function Blocks() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const loadBlocks = () => {
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;

    api.blocks.list(params)
      .then((data) => setBlocks(data as Block[]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadBlocks(); }, [statusFilter]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  const totalWeight = blocks.reduce((sum, b) => sum + (b.weight || 0), 0);

  return (
    <>
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div className="stat-info">
            <h4>전체 블록</h4>
            <div className="stat-value">{blocks.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">▶</div>
          <div className="stat-info">
            <h4>진행 중</h4>
            <div className="stat-value">{blocks.filter(b => b.status === 'in_progress').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div className="stat-info">
            <h4>완료</h4>
            <div className="stat-value">{blocks.filter(b => b.status === 'completed').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">⚖</div>
          <div className="stat-info">
            <h4>총 중량</h4>
            <div className="stat-value">{totalWeight.toLocaleString()}</div>
            <div className="stat-sub">톤</div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">전체 상태</option>
          {Object.entries(statusLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>블록 번호</th>
                  <th>프로젝트</th>
                  <th>블록 유형</th>
                  <th>중량 (톤)</th>
                  <th>상태</th>
                  <th>진행률</th>
                  <th>시작일</th>
                  <th>종료일</th>
                  <th>작업 수</th>
                </tr>
              </thead>
              <tbody>
                {blocks.map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 600 }}>{b.block_number}</td>
                    <td>
                      <div style={{ fontSize: 13 }}>{b.project_name}</div>
                      <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{b.project_number}</div>
                    </td>
                    <td>{b.block_type}</td>
                    <td>{b.weight?.toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${b.status}`}>
                        {statusLabels[b.status] || b.status}
                      </span>
                    </td>
                    <td style={{ minWidth: 100 }}>
                      <div className="progress-bar">
                        <div className={`progress-bar-fill ${b.progress >= 80 ? 'green' : b.progress >= 40 ? 'blue' : 'orange'}`}
                          style={{ width: `${b.progress}%` }} />
                      </div>
                      <div className="progress-text">{b.progress}%</div>
                    </td>
                    <td>{b.start_date}</td>
                    <td>{b.end_date}</td>
                    <td>{b.work_order_count || 0}건</td>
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
