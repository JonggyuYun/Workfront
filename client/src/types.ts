export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  employee_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  employee_number: string;
  name: string;
  department_id: string;
  department_name?: string;
  department_code?: string;
  position: string;
  role: string;
  phone: string;
  email: string;
  is_active: number;
  created_at: string;
  updated_at: string;
  work_orders?: WorkOrder[];
}

export interface ShipProject {
  id: string;
  project_number: string;
  ship_name: string;
  ship_type: string;
  owner: string;
  contract_date: string;
  delivery_date: string;
  status: 'planning' | 'in_progress' | 'completed' | 'delivered';
  progress: number;
  description: string;
  block_count?: number;
  work_order_count?: number;
  total_blocks?: number;
  completed_blocks?: number;
  total_work_orders?: number;
  completed_work_orders?: number;
  created_at: string;
  updated_at: string;
}

export interface Block {
  id: string;
  block_number: string;
  project_id: string;
  project_name?: string;
  project_number?: string;
  block_type: string;
  weight: number;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number;
  start_date: string;
  end_date: string;
  work_order_count?: number;
  created_at: string;
  updated_at: string;
}

export interface WorkOrder {
  id: string;
  order_number: string;
  title: string;
  description: string;
  project_id: string;
  project_name?: string;
  project_number?: string;
  block_id: string | null;
  block_number?: string;
  department_id: string;
  department_name?: string;
  assigned_to: string | null;
  assigned_to_name?: string;
  work_type: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
  progress: number;
  planned_start: string;
  planned_end: string;
  actual_start: string | null;
  actual_end: string | null;
  estimated_hours: number;
  actual_hours: number | null;
  created_at: string;
  updated_at: string;
  daily_reports?: DailyReport[];
}

export interface DailyReport {
  id: string;
  work_order_id: string;
  reporter_id: string;
  reporter_name?: string;
  report_date: string;
  work_description: string;
  hours_worked: number;
  progress_percent: number;
  issues: string | null;
  next_plan: string | null;
  weather: string | null;
  worker_count: number;
  created_at: string;
}

export interface SafetyInspection {
  id: string;
  inspection_number: string;
  project_id: string;
  project_name?: string;
  project_number?: string;
  inspector_id: string;
  inspector_name?: string;
  inspection_type: string;
  location: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  findings: string | null;
  corrective_actions: string | null;
  inspection_date: string;
  due_date: string | null;
  completed_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface SafetyIncident {
  id: string;
  incident_number: string;
  project_id: string;
  project_name?: string;
  project_number?: string;
  reporter_id: string;
  reporter_name?: string;
  incident_type: string;
  severity: 'near_miss' | 'minor' | 'major' | 'critical';
  location: string;
  description: string;
  injury_count: number;
  root_cause: string | null;
  corrective_actions: string | null;
  status: 'reported' | 'investigating' | 'resolved' | 'closed';
  incident_date: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  projects: {
    total: number;
    planning: number;
    in_progress: number;
    completed: number;
    avg_progress: number;
  };
  work_orders: {
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
    urgent: number;
    high_priority: number;
  };
  blocks: {
    total: number;
    not_started: number;
    in_progress: number;
    completed: number;
    avg_progress: number;
  };
  safety: {
    total_inspections: number;
    scheduled_inspections: number;
    high_risk_inspections: number;
    total_incidents: number;
    open_incidents: number;
    total_injuries: number;
  };
  employees: {
    total: number;
    active: number;
  };
  department_workload: {
    department_name: string;
    department_code: string;
    total_orders: number;
    active_orders: number;
    avg_progress: number;
  }[];
}

export interface Activity {
  type: 'work_order' | 'inspection' | 'incident';
  reference: string;
  description: string;
  status: string;
  timestamp: string;
  actor: string;
}
