import * as React from "react";
import { ChevronDown, ChevronRight, LayoutDashboard, LogOut, Menu, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { ROUTES } from "@shared/constants";
import { HasRole, profileService } from "@features/auth/contract";
import { useAuth } from "@shared/hooks";
import { BENEFITS_SUBMENU, matchLearningRoute } from "./learningNav";

function getDisplayName(email?: string): string {
  if (!email) return "bạn";
  const name = email.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  return name || "bạn";
}

function getInitials(value: string): string {
  return value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

interface LearningTopBarProps {
  onMenuOpen: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
}

export default function LearningTopBar({ onMenuOpen, menuButtonRef }: LearningTopBarProps) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accountOpen, setAccountOpen] = React.useState(false);
  const accountRef = React.useRef<HTMLDivElement>(null);
  const accountButtonRef = React.useRef<HTMLButtonElement>(null);
  const [profileName, setProfileName] = React.useState<{ generation: number; name: string | null } | null>(null);
  const displayName = (profileName?.generation === auth.identityGeneration ? profileName.name : null) || getDisplayName(auth.user?.email);
  React.useEffect(() => {
    if (!auth.isAuthenticated) return;
    const controller = new AbortController();
    const generation = auth.identityGeneration;
    void profileService.me(controller.signal).then((profile) => {
      if (!controller.signal.aborted) setProfileName({ generation, name: profile.displayName });
    }).catch(() => { /* Keep the email-prefix fallback if profile is unavailable. */ });
    return () => controller.abort();
  }, [auth.isAuthenticated, auth.identityGeneration]);
  const activeRoute = matchLearningRoute(location.pathname);
  const currentLabel = activeRoute?.item.label ?? (location.pathname === ROUTES.PROFILE ? "Hồ sơ cá nhân" : "Không gian học tập");
  const parents = activeRoute?.submenu ? [activeRoute.section.label, activeRoute.submenu.label].filter(Boolean) : [];

  React.useEffect(() => {
    if (!accountOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target)) {
        setAccountOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [accountOpen]);

  const openSignIn = () => {
    setAccountOpen(false);
    void navigate(ROUTES.LOGIN, {
      state: { from: { pathname: location.pathname, search: location.search, hash: location.hash } },
    });
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    await auth.logout();
    await navigate(ROUTES.LOGIN, { replace: true });
  };

  const accountActionClass = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-on-surface hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary";

  return (
    <header className="z-20 h-16 w-full shrink-0 border-b border-app-shell-divider bg-surface-container-lowest">
      <div className="flex h-full items-center justify-between gap-3 px-4 md:gap-6 md:px-6 xl:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Mở điều hướng"
            onClick={onMenuOpen}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-on-surface hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary md:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <nav aria-label="Đường dẫn" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-2 text-sm text-on-surface-variant">
              {parents.map((parent) => (
                <li key={parent} className="hidden shrink-0 items-center gap-2 lg:flex">
                  {parent}<ChevronRight className="size-4" aria-hidden="true" />
                </li>
              ))}
              <li aria-current="page" className="truncate font-semibold text-on-surface">{currentLabel}</li>
            </ol>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div ref={accountRef} className="relative">
            <button
              ref={accountButtonRef}
              type="button"
              aria-label={auth.isAuthenticated ? "Menu tài khoản" : auth.isLoading ? "Tài khoản đang tải" : "Đăng nhập"}
              aria-expanded={accountOpen}
              aria-controls="learner-account-actions"
              onClick={() => setAccountOpen((current) => !current)}
              className="flex min-h-11 items-center gap-2 rounded-lg p-1.5 text-left text-sm font-semibold text-on-surface hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary" aria-hidden="true">
                {auth.isAuthenticated ? getInitials(auth.user?.email ?? "") : <UserRound className="size-4" />}
              </span>
              <span className="hidden max-w-44 truncate md:inline">{auth.isAuthenticated ? displayName : auth.isLoading ? "Đang tải" : "Tài khoản"}</span>
              <ChevronDown className="size-4 text-on-surface-variant" aria-hidden="true" />
            </button>
            {accountOpen && (
              <div id="learner-account-actions" className="absolute right-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-app-shell-divider bg-surface-container-lowest p-1.5 shadow-md">
                {auth.isAuthenticated ? (
                  <>
                    <div className="mb-1 border-b border-app-shell-divider px-3 py-2">
                      <p className="truncate text-sm font-semibold">{displayName}</p>
                      <p className="break-all text-xs text-on-surface-variant">{auth.user?.email}</p>
                    </div>
                    <HasRole allowedRoles={["CONTENT_MANAGER"]}>
                      <Link to={ROUTES.ADMIN_DASHBOARD}
                        onClick={() => setAccountOpen(false)} className={accountActionClass}>
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        Trang quản trị
                      </Link>
                    </HasRole>
                    <Link to={ROUTES.PROFILE} onClick={() => setAccountOpen(false)} className={accountActionClass}>
                      <UserRound className="size-4" aria-hidden="true" />
                      Hồ sơ cá nhân
                    </Link>
                    <div className="my-1 border-t border-app-shell-divider pt-1">
                      {BENEFITS_SUBMENU.items.filter((item) => item.to && (!item.requiresAuth || auth.isAuthenticated)).map((item) => (
                        <Link key={item.id} to={item.to!} onClick={() => setAccountOpen(false)} className={accountActionClass}>
                          <item.icon className="size-4" aria-hidden="true" />{item.label}
                        </Link>
                      ))}
                    </div>
                    <button type="button" onClick={() => { void handleSignOut(); }} className={accountActionClass + " text-error"}>
                      <LogOut className="size-4" aria-hidden="true" />
                      Đăng xuất
                    </button>
                  </>
                ) : (
                  <>
                    <Link to={ROUTES.SUBSCRIPTION} onClick={() => setAccountOpen(false)} className={accountActionClass}>
                      <BENEFITS_SUBMENU.icon className="size-4" aria-hidden="true" />
                      Gói học
                    </Link>
                    <button type="button" onClick={openSignIn} className={accountActionClass}>
                      <UserRound className="size-4" aria-hidden="true" />
                      Đăng nhập
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
