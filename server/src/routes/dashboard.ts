import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';

export const dashboardRoutes = Router();

// 대시보드 종합 통계
dashboardRoutes.get('/stats', (_req: Request, res: Response) => {
  const db = getDatabase();

  // 프로젝트 현황
  const projectStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'planning' THEN 1 ELSE 0 END) as planning,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      ROUND(AVG(progress), 1) as avg_progress
    FROM ship_projects
  `).get();

  // 작업 지시서 현황
  const workOrderStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent,
      SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority
    FROM work_orders
  `).get();

  // 블록 현황
  const blockStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'not_started' THEN 1 ELSE 0 END) as not_started,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      ROUND(AVG(progress), 1) as avg_progress
    FROM blocks
  `).get();

  // 안전 현황
  const safetyStats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM safety_inspections) as total_inspections,
      (SELECT COUNT(*) FROM safety_inspections WHERE status = 'scheduled') as scheduled_inspections,
      (SELECT COUNT(*) FROM safety_inspections WHERE risk_level = 'high') as high_risk_inspections,
      (SELECT COUNT(*) FROM safety_incidents) as total_incidents,
      (SELECT COUNT(*) FROM safety_incidents WHERE status != 'resolved') as open_incidents,
      (SELECT SUM(injury_count) FROM safety_incidents) as total_injuries
  `).get();

  // 인력 현황
  const employeeStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active
    FROM employees
  `).get();

  // 부서별 작업 현황
  const departmentWorkload = db.prepare(`
    SELECT d.name as department_name, d.code as department_code,
      COUNT(wo.id) as total_orders,
      SUM(CASE WHEN wo.status = 'in_progress' THEN 1 ELSE 0 END) as active_orders,
      ROUND(AVG(wo.progress), 1) as avg_progress
    FROM departments d
    LEFT JOIN work_orders wo ON d.id = wo.department_id
    GROUP BY d.id
    ORDER BY total_orders DESC
  `).all();

  res.json({
    projects: projectStats,
    work_orders: workOrderStats,
    blocks: blockStats,
    safety: safetyStats,
    employees: employeeStats,
    department_workload: departmentWorkload,
  });
});

// 프로젝트별 진행 현황
dashboardRoutes.get('/project-progress', (_req: Request, res: Response) => {
  const db = getDatabase();
  const projects = db.prepare(`
    SELECT sp.id, sp.project_number, sp.ship_name, sp.ship_type,
      sp.status, sp.progress, sp.delivery_date,
      (SELECT COUNT(*) FROM blocks WHERE project_id = sp.id) as total_blocks,
      (SELECT COUNT(*) FROM blocks WHERE project_id = sp.id AND status = 'completed') as completed_blocks,
      (SELECT COUNT(*) FROM work_orders WHERE project_id = sp.id) as total_work_orders,
      (SELECT COUNT(*) FROM work_orders WHERE project_id = sp.id AND status = 'completed') as completed_work_orders
    FROM ship_projects sp
    ORDER BY sp.delivery_date ASC
  `).all();
  res.json(projects);
});

// 최근 활동 내역
dashboardRoutes.get('/recent-activities', (_req: Request, res: Response) => {
  const db = getDatabase();

  const recentWorkOrders = db.prepare(`
    SELECT 'work_order' as type, wo.order_number as reference, wo.title as description,
      wo.status, wo.updated_at as timestamp, e.name as actor
    FROM work_orders wo
    LEFT JOIN employees e ON wo.assigned_to = e.id
    ORDER BY wo.updated_at DESC
    LIMIT 10
  `).all();

  const recentInspections = db.prepare(`
    SELECT 'inspection' as type, si.inspection_number as reference,
      si.inspection_type || ' - ' || si.location as description,
      si.status, si.updated_at as timestamp, e.name as actor
    FROM safety_inspections si
    LEFT JOIN employees e ON si.inspector_id = e.id
    ORDER BY si.updated_at DESC
    LIMIT 5
  `).all();

  const recentIncidents = db.prepare(`
    SELECT 'incident' as type, si.incident_number as reference,
      si.incident_type || ' - ' || si.location as description,
      si.status, si.updated_at as timestamp, e.name as actor
    FROM safety_incidents si
    LEFT JOIN employees e ON si.reporter_id = e.id
    ORDER BY si.updated_at DESC
    LIMIT 5
  `).all();

  const activities = [...recentWorkOrders, ...recentInspections, ...recentIncidents]
    .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);

  res.json(activities);
});
