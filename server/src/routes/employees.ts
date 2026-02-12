import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const employeeRoutes = Router();

// 직원 목록 조회
employeeRoutes.get('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const { department_id } = req.query;

  let query = `
    SELECT e.*, d.name as department_name, d.code as department_code
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (department_id) {
    query += ' AND e.department_id = ?';
    params.push(department_id as string);
  }

  query += ' ORDER BY e.employee_number ASC';

  const employees = db.prepare(query).all(...params);
  res.json(employees);
});

// 직원 상세 조회
employeeRoutes.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const employee = db.prepare(`
    SELECT e.*, d.name as department_name, d.code as department_code
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    WHERE e.id = ?
  `).get(req.params.id);

  if (!employee) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }

  // 담당 작업 지시서 조회
  const workOrders = db.prepare(`
    SELECT wo.id, wo.order_number, wo.title, wo.status, wo.progress,
      sp.ship_name as project_name
    FROM work_orders wo
    LEFT JOIN ship_projects sp ON wo.project_id = sp.id
    WHERE wo.assigned_to = ?
    ORDER BY wo.created_at DESC
  `).all(req.params.id);

  res.json({ ...employee as object, work_orders: workOrders });
});

// 직원 생성
employeeRoutes.post('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const { employee_number, name, department_id, position, role, phone, email } = req.body;

  db.prepare(`
    INSERT INTO employees (id, employee_number, name, department_id, position, role, phone, email)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, employee_number, name, department_id, position, role || 'worker', phone, email);

  const employee = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
  res.status(201).json(employee);
});

// 직원 수정
employeeRoutes.put('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const { name, department_id, position, role, phone, email, is_active } = req.body;

  const result = db.prepare(`
    UPDATE employees
    SET name = COALESCE(?, name),
        department_id = COALESCE(?, department_id),
        position = COALESCE(?, position),
        role = COALESCE(?, role),
        phone = COALESCE(?, phone),
        email = COALESCE(?, email),
        is_active = COALESCE(?, is_active),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(name, department_id, position, role, phone, email, is_active, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }
  const employee = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
  res.json(employee);
});

// 부서 목록 조회
employeeRoutes.get('/departments/list', (_req: Request, res: Response) => {
  const db = getDatabase();
  const departments = db.prepare(`
    SELECT d.*,
      (SELECT COUNT(*) FROM employees WHERE department_id = d.id AND is_active = 1) as employee_count
    FROM departments d
    ORDER BY d.code ASC
  `).all();
  res.json(departments);
});
