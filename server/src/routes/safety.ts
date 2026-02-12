import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const safetyRoutes = Router();

// === 안전 점검 ===

// 점검 목록 조회
safetyRoutes.get('/inspections', (req: Request, res: Response) => {
  const db = getDatabase();
  const { project_id, status, risk_level } = req.query;

  let query = `
    SELECT si.*, sp.ship_name as project_name, sp.project_number,
      e.name as inspector_name
    FROM safety_inspections si
    LEFT JOIN ship_projects sp ON si.project_id = sp.id
    LEFT JOIN employees e ON si.inspector_id = e.id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (project_id) {
    query += ' AND si.project_id = ?';
    params.push(project_id as string);
  }
  if (status) {
    query += ' AND si.status = ?';
    params.push(status as string);
  }
  if (risk_level) {
    query += ' AND si.risk_level = ?';
    params.push(risk_level as string);
  }

  query += ' ORDER BY si.inspection_date DESC';

  const inspections = db.prepare(query).all(...params);
  res.json(inspections);
});

// 점검 상세 조회
safetyRoutes.get('/inspections/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const inspection = db.prepare(`
    SELECT si.*, sp.ship_name as project_name, sp.project_number,
      e.name as inspector_name
    FROM safety_inspections si
    LEFT JOIN ship_projects sp ON si.project_id = sp.id
    LEFT JOIN employees e ON si.inspector_id = e.id
    WHERE si.id = ?
  `).get(req.params.id);

  if (!inspection) {
    res.status(404).json({ error: '점검 기록을 찾을 수 없습니다.' });
    return;
  }
  res.json(inspection);
});

// 점검 등록
safetyRoutes.post('/inspections', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const {
    inspection_number, project_id, inspector_id, inspection_type,
    location, risk_level, findings, corrective_actions,
    inspection_date, due_date
  } = req.body;

  db.prepare(`
    INSERT INTO safety_inspections (id, inspection_number, project_id, inspector_id, inspection_type, location, risk_level, findings, corrective_actions, inspection_date, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, inspection_number, project_id, inspector_id, inspection_type, location, risk_level || 'low', findings, corrective_actions, inspection_date, due_date);

  const inspection = db.prepare('SELECT * FROM safety_inspections WHERE id = ?').get(id);
  res.status(201).json(inspection);
});

// 점검 수정
safetyRoutes.put('/inspections/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const { status, risk_level, findings, corrective_actions, completed_date } = req.body;

  const result = db.prepare(`
    UPDATE safety_inspections
    SET status = COALESCE(?, status),
        risk_level = COALESCE(?, risk_level),
        findings = COALESCE(?, findings),
        corrective_actions = COALESCE(?, corrective_actions),
        completed_date = COALESCE(?, completed_date),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(status, risk_level, findings, corrective_actions, completed_date, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '점검 기록을 찾을 수 없습니다.' });
    return;
  }
  const inspection = db.prepare('SELECT * FROM safety_inspections WHERE id = ?').get(req.params.id);
  res.json(inspection);
});

// === 안전 사고 ===

// 사고 목록 조회
safetyRoutes.get('/incidents', (req: Request, res: Response) => {
  const db = getDatabase();
  const { project_id, severity, status } = req.query;

  let query = `
    SELECT si.*, sp.ship_name as project_name, sp.project_number,
      e.name as reporter_name
    FROM safety_incidents si
    LEFT JOIN ship_projects sp ON si.project_id = sp.id
    LEFT JOIN employees e ON si.reporter_id = e.id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (project_id) {
    query += ' AND si.project_id = ?';
    params.push(project_id as string);
  }
  if (severity) {
    query += ' AND si.severity = ?';
    params.push(severity as string);
  }
  if (status) {
    query += ' AND si.status = ?';
    params.push(status as string);
  }

  query += ' ORDER BY si.incident_date DESC';

  const incidents = db.prepare(query).all(...params);
  res.json(incidents);
});

// 사고 상세 조회
safetyRoutes.get('/incidents/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const incident = db.prepare(`
    SELECT si.*, sp.ship_name as project_name, sp.project_number,
      e.name as reporter_name
    FROM safety_incidents si
    LEFT JOIN ship_projects sp ON si.project_id = sp.id
    LEFT JOIN employees e ON si.reporter_id = e.id
    WHERE si.id = ?
  `).get(req.params.id);

  if (!incident) {
    res.status(404).json({ error: '사고 기록을 찾을 수 없습니다.' });
    return;
  }
  res.json(incident);
});

// 사고 보고
safetyRoutes.post('/incidents', (req: Request, res: Response) => {
  const db = getDatabase();
  const id = uuidv4();
  const {
    incident_number, project_id, reporter_id, incident_type,
    severity, location, description, injury_count,
    root_cause, corrective_actions, incident_date
  } = req.body;

  db.prepare(`
    INSERT INTO safety_incidents (id, incident_number, project_id, reporter_id, incident_type, severity, location, description, injury_count, root_cause, corrective_actions, incident_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, incident_number, project_id, reporter_id, incident_type, severity || 'minor', location, description, injury_count || 0, root_cause, corrective_actions, incident_date);

  const incident = db.prepare('SELECT * FROM safety_incidents WHERE id = ?').get(id);
  res.status(201).json(incident);
});

// 사고 수정
safetyRoutes.put('/incidents/:id', (req: Request, res: Response) => {
  const db = getDatabase();
  const { severity, root_cause, corrective_actions, status } = req.body;

  const result = db.prepare(`
    UPDATE safety_incidents
    SET severity = COALESCE(?, severity),
        root_cause = COALESCE(?, root_cause),
        corrective_actions = COALESCE(?, corrective_actions),
        status = COALESCE(?, status),
        updated_at = datetime('now')
    WHERE id = ?
  `).run(severity, root_cause, corrective_actions, status, req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: '사고 기록을 찾을 수 없습니다.' });
    return;
  }
  const incident = db.prepare('SELECT * FROM safety_incidents WHERE id = ?').get(req.params.id);
  res.json(incident);
});
