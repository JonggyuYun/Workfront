import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const projectRoutes = Router();

// 전체 프로젝트 목록 조회
projectRoutes.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const projects = db.prepare(`
    SELECT sp.*,
      (SELECT COUNT(*) FROM blocks WHERE project_id = sp.id) as block_count,
      (SELECT COUNT(*) FROM work_orders WHERE project_id = sp.id) as work_order_count
    FROM ship_projects sp
    ORDER BY sp.created_at DESC
  `).all();
  res.json(projects);
});

// 프로젝트 상세 조회
projectRoutes.get('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const project = db.prepare(`
    SELECT sp.*,
      (SELECT COUNT(*) FROM blocks WHERE project_id = sp.id) as block_count,
      (SELECT COUNT(*) FROM work_orders WHERE project_id = sp.id) as work_order_count
    FROM ship_projects sp
    WHERE sp.id = ?
  `).get(req.params.id);

  if (!project) {
    res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });
    return;
  }
  res.json(project);
});

// 프로젝트 생성
projectRoutes.post('/', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const { project_number, ship_name, ship_type, owner, contract_date, delivery_date, status, description } = req.body;

  db.prepare(`
    INSERT INTO ship_projects (id, project_number, ship_name, ship_type, owner, contract_date, delivery_date, status, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, project_number, ship_name, ship_type, owner, contract_date, delivery_date, status || 'planning', description);

  const project = db.prepare('SELECT * FROM ship_projects WHERE id = ?').get(id);
  res.status(201).json(project);
});

// 프로젝트 수정
projectRoutes.put('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const { ship_name, ship_type, owner, contract_date, delivery_date, status, progress, description } = req.body;

  const result = db.prepare(`
    UPDATE ship_projects
    SET ship_name = COALESCE(?, ship_name),
        ship_type = COALESCE(?, ship_type),
        owner = COALESCE(?, owner),
        contract_date = COALESCE(?, contract_date),
        delivery_date = COALESCE(?, delivery_date),
        status = COALESCE(?, status),
        progress = COALESCE(?, progress),
        description = COALESCE(?, description),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(ship_name, ship_type, owner, contract_date, delivery_date, status, progress, description, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });
    return;
  }
  const project = db.prepare('SELECT * FROM ship_projects WHERE id = ?').get(req.params.id);
  res.json(project);
});

// 프로젝트 삭제
projectRoutes.delete('/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM ship_projects WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: '프로젝트를 찾을 수 없습니다.' });
    return;
  }
  res.json({ message: '프로젝트가 삭제되었습니다.' });
});
