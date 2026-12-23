import { useRef, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { cn } from '../../utils/cn';

export interface DashboardNavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

interface DashboardLayoutProps {
  title: string;
  subtitle: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
}

export function DashboardLayout({
  title,
  subtitle,
  navItems,
  children,
}: DashboardLayoutProps) {
  const layoutRef = useRef<HTMLDivElement>(null);
  usePageEntrance(layoutRef, '.eh-dash-panel');

  return (
    <div ref={layoutRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="eh-dash-panel h-fit rounded-2xl border border-[#e3e8f0] bg-white p-4 shadow-xs">
          <div className="border-b border-[#e3e8f0] pb-3">
            <h2 className="text-base font-bold text-[#0e1a2b]">{title}</h2>
            <p className="text-xs text-[#6b778a]">{subtitle}</p>
          </div>
          <nav className="mt-3 flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]',
                    isActive
                      ? 'bg-[#1667c8] text-white shadow-xs'
                      : 'text-[#3f4d63] hover:bg-[#f6f8fc] hover:text-[#0e1a2b]'
                  )
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="eh-dash-panel lg:col-span-3 space-y-6">{children}</div>
      </div>
    </div>
  );
}
