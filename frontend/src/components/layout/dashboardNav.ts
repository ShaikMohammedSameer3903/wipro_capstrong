import { createElement } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CheckSquare,
  Clock,
  FileText,
  FolderKanban,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { DashboardNavItem } from './DashboardLayout';

function icon(Component: typeof LayoutDashboard) {
  return createElement(Component, { className: 'h-4 w-4' });
}

export const CUSTOMER_NAV_ITEMS: DashboardNavItem[] = [
  { to: '/customer/dashboard', label: 'Overview', icon: icon(LayoutDashboard), end: true },
  { to: '/customer/profile', label: 'My Profile', icon: icon(UserCheck) },
  { to: '/customer/saved', label: 'Saved Properties', icon: icon(Heart) },
  { to: '/customer/compare', label: 'Compare Properties', icon: icon(GitCompareArrows) },
  { to: '/customer/enquiries', label: 'My Enquiries', icon: icon(MessageSquare) },
  { to: '/customer/visits', label: 'Scheduled Visits', icon: icon(CalendarCheck) },
  { to: '/customer/notifications', label: 'Notifications', icon: icon(Bell) },
];

export const AGENT_NAV_ITEMS: DashboardNavItem[] = [
  { to: '/agent/dashboard', label: 'Agent Overview', icon: icon(LayoutDashboard), end: true },
  { to: '/agent/properties', label: 'My Properties', icon: icon(Building2) },
  { to: '/agent/properties/new', label: 'Add Property', icon: icon(PlusCircle) },
  { to: '/agent/enquiries', label: 'Property Enquiries', icon: icon(MessageSquare) },
  { to: '/agent/visits', label: 'Visit Requests', icon: icon(CalendarCheck) },
  { to: '/agent/availability', label: 'Availability Hours', icon: icon(Clock) },
  { to: '/agent/notifications', label: 'Notifications', icon: icon(Bell) },
  { to: '/agent/profile', label: 'Agent Profile & Verification', icon: icon(ShieldCheck) },
];

export const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { to: '/admin/dashboard', label: 'Admin Overview', icon: icon(LayoutDashboard), end: true },
  { to: '/admin/users', label: 'User Management', icon: icon(Users) },
  { to: '/admin/agents', label: 'Agent Management', icon: icon(UserCheck) },
  { to: '/admin/properties', label: 'Property Management', icon: icon(Building2) },
  { to: '/admin/approvals', label: 'Property Approvals', icon: icon(CheckSquare) },
  { to: '/admin/enquiries', label: 'Enquiry Management', icon: icon(MessageSquare) },
  { to: '/admin/visits', label: 'Visit Management', icon: icon(CalendarCheck) },
  { to: '/admin/categories', label: 'Category Management', icon: icon(FolderKanban) },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: icon(BarChart3) },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: icon(FileText) },
  { to: '/admin/settings', label: 'System Settings', icon: icon(Settings) },
];
