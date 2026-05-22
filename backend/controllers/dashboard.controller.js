import * as dashboardService from '../services/dashboard.service.js';

export async function getSummary(_req, res) {
  const data = await dashboardService.getDashboardSummary();
  res.json({ success: true, data });
}
