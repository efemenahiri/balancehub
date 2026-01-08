
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Transaction, TransactionType, Category } from './types';
import { Icons } from './constants';
import { getFinancialInsights } from './services/geminiService';
import BalanceCard from './components/BalanceCard';
import TransactionForm from './components/TransactionForm';
import ChartsView from './components/ChartsView';
import AuthModal from './components/AuthModal';

interface User {
  name: string;
  email: string;
  avatar: string;
}

type ViewState = 'home' | 'dashboard' | 'history';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<string>('');
  const [isInsightLoading, setIsInsightLoading] = useState<boolean>(false);
  const [view, setView] = useState<ViewState>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Navigation Refs
  const formRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const totals = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [transactions]);

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const handleRefreshInsights = async () => {
    setIsInsightLoading(true);
    const result = await getFinancialInsights(transactions);
    setInsights(result);
    setIsInsightLoading(false);
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return;
    ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // If it's the form, add a temporary pulse effect
    if (ref === formRef) {
      ref.current.classList.add('ring-4', 'ring-indigo-500/20');
      setTimeout(() => {
        ref.current?.classList.remove('ring-4', 'ring-indigo-500/20');
      }, 2000);
    }
  };

  const handleNavClick = (newView: ViewState) => {
    if (view === newView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setView(newView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleHeroAction = (target: 'form' | 'dashboard') => {
    setView('dashboard');
    // Allow state update to render elements before scrolling
    setTimeout(() => {
      if (target === 'form') scrollToSection(formRef);
      if (target === 'dashboard') scrollToSection(dashboardRef);
    }, 100);
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
  };

  useEffect(() => {
    if (transactions.length > 0 && !insights) {
      handleRefreshInsights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions.length]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Auth Modal Overlay */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin}
      />

      {/* Header */}
      <header className="sticky top-0 z-40 glass-morphism border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer group" 
            onClick={() => handleNavClick('home')}
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
              <Icons.Wallet className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 hidden sm:block">BalanceHub</span>
          </div>
          
          <nav className="flex items-center space-x-1 sm:space-x-4">
            <div className="relative flex items-center bg-slate-100/60 p-1 rounded-xl mr-2 sm:mr-4">
              {/* Sliding Background Indicator */}
              <div 
                className="absolute h-8 bg-white rounded-lg shadow-sm transition-all duration-300 ease-out z-0"
                style={{
                  width: view === 'home' ? '64px' : view === 'dashboard' ? '96px' : '84px',
                  transform: view === 'home' ? 'translateX(0px)' : view === 'dashboard' ? 'translateX(64px)' : 'translateX(160px)',
                  left: '4px'
                }}
              />
              
              <button 
                onClick={() => handleNavClick('home')}
                className={`relative z-10 w-16 py-1.5 text-sm font-bold transition-colors duration-300 ${view === 'home' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Home
              </button>
              <button 
                onClick={() => handleNavClick('dashboard')}
                className={`relative z-10 w-24 py-1.5 text-sm font-bold transition-colors duration-300 ${view === 'dashboard' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => handleNavClick('history')}
                className={`relative z-10 w-21 px-4 py-1.5 text-sm font-bold transition-colors duration-300 ${view === 'history' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                History
              </button>
            </div>

            {user ? (
              <div className="flex items-center space-x-3 group relative">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-slate-900 leading-none">{user.name}</p>
                  <button onClick={handleLogout} className="text-[10px] text-slate-400 hover:text-rose-500 font-bold uppercase tracking-wider transition-colors">Log Out</button>
                </div>
                <div className="w-10 h-10 rounded-xl border-2 border-indigo-100 p-0.5 overflow-hidden ring-2 ring-white cursor-pointer group-hover:ring-indigo-100 transition-all">
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-lg" />
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95"
              >
                <Icons.Lock className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Landing/Home View */}
      {view === 'home' && (
        <section className="bg-white border-b border-slate-100 py-16 sm:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              <span>Smart Financial Tracking</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight">
              {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Understand your money,'} 
              <br/><span className="text-indigo-600">{user ? "Review your status." : "at a glance."}</span>
            </h1>
            <p className="mt-6 text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
              BalanceHub gives you the clarity to grow your wealth with confidence. 
              Track spending, visualize income, and get AI-powered insights instantly.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => handleHeroAction('form')}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-200 transition-all active:scale-95"
              >
                Track Your Finances
              </button>
              <button 
                onClick={() => handleHeroAction('dashboard')}
                className="px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all active:scale-95"
              >
                {transactions.length > 0 ? 'Back to Dashboard' : 'View Dashboard'}
              </button>
            </div>

            {/* Feature Teaser Cards */}
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { title: 'Intuitive Logging', desc: 'Add transactions in seconds with smart categories.', icon: Icons.Plus },
                    { title: 'Data Visuals', desc: 'See where your money goes with beautiful charts.', icon: Icons.Chart },
                    { title: 'AI Advisory', desc: 'Personalized advice based on your real spending.', icon: Icons.Sparkles }
                ].map((feature, i) => (
                    <div key={i} className="p-8 bg-slate-50 rounded-3xl text-left border border-slate-100 hover:border-indigo-100 transition-colors group">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                            <feature.icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
                    </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Dashboard View */}
      {view === 'dashboard' && (
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sidebar / Form Column */}
            <div className="lg:col-span-4 space-y-6">
              <div 
                ref={formRef} 
                className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-all duration-500"
              >
                <h2 className="text-lg font-bold mb-6 flex items-center">
                  <Icons.Plus className="w-5 h-5 mr-2 text-indigo-600" />
                  Add Transaction
                </h2>
                <TransactionForm onAdd={addTransaction} />
              </div>

              <div className="bg-indigo-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden group">
                <Icons.Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-indigo-400 opacity-20 group-hover:rotate-12 transition-transform duration-500" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-bold flex items-center">
                          AI Insights
                      </h2>
                      <button 
                          onClick={handleRefreshInsights}
                          disabled={isInsightLoading}
                          className="text-indigo-200 hover:text-white transition-colors disabled:opacity-50"
                      >
                          <svg className={`w-4 h-4 ${isInsightLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                      </button>
                  </div>
                  {isInsightLoading ? (
                    <div className="space-y-2 py-4">
                      <div className="h-4 bg-indigo-800 rounded w-full animate-pulse"></div>
                      <div className="h-4 bg-indigo-800 rounded w-5/6 animate-pulse"></div>
                      <div className="h-4 bg-indigo-800 rounded w-4/6 animate-pulse"></div>
                    </div>
                  ) : (
                    <div className="text-sm text-indigo-100 leading-relaxed whitespace-pre-line">
                      {insights || (transactions.length > 0 ? "Analyzing your latest patterns..." : "Add some transactions to see AI-powered financial patterns and advice.")}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Main Dashboard Column */}
            <div className="lg:col-span-8 space-y-8" ref={dashboardRef}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <BalanceCard label="Total Balance" amount={totals.balance} type="total" />
                <BalanceCard label="Monthly Income" amount={totals.income} type="income" />
                <BalanceCard label="Monthly Expenses" amount={totals.expense} type="expense" />
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold mb-6 flex items-center">
                  <Icons.Chart className="w-5 h-5 mr-2 text-indigo-600" />
                  Financial Analytics
                </h2>
                <ChartsView transactions={transactions} />
              </div>
            </div>
          </div>
        </main>
      )}

      {/* History View */}
      {view === 'history' && (
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center">
                <Icons.History className="w-5 h-5 mr-2 text-indigo-600" />
                Transaction History
              </h2>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 px-3 py-1 rounded-full">
                {transactions.length} items
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-8 py-4">Date</th>
                    <th className="px-8 py-4">Description</th>
                    <th className="px-8 py-4">Category</th>
                    <th className="px-8 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-12 text-center text-slate-400">
                        No transactions yet. <button onClick={() => setView('dashboard')} className="text-indigo-600 font-bold">Start tracking now.</button>
                      </td>
                    </tr>
                  ) : (
                    transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-8 py-4 text-sm text-slate-500">
                          {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-8 py-4 font-medium text-slate-900">
                          {t.description}
                        </td>
                        <td className="px-8 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            t.type === TransactionType.INCOME 
                              ? 'bg-emerald-50 text-emerald-600' 
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {t.category}
                          </span>
                        </td>
                        <td className={`px-8 py-4 text-right font-bold ${
                          t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'
                        }`}>
                          {t.type === TransactionType.EXPENSE ? '-' : '+'}${t.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => handleNavClick('home')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Icons.Wallet className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">BalanceHub</span>
          </div>
          <div className="flex space-x-6 text-sm text-slate-500">
            <button onClick={() => handleNavClick('home')} className="hover:text-indigo-600 transition-colors">Home</button>
            <button onClick={() => handleNavClick('dashboard')} className="hover:text-indigo-600 transition-colors">Dashboard</button>
            <button onClick={() => handleNavClick('history')} className="hover:text-indigo-600 transition-colors">History</button>
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
          </div>
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} BalanceHub. For demonstration purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
