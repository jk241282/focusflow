import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ListTodo, Timer, BarChart3,
  Trophy, Settings, LogOut, KanbanSquare,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const menuItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/tasks/board', icon: KanbanSquare, label: '任务看板' },
  { to: '/tasks/list', icon: ListTodo, label: '任务清单' },
  { to: '/pomodoro', icon: Timer, label: '番茄钟' },
  { to: '/statistics', icon: BarChart3, label: '数据统计' },
  { to: '/achievements', icon: Trophy, label: '成就' },
  { to: '/settings', icon: Settings, label: '设置' },
];

export default function Sidebar() {
  const { logout, user } = useAuthStore();
  const location = useLocation();

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 z-30">
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-tomato-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-primary-500/25">
            F
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">FocusFlow</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">专注 · 高效 · 成长</p>
          </div>
        </div>
      </div>

      {/* Nav menu */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                isActive || location.pathname.startsWith(item.to.split('/').slice(0, 2).join('/'))
                  ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info + Logout */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-deep-500 flex items-center justify-center text-white text-sm font-semibold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {user?.name || '用户'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <LogOut size={16} />
          <span>退出登录</span>
        </button>
      </div>
    </aside>
  );
}
