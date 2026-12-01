import { Outlet } from "react-router";
import ManagementSidebar from "./components/ManagementSidebar";
import ManagementTopBar from "./components/ManagementTopBar";

export default function ManagementLayout({ title, brand, userName, userRole, sidebarClassName }: { title?: string; brand?: string; userName?: string; userRole?: string; sidebarClassName?: string } = {}) {
  return (
    <div className="flex h-screen overflow-hidden bg-surface text-on-surface">
      <ManagementSidebar className={sidebarClassName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <ManagementTopBar title={title} brand={brand} userName={userName} userRole={userRole} />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
