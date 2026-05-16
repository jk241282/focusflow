import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Timer, ListTodo, Trophy } from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '首页' },
  { to: '/tasks/list', icon: ListTodo, label: '任务' },
  { to: '/pomodoro', icon: Timer, label: '专注' },
  { to: '/statistics', icon: Trophy, label: '统计' },
];

export default function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 z-30 safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
                isActive
                  ? 'text-primary-500'
                  : 'text-gray-400 dark:text-gray-500'
              }`
            }
          >
            <item.icon size={22} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
