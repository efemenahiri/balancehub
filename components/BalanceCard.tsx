
import React from 'react';

interface BalanceCardProps {
  label: string;
  amount: number;
  type: 'income' | 'expense' | 'total';
}

const BalanceCard: React.FC<BalanceCardProps> = ({ label, amount, type }) => {
  const getColors = () => {
    switch (type) {
      case 'income': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'expense': return 'text-rose-600 bg-rose-50 border-rose-100';
      default: return 'text-slate-900 bg-white border-slate-200';
    }
  };

  return (
    <div className={`p-6 rounded-2xl border ${getColors()} transition-all hover:shadow-md`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <h3 className="text-2xl font-bold mt-1">
        ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </h3>
    </div>
  );
};

export default BalanceCard;
