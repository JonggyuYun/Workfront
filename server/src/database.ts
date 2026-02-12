import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(__dirname, '..', 'workfront.db');

let db: Database.Database;

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(db: Database.Database): void {
  db.exec(`
    -- 부서 테이블
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- 직원 테이블
    CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      employee_number TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department_id TEXT NOT NULL,
      position TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'worker',
      phone TEXT,
      email TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (department_id) REFERENCES departments(id)
    );

    -- 선박 프로젝트 테이블
    CREATE TABLE IF NOT EXISTS ship_projects (
      id TEXT PRIMARY KEY,
      project_number TEXT NOT NULL UNIQUE,
      ship_name TEXT NOT NULL,
      ship_type TEXT NOT NULL,
      owner TEXT NOT NULL,
      contract_date TEXT,
      delivery_date TEXT,
      status TEXT NOT NULL DEFAULT 'planning',
      progress REAL DEFAULT 0,
      description TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- 공정 블록 테이블
    CREATE TABLE IF NOT EXISTS blocks (
      id TEXT PRIMARY KEY,
      block_number TEXT NOT NULL,
      project_id TEXT NOT NULL,
      block_type TEXT NOT NULL,
      weight REAL,
      status TEXT NOT NULL DEFAULT 'not_started',
      progress REAL DEFAULT 0,
      start_date TEXT,
      end_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES ship_projects(id)
    );

    -- 작업 지시서 테이블
    CREATE TABLE IF NOT EXISTS work_orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      project_id TEXT NOT NULL,
      block_id TEXT,
      department_id TEXT NOT NULL,
      assigned_to TEXT,
      work_type TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'pending',
      progress REAL DEFAULT 0,
      planned_start TEXT,
      planned_end TEXT,
      actual_start TEXT,
      actual_end TEXT,
      estimated_hours REAL,
      actual_hours REAL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES ship_projects(id),
      FOREIGN KEY (block_id) REFERENCES blocks(id),
      FOREIGN KEY (department_id) REFERENCES departments(id),
      FOREIGN KEY (assigned_to) REFERENCES employees(id)
    );

    -- 안전 점검 테이블
    CREATE TABLE IF NOT EXISTS safety_inspections (
      id TEXT PRIMARY KEY,
      inspection_number TEXT NOT NULL UNIQUE,
      project_id TEXT NOT NULL,
      inspector_id TEXT NOT NULL,
      inspection_type TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'scheduled',
      risk_level TEXT NOT NULL DEFAULT 'low',
      findings TEXT,
      corrective_actions TEXT,
      inspection_date TEXT NOT NULL,
      due_date TEXT,
      completed_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES ship_projects(id),
      FOREIGN KEY (inspector_id) REFERENCES employees(id)
    );

    -- 안전 사고 보고 테이블
    CREATE TABLE IF NOT EXISTS safety_incidents (
      id TEXT PRIMARY KEY,
      incident_number TEXT NOT NULL UNIQUE,
      project_id TEXT NOT NULL,
      reporter_id TEXT NOT NULL,
      incident_type TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'minor',
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      injury_count INTEGER DEFAULT 0,
      root_cause TEXT,
      corrective_actions TEXT,
      status TEXT NOT NULL DEFAULT 'reported',
      incident_date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES ship_projects(id),
      FOREIGN KEY (reporter_id) REFERENCES employees(id)
    );

    -- 일일 작업 보고 테이블
    CREATE TABLE IF NOT EXISTS daily_reports (
      id TEXT PRIMARY KEY,
      work_order_id TEXT NOT NULL,
      reporter_id TEXT NOT NULL,
      report_date TEXT NOT NULL,
      work_description TEXT NOT NULL,
      hours_worked REAL NOT NULL,
      progress_percent REAL,
      issues TEXT,
      next_plan TEXT,
      weather TEXT,
      worker_count INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (work_order_id) REFERENCES work_orders(id),
      FOREIGN KEY (reporter_id) REFERENCES employees(id)
    );
  `);

  seedData(db);
}

