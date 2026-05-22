import { NavLink } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { NAV_ITEMS, APP_NAME, APP_SUBTITLE } from '../data/constants';

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-primary/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-primary text-cream flex flex-col
          transform transition-transform duration-300 ease-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="p-6 border-b border-cream/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-olive flex items-center justify-center">
              <Printer className="w-5 h-5 text-cream" />
            </div>
            <div>
              <p className="font-bold text-cream leading-tight">{APP_NAME}</p>
              <p className="text-xs text-cream/60">{APP_SUBTITLE}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-olive text-cream shadow-md'
                  : 'text-cream/75 hover:bg-cream/10 hover:text-cream'}`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-cream/10 text-xs text-cream/50">
          Internal · Admin & Owner
        </div>
      </aside>
    </>
  );
}
