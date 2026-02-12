import { useState, useEffect } from 'react';
import { api } from '../api';
import type { ShipProject } from '../types';

const statusLabels: Record<string, string> = {
  planning: '계획', in_progress: '진행중', completed: '완료', delivered: '인도',
};

const shipTypeOptions = ['LNG운반선', 'VLCC', 'LPG운반선', '컨테이너선', '벌크선', 'FPSO', '해양플랜트'];

export default function Projects() {
  const [projects, setProjects] = useState<ShipProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ShipProject | null>(null);

  const loadProjects = () => {
    api.projects.list()
      .then((data) => setProjects(data as ShipProject[]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProjects(); }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form.entries());
    if (selectedProject) {
      await api.projects.update(selectedProject.id, data);
    } else {
      await api.projects.create(data);
    }
    setShowForm(false);
    setSelectedProject(null);
    loadProjects();
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <span style={{ color: 'var(--gray-600)', fontSize: 14 }}>
            전체 {projects.length}건
          </span>
        </div>
        <button className="btn btn-primary" onClick={() => { setSelectedProject(null); setShowForm(true); }}>
          + 프로젝트 등록
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <h3>{selectedProject ? '프로젝트 수정' : '신규 프로젝트 등록'}</h3>
            <button className="btn btn-sm btn-secondary" onClick={() => { setShowForm(false); setSelectedProject(null); }}>
              취소
            </button>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="detail-grid" style={{ marginBottom: 16 }}>
                <div className="detail-item">
                  <label>프로젝트 번호</label>
                  <input name="project_number" defaultValue={selectedProject?.project_number} required
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
                <div className="detail-item">
                  <label>선명</label>
                  <input name="ship_name" defaultValue={selectedProject?.ship_name} required
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
                <div className="detail-item">
                  <label>선종</label>
                  <select name="ship_type" defaultValue={selectedProject?.ship_type || ''}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }}>
                    {shipTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="detail-item">
                  <label>선주</label>
                  <input name="owner" defaultValue={selectedProject?.owner} required
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
                <div className="detail-item">
                  <label>계약일</label>
                  <input type="date" name="contract_date" defaultValue={selectedProject?.contract_date}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
                <div className="detail-item">
                  <label>납기일</label>
                  <input type="date" name="delivery_date" defaultValue={selectedProject?.delivery_date}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
                <div className="detail-item">
                  <label>상태</label>
                  <select name="status" defaultValue={selectedProject?.status || 'planning'}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }}>
                    {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="detail-item">
                  <label>설명</label>
                  <input name="description" defaultValue={selectedProject?.description}
                    style={{ width: '100%', padding: '8px', border: '1px solid var(--gray-300)', borderRadius: 6 }} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                {selectedProject ? '수정' : '등록'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>프로젝트 번호</th>
                  <th>선명</th>
                  <th>선종</th>
                  <th>선주</th>
                  <th>상태</th>
                  <th>진행률</th>
                  <th>계약일</th>
                  <th>납기일</th>
                  <th>블록</th>
                  <th>작업</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.project_number}</td>
                    <td>{p.ship_name}</td>
                    <td>{p.ship_type}</td>
                    <td>{p.owner}</td>
                    <td>
                      <span className={`badge badge-${p.status}`}>
                        {statusLabels[p.status] || p.status}
                      </span>
                    </td>
                    <td style={{ minWidth: 120 }}>
                      <div className="progress-bar">
                        <div className={`progress-bar-fill ${p.progress >= 80 ? 'green' : p.progress >= 40 ? 'blue' : 'orange'}`}
                          style={{ width: `${p.progress}%` }} />
                      </div>
                      <div className="progress-text">{p.progress}%</div>
                    </td>
                    <td>{p.contract_date}</td>
                    <td>{p.delivery_date}</td>
                    <td>{p.block_count || 0}건</td>
                    <td>{p.work_order_count || 0}건</td>
                    <td>
                      <button className="btn btn-sm btn-secondary"
                        onClick={() => { setSelectedProject(p); setShowForm(true); }}>
                        수정
                      </button>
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