function seedData(db: Database.Database): void {
  const deptCount = db.prepare('SELECT COUNT(*) as count FROM departments').get() as { count: number };
  if (deptCount.count > 0) return;

  // 부서 데이터
  const insertDept = db.prepare(
    'INSERT INTO departments (id, name, code, description) VALUES (?, ?, ?, ?)'
  );
  const departments = [
    ['dept-001', '선체부', 'HULL', '선체 구조물 제작 및 조립'],
    ['dept-002', '의장부', 'OUTF', '선박 의장 설치'],
    ['dept-003', '도장부', 'PAINT', '선체 도장 및 방식 처리'],
    ['dept-004', '전장부', 'ELEC', '전기 장비 설치 및 배선'],
    ['dept-005', '기장부', 'MACH', '기계 장비 설치'],
    ['dept-006', '품질관리부', 'QC', '품질 검사 및 관리'],
    ['dept-007', '안전환경부', 'SAFE', '안전 관리 및 환경 관리'],
    ['dept-008', '생산관리부', 'PROD', '생산 계획 및 공정 관리'],
  ];
  for (const dept of departments) {
    insertDept.run(...dept);
  }

  // 직원 데이터
  const insertEmp = db.prepare(
    'INSERT INTO employees (id, employee_number, name, department_id, position, role, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const employees = [
    ['emp-001', 'HO-2024-001', '김대현', 'dept-001', '부장', 'manager', '010-1234-5678', 'kim.dh@hanwhaocean.com'],
    ['emp-002', 'HO-2024-002', '이승호', 'dept-001', '과장', 'supervisor', '010-2345-6789', 'lee.sh@hanwhaocean.com'],
    ['emp-003', 'HO-2024-003', '박정우', 'dept-002', '부장', 'manager', '010-3456-7890', 'park.jw@hanwhaocean.com'],
    ['emp-004', 'HO-2024-004', '최민수', 'dept-003', '과장', 'supervisor', '010-4567-8901', 'choi.ms@hanwhaocean.com'],
    ['emp-005', 'HO-2024-005', '정하늘', 'dept-004', '대리', 'worker', '010-5678-9012', 'jung.hn@hanwhaocean.com'],
    ['emp-006', 'HO-2024-006', '한지원', 'dept-005', '부장', 'manager', '010-6789-0123', 'han.jw@hanwhaocean.com'],
    ['emp-007', 'HO-2024-007', '강서연', 'dept-006', '과장', 'supervisor', '010-7890-1234', 'kang.sy@hanwhaocean.com'],
    ['emp-008', 'HO-2024-008', '윤태호', 'dept-007', '부장', 'manager', '010-8901-2345', 'yoon.th@hanwhaocean.com'],
    ['emp-009', 'HO-2024-009', '임수진', 'dept-008', '과장', 'supervisor', '010-9012-3456', 'lim.sj@hanwhaocean.com'],
    ['emp-010', 'HO-2024-010', '서동현', 'dept-001', '사원', 'worker', '010-0123-4567', 'seo.dh@hanwhaocean.com'],
  ];
  for (const emp of employees) {
    insertEmp.run(...emp);
  }

  // 선박 프로젝트 데이터
  const insertProject = db.prepare(
    'INSERT INTO ship_projects (id, project_number, ship_name, ship_type, owner, contract_date, delivery_date, status, progress, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const projects = [
    ['proj-001', 'HO-S4281', '한화드림호', 'LNG운반선', 'Shell Shipping', '2024-03-15', '2026-09-30', 'in_progress', 45.5, '174K CBM LNG 운반선'],
    ['proj-002', 'HO-S4282', '오션브리즈호', 'VLCC', 'Saudi Aramco', '2024-06-01', '2026-12-31', 'in_progress', 28.3, '300K DWT 초대형원유운반선'],
    ['proj-003', 'HO-S4283', '그린파이오니어호', 'LPG운반선', 'BW LPG', '2024-09-01', '2027-03-31', 'planning', 5.0, '91K CBM VLGC'],
    ['proj-004', 'HO-S4284', '코리안스타호', '컨테이너선', 'HMM', '2024-01-10', '2026-06-30', 'in_progress', 62.8, '13,000 TEU 컨테이너선'],
  ];
  for (const proj of projects) {
    insertProject.run(...proj);
  }

  // 블록 데이터
  const insertBlock = db.prepare(
    'INSERT INTO blocks (id, block_number, project_id, block_type, weight, status, progress, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const blocks = [
    ['blk-001', 'B110', 'proj-001', '선수블록', 450.0, 'in_progress', 60.0, '2024-08-01', '2025-02-28'],
    ['blk-002', 'B210', 'proj-001', '기관실블록', 820.0, 'in_progress', 40.0, '2024-10-01', '2025-05-31'],
    ['blk-003', 'B310', 'proj-001', '화물창블록', 1200.0, 'not_started', 0.0, '2025-03-01', '2025-09-30'],
    ['blk-004', 'B120', 'proj-002', '선수블록', 550.0, 'in_progress', 30.0, '2024-12-01', '2025-06-30'],
    ['blk-005', 'B220', 'proj-002', '기관실블록', 900.0, 'not_started', 0.0, '2025-04-01', '2025-10-31'],
    ['blk-006', 'A110', 'proj-004', '선미블록', 380.0, 'completed', 100.0, '2024-05-01', '2024-11-30'],
    ['blk-007', 'A210', 'proj-004', '거주구블록', 520.0, 'in_progress', 75.0, '2024-08-01', '2025-03-31'],
  ];
  for (const blk of blocks) {
    insertBlock.run(...blk);
  }

  // 작업 지시서 데이터
  const insertWO = db.prepare(
    `INSERT INTO work_orders (id, order_number, title, description, project_id, block_id, department_id, assigned_to, work_type, priority, status, progress, planned_start, planned_end, estimated_hours)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const workOrders = [
    ['wo-001', 'WO-2025-0001', 'B110 선수블록 소조립', '선수블록 소조립 용접 작업', 'proj-001', 'blk-001', 'dept-001', 'emp-002', '용접', 'high', 'in_progress', 65.0, '2025-01-15', '2025-02-15', 240],
    ['wo-002', 'WO-2025-0002', 'B210 기관실 배관 설치', '기관실 주요 배관 라인 설치', 'proj-001', 'blk-002', 'dept-005', 'emp-006', '배관', 'high', 'in_progress', 35.0, '2025-01-20', '2025-03-20', 480],
    ['wo-003', 'WO-2025-0003', 'B110 선수블록 도장 작업', '선수블록 1차 도장 작업', 'proj-001', 'blk-001', 'dept-003', 'emp-004', '도장', 'normal', 'pending', 0.0, '2025-02-16', '2025-03-10', 160],
    ['wo-004', 'WO-2025-0004', 'B120 선수블록 절단 작업', 'VLCC 선수블록 강재 절단', 'proj-002', 'blk-004', 'dept-001', 'emp-010', '절단', 'high', 'in_progress', 50.0, '2025-01-10', '2025-02-28', 320],
    ['wo-005', 'WO-2025-0005', 'A210 거주구 전장 공사', '거주구 블록 전기 배선 및 장비 설치', 'proj-004', 'blk-007', 'dept-004', 'emp-005', '전장', 'normal', 'in_progress', 40.0, '2025-01-05', '2025-03-31', 560],
    ['wo-006', 'WO-2025-0006', 'A210 거주구 의장 작업', '거주구 내부 의장재 설치', 'proj-004', 'blk-007', 'dept-002', 'emp-003', '의장', 'normal', 'pending', 0.0, '2025-02-01', '2025-04-15', 400],
    ['wo-007', 'WO-2025-0007', 'HO-S4281 품질 중간검사', 'LNG 운반선 중간 품질 검사', 'proj-001', null, 'dept-006', 'emp-007', '검사', 'urgent', 'pending', 0.0, '2025-02-10', '2025-02-20', 80],
  ];
  for (const wo of workOrders) {
    insertWO.run(...wo);
  }

  // 안전 점검 데이터
  const insertInsp = db.prepare(
    `INSERT INTO safety_inspections (id, inspection_number, project_id, inspector_id, inspection_type, location, status, risk_level, findings, inspection_date, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const inspections = [
    ['insp-001', 'SI-2025-0001', 'proj-001', 'emp-008', '정기점검', '1도크 B110 작업장', 'completed', 'medium', '용접 흄 배기 시스템 점검 필요', '2025-01-20', '2025-02-05'],
    ['insp-002', 'SI-2025-0002', 'proj-002', 'emp-008', '특별점검', '2도크 B120 작업장', 'in_progress', 'high', '고소 작업 안전 난간 보강 필요', '2025-02-01', '2025-02-10'],
    ['insp-003', 'SI-2025-0003', 'proj-004', 'emp-008', '정기점검', '3도크 A210 거주구', 'scheduled', 'low', null, '2025-02-15', '2025-02-28'],
  ];
  for (const insp of inspections) {
    insertInsp.run(...insp);
  }

  // 안전 사고 데이터
  const insertIncident = db.prepare(
    `INSERT INTO safety_incidents (id, incident_number, project_id, reporter_id, incident_type, severity, location, description, injury_count, status, incident_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const incidents = [
    ['inc-001', 'IN-2025-0001', 'proj-001', 'emp-002', '경미사고', 'minor', '1도크 B110 작업장', '용접 작업 중 경미한 화상 발생', 1, 'resolved', '2025-01-18'],
    ['inc-002', 'IN-2025-0002', 'proj-002', 'emp-010', '아차사고', 'near_miss', '2도크 B120 작업장', '크레인 운반 중 자재 낙하 위험 감지', 0, 'investigating', '2025-02-03'],
  ];
  for (const inc of incidents) {
    insertIncident.run(...inc);
  }
}
