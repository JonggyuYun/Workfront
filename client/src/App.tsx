import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import WorkOrders from './pages/WorkOrders';
import Blocks from './pages/Blocks';
import Safety from './pages/Safety';
import Employees from './pages/Employees';

const navItems = [
  { section: '메인', items: [
    { path: '/', label: '대시보드', icon: '📊' },
  ]},
  { section: '생산관리', items: [
    { path: '/projects', label: '선박 프로젝트', icon: '🚢' },
    { path: '/blocks', label: '블록 관리', icon: '📦' },
    { path: '/work-orders', label: '작업 지시서', icon: '📋' },
  ]},
  { section: '관리', items: [
    { path: '/safety', label: '안전 관리', icon: '🛡' },
    { path: '/employees', label: '인력 관리', icon: '👤' },
  ]},
];

const pageTitles: Record<string, string> = {
  '/': '대시보드',
  '/projects': '선박 프로젝트',
  '/blocks': '블록 관리',
  '/work-orders': '작업 지시서',
  '/safety': '안전 관리',
  '/employees': '인력 관리',
};

export default function App() {
  const location = useLocation();
  const currentTitle = pageTitles[location.pathname] || '한화오션 Workfront';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>HANWHA OCEAN</h1>
          <span>Workfront System</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.section} className="nav-section">
              <div className="nav-section-title">{section.section}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="header">
          <h2 className="header-title">{currentTitle}</h2>
          <div className="header-actions">
            <span style={{ fontSize: '14px', color: 'var(--gray-600)' }}>
              한화오션 Workfront v1.0
            </span>
          </div>
        </header>

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blocks" element={<Blocks />} />
            <Route path="/work-orders" element={<WorkOrders />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/employees" element={<Employees />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
