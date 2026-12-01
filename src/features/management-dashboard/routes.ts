import { createElement } from "react";
import type { RouteObject } from "react-router";
import { ProtectedRoute } from "@features/auth/contract";
import ManagementLayout from "@/core/layouts/ManagementLayout";
import ManagementDashboardView from "@features/management-dashboard/views/ManagementDashboardView";
import { ROUTES } from "@shared/constants";

export const ManagementDashboardRoutes: RouteObject[] = [{
  element: createElement(ProtectedRoute, { allowedRoles: ["CONTENT_MANAGER"] }),
  children: [{
    path: ROUTES.ADMIN_DASHBOARD,
    Component: ManagementLayout,
    children: [{ index: true, Component: ManagementDashboardView }],
  }],
}];
