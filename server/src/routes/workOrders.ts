import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const workOrderRoutes = Router();

// 작업 지시서 목록 조회
workOrderRoutes.get('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const { project_id, status, priority, department_id } = req.query;

  let query = `
    SELECT wo.*,
      sp.ship_name as project_name,
      sp.project_number,
      b.block_number,
      d.name as department_name,
      e.name as assigned_to_name
    FROM work_orders wo
    LEFT JOIN ship_projects sp ON wo.project_id = sp.id
    LEFT JOIN blocks b ON wo.block_id = b.id
    LEFT JOIN departments d ON wo.department_id = d.id
    LEFT JOIN employees e ON wo.assigned_to = e.id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (project_id) {
    query += ' AND wo.project_id = ?';
    params.push(project_id as string);
  }
  if (status) {
    query += ' AND wo.status = ?';
    params.push(status as string);
  }
  if (priority) {
    query += ' AND wo.priority = ?';
    params.push(priority as string);
  }
  if (department_id) {
    query += ' AND wo.department_id = ?';
    params.push(department_id as string);
  }

  query += ' ORDER BY wo.created_at DESC';

  const workOrders = db.prepare(query).all(...params);
  res.json(workOrders);
});

// 작업 지시서 상세 조회
workOrderRoutes.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const workOrder = db.prepare(`
    SELECT wo.*,
      sp.ship_name as project_name,
      sp.project_number,
      b.block_number,
      d.name as department_name,
      e.name as assigned_to_name
    FROM work_orders wo
    LEFT JOIN ship_projects sp ON wo.project_id = sp.id
    LEFT JOIN blocks b ON wo.block_id = b.id
    LEFT JOIN departments d ON wo.department_id = d.id
    LEFT JOIN employees e ON wo.assigned_to = e.id
    WHERE wo.id = ?
  `).get(req.params.id);

  if (!workOrder) {
    res.status(404).json({ error: '작업 지시서를 찾을 수 없습니다.' });
    return;
  }

  // 관련 일일보고서 조회
  const dailyReports = db.prepare(`
    SELECT dr.*, e.name as reporter_name
    FROM daily_reports dr
    LEFT JOIN employees e ON dr.reporter_id = e.id
    WHERE dr.work_order_id = ?
    ORDER BY dr.report_date DESC
  `).all(req.params.id);

  res.json({ ...workOrder as object, daily_reports: dailyReports });
});

// 작업 지시서 생성
workOrderRoutes.post('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const {
    order_number, title, description, project_id, block_id,
    department_id, assigned_to, work_type, priority,
    planned_start, planned_end, estimated_hours
  } = req.body;

  db.prepare(`
    INSERT INTO work_orders (id, order_number, title, description, project_id, block_id, department_id, assigned_to, work_type, priority, planned_start, planned_end, estimated_hours)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, order_number, title, description, project_id, block_id, department_id, assigned_to, work_type, priority || 'normal', planned_start, planned_end, estimated_hours);

  const workOrder = db.prepare('SELECT * FROM work_orders WHERE id = ?').get(id);
  res.status(201).json(workOrder);
});

// 작업 지시서 수정
workOrderRoutes.put('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const {
    title, description, assigned_to, priority, status, progress,
    actual_start, actual_end, actual_hours
  } = req.body;

  const result = db.prepare(`
    UPDATE work_orders
    SET title = COALESCE(?, title),
        description = COALESCE(?, description),
        assigned_to = COALESCE(?, assigned_to),
        priority = COALESCE(?, priority),
        status = COALESCE(?, status),
        progress = COALESCE(?, progress),
        actual_start = COALESCE(?, actual_start),
        actual_end = COALESCE(?, actual_end),
        actual_hours = COALESCE(?, actual_hours),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(title, description, assigned_to, priority, status, progress, actual_start, actual_end, actual_hours, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '작업 지시서를 찾을 수 없습니다.' });
    return;
  }
  const workOrder = db.prepare('SELECT * FROM work_orders WHERE id = ?').get(req.params.id);
  res.json(workOrder);
});

// 일일 보고서 작성
workOrderRoutes.post('/:id/daily-report', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const workOrderId = req.params.id;
  const {
    reporter_id, report_date, work_description, hours_worked,
    progress_percent, issues, next_plan, weather, worker_count
  } = req.body;

  db.prepare(`
    INSERT INTO daily_reports (id, work_order_id, reporter_id, report_date, work_description, hours_worked, progress_percent, issues, next_plan, weather, worker_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, workOrderId, reporter_id, report_date, work_description, hours_worked, progress_percent, issues, next_plan, weather, worker_count);

  // 작업 지시서 진행률 업데이트
  if (progress_percent !== undefined) {
    db.prepare('UPDATE work_orders SET progress = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(progress_percent, workOrderId);
  }

  const report = db.prepare('SELECT * FROM daily_reports WHERE id = ?').get(id);
  res.status(201).json(report);
});

// 작업 지시서 삭제
workOrderRoutes.delete('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM work_orders WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: '작업 지시서를 찾을 수 없습니다.' });
    return;
  }
  res.json({ message: '작업 지시서가 삭제되었습니다.' });
});
