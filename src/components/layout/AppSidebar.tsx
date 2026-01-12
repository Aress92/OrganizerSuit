import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  FileText,
  ArrowRightLeft,
  Tags,
  PiggyBank,
  BarChart3,
  Download,
  Settings,
  ChevronRight,
  LucideIcon,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface NavItemType {
  titleKey: string;
  url: string;
  icon: LucideIcon;
}

const mainItems: NavItemType[] = [
  { titleKey: 'links.dashboard', url: '/', icon: LayoutDashboard },
];

const managementItems: NavItemType[] = [
  { titleKey: 'links.dayPlan', url: '/day-plan', icon: CalendarDays },
  { titleKey: 'links.tasks', url: '/tasks', icon: CheckSquare },
  { titleKey: 'links.projects', url: '/projects', icon: FolderKanban },
  { titleKey: 'links.notes', url: '/notes', icon: FileText },
];

const financeItems: NavItemType[] = [
  { titleKey: 'links.transactions', url: '/transactions', icon: ArrowRightLeft },
  { titleKey: 'links.categories', url: '/categories', icon: Tags },
  { titleKey: 'links.budgets', url: '/budgets', icon: PiggyBank },
  { titleKey: 'links.reports', url: '/reports', icon: BarChart3 },
];

const otherItems: NavItemType[] = [
  { titleKey: 'links.importExport', url: '/import-export', icon: Download },
  { titleKey: 'links.settings', url: '/settings', icon: Settings },
];

export const AppSidebar: React.FC = () => {
  const location = useLocation();
  const { state } = useSidebar();
  const { t } = useTranslation('sidebar');
  const isCollapsed = state === 'collapsed';

  const isActive = (url: string) => location.pathname === url;
  const isGroupActive = (items: NavItemType[]) =>
    items.some(item => location.pathname === item.url);

  const NavItem = ({ item }: { item: NavItemType }) => {
    const title = t(item.titleKey);
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={isActive(item.url)}
          tooltip={isCollapsed ? title : undefined}
        >
          <Link to={item.url}>
            <item.icon className="h-4 w-4" />
            <span>{title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-sidebar-foreground">OrganizerSuit</span>
              <span className="text-xs text-muted-foreground">v1.0.0</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <NavItem key={item.url} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Collapsible defaultOpen={isGroupActive(managementItems)} className="group/collapsible">
          <SidebarGroup>
            <CollapsibleTrigger asChild>
              <SidebarGroupLabel className="cursor-pointer hover:bg-sidebar-accent/50 rounded-md transition-colors">
                <span>{t('groups.management')}</span>
                <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {managementItems.map((item) => (
                    <NavItem key={item.url} item={item} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        <Collapsible defaultOpen={isGroupActive(financeItems)} className="group/collapsible">
          <SidebarGroup>
            <CollapsibleTrigger asChild>
              <SidebarGroupLabel className="cursor-pointer hover:bg-sidebar-accent/50 rounded-md transition-colors">
                <span>{t('groups.finance')}</span>
                <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {financeItems.map((item) => (
                    <NavItem key={item.url} item={item} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {otherItems.map((item) => (
                <NavItem key={item.url} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        {!isCollapsed && (
          <div className="text-xs text-muted-foreground">
            © 2026 OrganizerSuit SOFT&SERVICE Dominik Wrona
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};
