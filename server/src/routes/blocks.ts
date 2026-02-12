import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const blockRoutes = Router();

// 블록 목록 조회
blockRoutes.get('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const { project_id, status } = req.query;

  let query = `
    SELECT b.*, sp.ship_name as project_name, sp.project_number,
      (SELECT COUNT(*) FROM work_orders WHERE block_id = b.id) as work_order_count
    FROM blocks b
    LEFT JOIN ship_projects sp ON b.project_id = sp.id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (project_id) {
    query += ' AND b.project_id = ?';
    params.push(project_id as string);
  }
  if (status) {
    query += ' AND b.status = ?';
    params.push(status as string);
  }

  query += ' ORDER BY b.block_number ASC';

  const blocks = db.prepare(query).all(...params);
  res.json(blocks);
});

// 블록 상세 조회
blockRoutes.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const block = db.prepare(`
    SELECT b.*, sp.ship_name as project_name, sp.project_number
    FROM blocks b
    LEFT JOIN ship_projects sp ON b.project_id = sp.id
    WHERE b.id = ?
  `).get(req.params.id);

  if (!block) {
    res.status(404).json({ error: '블록을 찾을 수 없습니다.' });
    return;
  }

  const workOrders = db.prepare(`
    SELECT wo.*, d.name as department_name, e.name as assigned_to_name
    FROM work_orders wo
    LEFT JOIN departments d ON wo.department_id = d.id
    LEFT JOIN employees e ON wo.assigned_to = e.id
    WHERE wo.block_id = ?
    ORDER BY wo.created_at DESC
  `).all(req.params.id);

  res.json({ ...block as object, work_orders: workOrders });
});

// 블록 생성
blockRoutes.post('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const { block_number, project_id, block_type, weight, start_date, end_date } = req.body;

  db.prepare(`
    INSERT INTO blocks (id, block_number, project_id, block_type, weight, start_date, end_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, block_number, project_id, block_type, weight, start_date, end_date);

  const block = db.prepare('SELECT * FROM blocks WHERE id = ?').get(id);
  res.status(201).json(block);
});

// 블록 수정
blockRoutes.put('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const { block_type, weight, status, progress, start_date, end_date } = req.body;

  const result = db.prepare(`
    UPDATE blocks
    SET block_type = COALESCE(?, block_type),
        weight = COALESCE(?, weight),
        status = COALESCE(?, status),
        progress = COALESCE(?, progress),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(block_type, weight, status, progress, start_date, end_date, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '블록을 찾을 수 없습니다.' });
    return;
  }
  const block = db.prepare('SELECT * FROM blocks WHERE id = ?').get(req.params.id);
  res.json(block);
});
