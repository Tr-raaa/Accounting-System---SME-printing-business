import { ArrowDownLeft, ArrowUpRight, Wallet, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function CashFlowSummary({ impacts, remainingBalance, paymentMethod }) {
  if (!impacts) return null;

  const items = [
    {
      label: 'Cash / Bank / QRIS movement',
      value: impacts.cash_movement,
      icon: ArrowDownLeft,
      hint: 'Debit to accounts 101, 102, or 103',
    },
    {
      label: 'Accounts receivable',
      value: impacts.accounts_receivable,
      icon: Wallet,
      hint: 'Debit to account 104',
      show: paymentMethod === 'credit' || impacts.accounts_receivable > 0,
    },
    {
      label: 'Revenue recognized',
      value: impacts.revenue_recognized,
      icon: TrendingUp,
      hint: 'Credit to revenue accounts 401–404',
      positive: true,
    },
  ];

  return (
    <div className="rounded-xl border border-primary/10 bg-cream/40 p-4 space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal">
        Accounting impact
      </p>
      {items
        .filter((i) => i.show !== false)
        .map((item) => (
          <div key={item.label} className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-white">
              <item.icon className="w-4 h-4 text-olive" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-primary">{item.label}</p>
              <p className="text-xs text-teal/70">{item.hint}</p>
            </div>
            <span className="text-sm font-bold text-olive">
              {item.positive ? (
                <span className="flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" />
                  {formatCurrency(item.value)}
                </span>
              ) : (
                formatCurrency(item.value)
              )}
            </span>
          </div>
        ))}
      {remainingBalance > 0 && (
        <p className="text-sm pt-2 border-t border-primary/10 text-rose font-medium">
          Remaining receivable: {formatCurrency(remainingBalance)}
        </p>
      )}
    </div>
  );
}
