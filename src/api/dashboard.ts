import { http } from '@/lib/http';
import type { DashboardData } from '@/types';

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await http.get<DashboardData>('/dashboard');
  return data;
}
