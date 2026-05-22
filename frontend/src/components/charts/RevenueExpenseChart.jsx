import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import EmptyState from '../ui/EmptyState';
import { BarChart3 } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function RevenueExpenseChart({ data = [] }) {
  const labels = data.map((d) => formatDate(d.date));

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: data.map((d) => d.revenue),
        backgroundColor: 'rgba(131, 153, 88, 0.85)',
        hoverBackgroundColor: '#839958',
        borderRadius: 8,
        borderSkipped: false,
      },
      {
        label: 'Expense',
        data: data.map((d) => d.expense),
        backgroundColor: 'rgba(211, 150, 140, 0.85)',
        hoverBackgroundColor: '#D3968C',
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#0A3323',
          font: { family: 'Inter', size: 12 },
          padding: 16,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#0A3323',
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#105666', font: { size: 11 } } },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(10, 51, 35, 0.06)' },
        ticks: {
          color: '#105666',
          callback: (v) =>
            new Intl.NumberFormat('en-US', {
              notation: 'compact',
              compactDisplay: 'short',
            }).format(v),
        },
      },
    },
  };

  return (
    <div className="h-72 sm:h-64">
      {data.length === 0 ? (
        <EmptyState
          title="No chart data yet"
          message="Income and expense from the last 7 days will appear here."
          icon={BarChart3}
        />
      ) : (
        <Bar data={chartData} options={options} />
      )}
    </div>
  );
}
