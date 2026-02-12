import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Employee, Department } from '../types';

const roleLabels: Record<string, string> = {
  manager: '관리자', supervisor: '감독자', worker: '작업자',
};

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState('');

  const loadData = () => {
    const params: Record<string, string> = {};
    if (deptFilter) params.department_id = deptFilter;

    Promise.all([
      api.employees.list(params),
      api.employees.departments(),
    ]).then(([emp, dept]) => {
      setEmployees(emp as Employee[]);
      setDepartments(dept as Department[]);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [deptFilter]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <>
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon blue">👤</div>
          <div className="stat-info">
            <h4>전체 인원</h4>
            <div className="stat-value">{employees.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🏢</div>
          <div className="stat-info">
            <h4>부서 수</h4>
            <div className="stat-value">{departments.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">👔</div>
          <div className="stat-info">
            <h4>관리자</h4>
            <div className="stat-value">{employees.filter(e => e.role === 'manager').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">✅</div>
          <div className="stat-info">
            <h4>재직 중</h4>
            <div className="stat-value">{employees.filter(e => e.is_active).length}</div>
          </div>
        </div>
      </div>

      {/* 부서 현황 */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>부서별 인원 현황</h3>
          </div>
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>코드</th>
                    <th>부서명</th>
                    <th>설명</th>
                    <th>인원</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: 600 }}>{d.code}</td>
                      <td>{d.name}</td>
                      <td style={{ fontSize: 13, color: 'var(--gray-600)' }}>{d.description}</td>
                      <td>{d.employee_count || 0}명</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>직급별 분포</h3>
          </div>
          <div className="card-body">
            {['manager', 'supervisor', 'worker'].map((role) => {
              const count = employees.filter(e => e.role === role).length;
              const percent = employees.length > 0 ? (count / employees.length * 100).toFixed(0) : 0;
              return (
                <div key={role} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 500 }}>{roleLabels[role]}</span>
                    <span style={{ color: 'var(--gray-600)', fontSize: 14 }}>{count}명 ({percent}%)</span>
                  </div>
                  <div className="progress-bar">
                    <div className={`progress-bar-fill ${role === 'manager' ? 'orange' : role === 'supervisor' ? 'blue' : 'green'}`}
                      style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 직원 목록 */}
      <div className="filter-bar">
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          <option value="">전체 부서</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>직원 목록</h3>
        </div>
        <div className="card-body">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>사번</th>
                  <th>이름</th>
                  <th>부서</th>
                  <th>직급</th>
                  <th>역할</th>
                  <th>연락처</th>
                  <th>이메일</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td style={{ fontWeight: 600 }}>{emp.employee_number}</td>
                    <td>{emp.name}</td>
                    <td>
                      <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>[{emp.department_code}]</span>{' '}
                      {emp.department_name}
                    </td>
                    <td>{emp.position}</td>
                    <td>
                      <span className={`badge badge-${emp.role === 'manager' ? 'high' : emp.role === 'supervisor' ? 'normal' : 'low'}`}>
                        {roleLabels[emp.role] || emp.role}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>{emp.phone}</td>
                    <td style={{ fontSize: 13 }}>{emp.email}</td>
                    <td>
                      <span className={`badge ${emp.is_active ? 'badge-completed' : 'badge-cancelled'}`}>
                        {emp.is_active ? '재직' : '퇴직'}
                      </span>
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
