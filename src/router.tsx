import { AssessmentManagementRoutes, AssessmentRoutes } from "@features/assessment/routes";
import { PostRoutes } from "@features/Post/routes";
import { matchRoutes, useRoutes, type RouteObject } from "react-router";
import { ProducsRoute } from "@/features/Product/routes";
import { GrammarManagementRoutes, GrammarRoutes } from "@features/grammar/routes";
import {
  TopicCatalogRoutes,
  TopicDetailRoutes,
  TopicManagementRoutes,
  MyTopicsRoutes,
  TopicStandaloneRoutes,
} from "@features/topic/routes";
import { LearningPathRoutes, LearningPathManagementRoutes } from "@features/learning-path/routes";
import {
  SubscriptionLearnerRoutes,
  SubscriptionManagementRoutes,
} from "@features/subscription/routes";
import { createAuthRoutes } from "@features/auth/routes";
import { hasRequiredRole, type AuthUserRole } from "@features/auth/contract";
import { SpeakingRoutes } from "@features/speaking/routes";
import LearningLayout from "@/core/layouts/LearningLayout";
import LandingEntryView from "@features/landing-page/views/LandingEntryView";
import { PlacementManagementRoutes, PlacementRoutes } from "@features/placement/routes";
import { LandingPageRoutes } from "@features/landing-page/routes";
import { PublicResourceLayout } from "@features/landing-page/views/PublicResourceLayout";
import { ROUTES } from "@shared/constants";
import LearnerHomeRoute from "./LearnerHomeRoute";
import { UserManagementRoutes } from "@features/user-management/routes";
import { ManagementDashboardRoutes } from "@features/management-dashboard/routes";

const managementRouteGroups = [
  {
    requiredRole: "CONTENT_MANAGER",
    routes: [
      ...ManagementDashboardRoutes,
      ...AssessmentManagementRoutes,
      ...TopicManagementRoutes,
      ...LearningPathManagementRoutes,
      ...GrammarManagementRoutes,
    ],
  },
  {
    requiredRole: "ADMIN",
    routes: [...SubscriptionManagementRoutes, ...PlacementManagementRoutes, ...UserManagementRoutes],
  },
] satisfies { requiredRole: AuthUserRole; routes: RouteObject[] }[];

function canReturnToManagement(pathname: string, role: AuthUserRole | null): boolean {
  return managementRouteGroups.some(({ requiredRole, routes }) => {
    if (!hasRequiredRole(role, [requiredRole])) return false;
    const matches = matchRoutes(routes, pathname);
    return matches !== null && matches.every(({ route }) => !route.path?.endsWith("*"));
  });
}

export const appRoutes = [
  ...createAuthRoutes(canReturnToManagement),
  {
    path: ROUTES.HOME,
    Component: LandingEntryView,
    children: [{ index: true, Component: LearnerHomeRoute }],
  },
  ...LandingPageRoutes,
  ...PostRoutes,
  ...ProducsRoute,
  {
    Component: PublicResourceLayout,
    children: [...GrammarRoutes, ...TopicCatalogRoutes],
  },
  {
    element: <PublicResourceLayout standalone />,
    children: TopicDetailRoutes,
  },
  {
    Component: LearningLayout,
    children: [
      ...MyTopicsRoutes,
      ...LearningPathRoutes,
      ...SubscriptionLearnerRoutes,
    ],
  },
  ...AssessmentRoutes,
  ...TopicStandaloneRoutes,
  ...SpeakingRoutes,
  ...PlacementRoutes,
  ...managementRouteGroups.flatMap(({ routes }) => routes),
];

export const AppRouter = () => {
  const element = useRoutes(appRoutes);
  return element;
};
