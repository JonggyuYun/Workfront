import express from 'express';
import cors from 'cors';
import { getDatabase } from './database';
import { projectRoutes } from './routes/projects';
import { workOrderRoutes } from './routes/workOrders';
import { employeeRoutes } from './routes/employees';
import { blockRoutes } from './routes/blocks';
import { safetyRoutes } from './routes/safety';
import { dashboardRoutes } from './routes/dashboard';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 데이터베이스 초기화
getDatabase();

// API 라우트
app.use('/api/projects', projectRoutes);
app.use('/api/work-orders', workOrderRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/blocks', blockRoutes);
app.use('/api/safety', safetyRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 헬스 체크
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: '한화오션 Workfront API' });
});

app.listen(PORT, () => {
  console.log(`한화오션 Workfront 서버가 포트 ${PORT}에서 실행 중입니다.`);
});

export default app;
