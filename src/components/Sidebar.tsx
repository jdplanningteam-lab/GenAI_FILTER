"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Activity, ShieldCheck, Settings, Server,
  ChevronDown, User, Wrench, Bell,
} from "lucide-react";
import Logo from "./Logo";

/* ── Top Nav ── */
const topNav = [
  { key: "/", label: "대시보드", icon: LayoutDashboard },
  { key: "/monitoring", label: "모니터링", icon: Activity },
  { key: "/policy", label: "정책 관리", icon: ShieldCheck },
  { key: "/settings", label: "환경 설정", icon: Settings },
  { key: "/system", label: "시스템 현황", icon: Server },
  { key: "/license", label: "시스템 Tools", icon: Wrench },
];

/* ── Left Nav structure (matches HTML prototype) ── */
interface LnbGroup { label: string; badge?: string; items: LnbItem[]; }
interface LnbItem {
  href: string;
  label: string;
  disabled?: boolean;
  children?: { href: string; label: string; disabled?: boolean }[];
}

const lnbMap: Record<string, LnbGroup[]> = {
  "/monitoring": [
    { label: "모니터링", items: [
      { href: "/monitoring/integrated", label: "통합 모니터링" },
      { href: "#", label: "로그 모니터링", children: [
        { href: "/monitoring/prompt-logs", label: "프롬프트 운영 로그" },
        { href: "/monitoring/risk-logs", label: "프롬프트 위험 로그" },
      ]},
    ]},
  ],
  "/policy": [
    { label: "정책 관리", items: [
      { href: "/policy/ai-service", label: "생성형 AI 정책" },
      { href: "/policy/privacy", label: "개인/민감정보 정책", disabled: true },
      { href: "/policy/user-pattern", label: "사용자 패턴 정책", disabled: true },
    ]},
  ],
  "/settings": [
    { label: "환경 설정", items: [
      { href: "/settings/engines", label: "엔진 관리" },
      { href: "/settings/filter-servers", label: "필터 서버 관리" },
      { href: "/settings/services", label: "생성형 AI 관리" },
      { href: "/settings/users", label: "사용자 관리" },
      { href: "/settings/admins", label: "관리자 설정" },
      { href: "/settings/alerts", label: "알림 설정" },
      { href: "/settings/smtp", label: "SMTP 설정", disabled: true },
      { href: "/settings/security", label: "보안 설정", disabled: true },
      { href: "/settings/audit-log", label: "감사 로그", disabled: true },
      { href: "/settings/license-info", label: "라이선스 정보", disabled: true },
    ]},
  ],
  "/system": [
    { label: "시스템 현황", items: [
      { href: "/system/resources", label: "자원 관리" },
      { href: "/system/status", label: "자원 현황 조회" },
      { href: "/system/watchdog", label: "장애 대응 설정" },
    ]},
  ],
  "/license": [
    { label: "시스템 Tools", items: [
      { href: "/settings/license", label: "라이선스 관리" },
      { href: "/settings/certificates", label: "인증서 관리" },
      { href: "/settings/etc", label: "기타 설정" },
    ]},
  ],
};

const topNavLinks: Record<string, string> = {
  "/": "/",
  "/monitoring": "/monitoring/integrated",
  "/policy": "/policy/ai-service",
  "/settings": "/settings/engines",
  "/system": "/system/resources",
  "/license": "/settings/license",
};

function getActiveTopNav(pathname: string): string {
  if (pathname === "/") return "/";
  if (pathname === "/settings/license" || pathname === "/settings/certificates" || pathname === "/settings/etc") return "/license";
  if (pathname.startsWith("/monitoring")) return "/monitoring";
  if (pathname.startsWith("/policy")) return "/policy";
  if (pathname.startsWith("/settings")) return "/settings";
  if (pathname.startsWith("/system")) return "/system";
  return "/";
}

