import type { RouteObject } from "react-router";
import { createElement } from "react";
import { ROUTES } from "@shared/constants";
import AuthForm from "@features/auth/components/AuthForm";
import ProfileView from "@features/auth/views/ProfileView";
import GuestOnlyGuard from "@features/auth/components/GuestOnlyGuard";
import type { GuestOnlyGuardProps } from "@features/auth/components/GuestOnlyGuard";

export function createAuthRoutes(canReturnToManagement: GuestOnlyGuardProps["canReturnToManagement"]): RouteObject[] {
  return [
    { path: ROUTES.PROFILE, Component: ProfileView },
    { element: createElement(GuestOnlyGuard, { canReturnToManagement }), children: [
      { path: ROUTES.LOGIN, Component: () => createElement(AuthForm, { mode: "login" }) },
      { path: ROUTES.REGISTER, Component: () => createElement(AuthForm, { mode: "register" }) },
    ] },
  ];
}