/* ── Collapsible parent item ── */
function LnbParentItem({ item, pathname }: { item: LnbItem; pathname: string }) {
  const hasActiveChild = item.children?.some((c) => pathname === c.href) ?? false;
  const [open, setOpen] = useState(true);

  return (
    <>
      <li>
        <button
          onClick={() => setOpen(!open)}
          className={`w-full flex items-center justify-between px-4 py-[7px] text-[13px] font-semibold border-l-[3px] transition-colors ${
            hasActiveChild
              ? "text-[var(--or)] bg-[var(--or-lt)] border-l-[var(--or)]"
              : "text-[var(--g600)] border-l-transparent hover:bg-[var(--g50)] hover:text-[var(--g800)]"
          }`}
        >
          {item.label}
          <ChevronDown className={`w-[13px] h-[13px] opacity-50 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </li>
      {open && item.children && (
        <ul>
          {item.children.map((child) => {
            const active = pathname === child.href || (child.href !== "/" && pathname.startsWith(child.href + "/"));
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  className={`block pl-[30px] pr-3 py-[6px] text-[12.5px] border-l-[3px] transition-colors ${
                    active
                      ? "text-[var(--or)] font-semibold bg-[var(--or-lt)] border-l-[var(--or)]"
                      : "text-[var(--g500)] border-l-transparent hover:bg-[var(--g50)] hover:text-[var(--g700)]"
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const activeTop = getActiveTopNav(pathname);
  const lnbGroups = lnbMap[activeTop] || null;

  return (
    <>
      {/* ── HEADER ── */}
      <header
        className="fixed top-0 left-0 right-0 z-[200] h-[58px] bg-white flex items-center"
        style={{ boxShadow: "0 1px 0 var(--g200), 0 2px 8px rgba(0,0,0,.06)" }}
      >
        {/* Brand */}
        <div className="flex items-center px-[18px] border-r border-[var(--g200)] h-full min-w-[210px] gap-[10px]">
          <Link href="/" className="flex items-center gap-2">
            <Logo size={32} />
            <div className="flex items-baseline gap-0">
              <span className="text-[18px] font-black text-[var(--or)] tracking-tight">GenAI</span>
              <span className="text-[18px] font-black text-[var(--g800)] tracking-tight ml-[4px]">필터</span>
              <span className="text-[14px] font-bold text-[var(--g500)] ml-[3px]">V1.0</span>
            </div>
          </Link>
        </div>

        {/* GNB */}
        <nav className="flex items-center flex-1 h-full px-[6px]">
          {topNav.map((item) => {
            const active = activeTop === item.key;
            return (
              <Link
                key={item.key}
                href={topNavLinks[item.key]}
                className={`flex items-center gap-[6px] px-4 h-[58px] text-[14.5px] font-medium border-b-2 transition-all whitespace-nowrap ${
                  active
                    ? "text-[var(--or)] border-b-[var(--or)] font-semibold"
                    : "text-[var(--g600)] border-b-transparent hover:text-[var(--g800)]"
                }`}
              >
                <item.icon className="w-[15px] h-[15px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User area */}
        <div className="flex items-center gap-1 px-[14px] border-l border-[var(--g200)] h-full">
          <button className="p-[7px] rounded-[var(--r)] text-[var(--g500)] hover:bg-[var(--g100)] hover:text-[var(--g800)] transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-[2px] right-[2px] bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">5</span>
          </button>
          <button className="flex items-center gap-[7px] px-[10px] py-[6px] rounded-[var(--r)] text-[14px] font-medium text-[var(--g700)] hover:bg-[var(--g100)] transition-colors">
            <User className="w-5 h-5" />
            최정현 님
            <ChevronDown className="w-[13px] h-[13px]" />
          </button>
        </div>
      </header>

      {/* ── LNB ── */}
      {lnbGroups && (
        <aside className="fixed top-[58px] left-0 w-[210px] bottom-0 bg-white border-r border-[var(--g200)] z-[100] overflow-y-auto">
          <ul className="py-2">
            {lnbGroups.map((group, gi) => (
              <li key={group.label + gi}>
                {/* Block header */}
                <div
                  className={`flex items-center gap-[6px] px-[14px] py-[7px] text-[10.5px] font-bold text-[var(--g700)] bg-[var(--g50)] border-b border-[var(--g100)] select-none uppercase tracking-[.7px] ${
                    gi > 0 ? "border-t border-[var(--g200)] mt-[2px]" : ""
                  }`}
                >
                  {group.label}
                  {group.badge && (
                    <span className="inline-flex items-center px-[7px] py-[1px] rounded-[3px] text-[10px] font-bold bg-[var(--or-lt)] text-[var(--or)]">
                      {group.badge}
                    </span>
                  )}
                </div>

                {/* Items */}
                <ul>
                  {group.items.map((item) =>
                    item.children ? (
                      <LnbParentItem key={item.label} item={item} pathname={pathname} />
                    ) : item.disabled ? (
                      <li key={item.href}>
                        <span
                          className="flex items-center gap-[7px] px-4 py-[7px] text-[13px] font-medium border-l-[3px] border-l-transparent text-[var(--g400)] cursor-not-allowed opacity-50"
                        >
                          {item.label}
                        </span>
                      </li>
                    ) : (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-[7px] px-4 py-[7px] text-[13px] font-medium border-l-[3px] transition-colors ${
                            (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/")))
                              ? "text-[var(--or)] font-semibold bg-[var(--or-lt)] border-l-[var(--or)]"
                              : "text-[var(--g600)] border-l-transparent hover:bg-[var(--g50)] hover:text-[var(--g800)]"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </>
  );
}
