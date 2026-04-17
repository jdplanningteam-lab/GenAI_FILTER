// ==========================================
// GenAI 필터 V1.0 - In-memory data store
// ==========================================

// --- AI 서비스 관리 ---
export interface AiService {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  icon: string; // emoji
  promptInPolicy: "allow" | "mask" | "block";
  promptOutPolicy: "allow" | "block";
}

const aiServices: AiService[] = [
  { id: "chatgpt", name: "ChatGPT", url: "chat.openai.com", enabled: true, icon: "🤖", promptInPolicy: "mask", promptOutPolicy: "allow" },
  { id: "claude", name: "Claude", url: "claude.ai", enabled: true, icon: "🧠", promptInPolicy: "mask", promptOutPolicy: "allow" },
  { id: "gemini", name: "Gemini", url: "gemini.google.com", enabled: true, icon: "✨", promptInPolicy: "allow", promptOutPolicy: "allow" },
  { id: "copilot", name: "Copilot", url: "copilot.microsoft.com", enabled: false, icon: "🚀", promptInPolicy: "block", promptOutPolicy: "block" },
];

export function getAiServices() { return [...aiServices]; }
export function getAiService(id: string) { return aiServices.find((s) => s.id === id); }
export function updateAiService(id: string, data: Partial<AiService>) {
  const idx = aiServices.findIndex((s) => s.id === id);
  if (idx !== -1) aiServices[idx] = { ...aiServices[idx], ...data };
}
export function addAiService(service: AiService) { aiServices.push(service); }

// --- 조직도 ---
export interface OrgNode {
  id: string;
  name: string;
  parentId: string | null;
  children?: OrgNode[];
}

const orgNodes: OrgNode[] = [
  { id: "org-root", name: "지란지교소프트", parentId: null },
  { id: "org-biz", name: "사업수행팀", parentId: "org-root" },
  { id: "org-print", name: "출력물테스트", parentId: "org-root" },
  { id: "org-product", name: "제품", parentId: "org-root" },
  { id: "org-qc", name: "QC팀", parentId: "org-root" },
  { id: "org-marketing", name: "전략마케팅실", parentId: "org-root" },
  { id: "org-mgmt", name: "경영관리실", parentId: "org-root" },
  { id: "org-sales", name: "사업본부", parentId: "org-root" },
  { id: "org-sales1", name: "영업1팀", parentId: "org-sales" },
  { id: "org-sales2", name: "영업2팀", parentId: "org-sales" },
  { id: "org-lab", name: "연구소", parentId: "org-root" },
  { id: "org-retired", name: "퇴직자그룹", parentId: "org-root" },
  { id: "org-etc", name: "배재", parentId: "org-root" },
  { id: "org-none", name: "그룹 미지정", parentId: "org-root" },
];

export function getOrgNodes() { return [...orgNodes]; }
export function getOrgTree(): OrgNode[] {
  const map = new Map<string, OrgNode>();
  orgNodes.forEach((n) => map.set(n.id, { ...n, children: [] }));
  const roots: OrgNode[] = [];
  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children!.push(node);
    } else if (!node.parentId) {
      roots.push(node);
    }
  });
  return roots;
}
export function addOrgNode(node: OrgNode) { orgNodes.push(node); }
export function updateOrgNode(id: string, data: Partial<OrgNode>) {
  const idx = orgNodes.findIndex((n) => n.id === id);
  if (idx !== -1) orgNodes[idx] = { ...orgNodes[idx], ...data };
}
export function deleteOrgNode(id: string) {
  const idx = orgNodes.findIndex((n) => n.id === id);
  if (idx !== -1) orgNodes.splice(idx, 1);
}

// --- 사용자 관리 ---
export interface UserEntry {
  id: string;
  loginId: string;
  name: string;
  email: string;
  orgId: string;
  orgName: string;
}

const users: UserEntry[] = [
  { id: "u-01", loginId: "test12", name: "test12", email: "", orgId: "org-none", orgName: "그룹 미지정" },
  { id: "u-02", loginId: "jsh123", name: "전성훈", email: "", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-03", loginId: "kblee", name: "kblee", email: "", orgId: "org-none", orgName: "그룹 미지정" },
  { id: "u-04", loginId: "exsoft", name: "테스트용", email: "", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-05", loginId: "wz4560", name: "김휘선", email: "", orgId: "org-sales2", orgName: "영업2팀" },
  { id: "u-06", loginId: "tonnyss7", name: "정교수7", email: "", orgId: "org-qc", orgName: "QC팀" },
  { id: "u-07", loginId: "kjh1", name: "김준희", email: "", orgId: "org-biz", orgName: "사업수행팀" },
  { id: "u-08", loginId: "test1", name: "test1", email: "", orgId: "org-none", orgName: "그룹 미지정" },
  { id: "u-09", loginId: "kblee2", name: "kblee", email: "", orgId: "org-none", orgName: "그룹 미지정" },
  { id: "u-10", loginId: "dnjsrygus", name: "dnjs123", email: "", orgId: "org-qc", orgName: "QC팀" },
  { id: "u-11", loginId: "cdkim", name: "김창대", email: "cdkim@jiran.com", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-12", loginId: "ehdgus962005", name: "이동현", email: "", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-13", loginId: "tjpark", name: "박태준", email: "", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-14", loginId: "yumini", name: "정유민", email: "", orgId: "org-root", orgName: "지란지교소프트" },
  { id: "u-15", loginId: "kimdy2", name: "김두용2", email: "", orgId: "org-none", orgName: "그룹 미지정" },
  { id: "u-16", loginId: "parkjs", name: "박지성", email: "parkjs@jiran.com", orgId: "org-marketing", orgName: "전략마케팅실" },
  { id: "u-17", loginId: "leemj", name: "이민정", email: "leemj@jiran.com", orgId: "org-mgmt", orgName: "경영관리실" },
  { id: "u-18", loginId: "choish", name: "최수혁", email: "", orgId: "org-lab", orgName: "연구소" },
  { id: "u-19", loginId: "honggd", name: "홍길동", email: "hong@jiran.com", orgId: "org-product", orgName: "제품" },
  { id: "u-20", loginId: "admin01", name: "관리자1", email: "admin@jiran.com", orgId: "org-root", orgName: "지란지교소프트" },
];

export function getUsers(orgId?: string, search?: string, searchField?: string) {
  let filtered = [...users];
  if (orgId && orgId !== "all") {
    // include children org
    const childIds = orgNodes.filter((n) => n.parentId === orgId).map((n) => n.id);
    const matchIds = [orgId, ...childIds];
    filtered = filtered.filter((u) => matchIds.includes(u.orgId));
  }
  if (search && search.trim()) {
    const q = search.toLowerCase();
    if (searchField === "id") filtered = filtered.filter((u) => u.loginId.toLowerCase().includes(q));
    else if (searchField === "name") filtered = filtered.filter((u) => u.name.toLowerCase().includes(q));
    else if (searchField === "email") filtered = filtered.filter((u) => u.email.toLowerCase().includes(q));
    else filtered = filtered.filter((u) => u.loginId.toLowerCase().includes(q) || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.orgName.toLowerCase().includes(q));
  }
  return filtered;
}

export function addUser(user: UserEntry) { users.push(user); }
export function updateUser(id: string, data: Partial<UserEntry>) {
  const idx = users.findIndex((u) => u.id === id);
  if (idx !== -1) users[idx] = { ...users[idx], ...data };
}
export function deleteUser(id: string) {
  const idx = users.findIndex((u) => u.id === id);
  if (idx !== -1) users.splice(idx, 1);
}
export function getTotalUserCount() { return users.length; }

// Back-compat aliases
export interface UserGroup { id: string; name: string; identifyMethod: "ip" | "external" | "login"; memberCount: number; policyId: string; }
export function getUserGroups(): UserGroup[] {
  // Build from org tree
  return orgNodes.filter(n => n.parentId !== null).slice(0, 8).map(n => ({
    id: n.id, name: n.name, identifyMethod: "ip" as const,
    memberCount: users.filter(u => u.orgId === n.id).length, policyId: "pol-standard",
  }));
}
export function addUserGroup(g: UserGroup) { addOrgNode({ id: g.id, name: g.name, parentId: "org-root" }); }
export function updateUserGroup(id: string, data: Partial<UserGroup>) { if (data.name) updateOrgNode(id, { name: data.name }); }
export function deleteUserGroup(id: string) { deleteOrgNode(id); }

// --- 검사 정책 ---
export interface InspectPolicy {
  id: string;
  name: string;
  description: string;
  targets: string[]; // 개인정보 유형: 주민등록번호, 전화번호 등
  aiNerEnabled: boolean;
  services: string[]; // 적용 서비스 IDs
}

const inspectPolicies: InspectPolicy[] = [
  {
    id: "pol-standard",
    name: "표준 검사 정책",
    description: "일반 직원 대상 기본 검사",
    targets: ["주민등록번호", "전화번호", "이메일", "신용카드번호"],
    aiNerEnabled: false,
    services: ["chatgpt", "claude", "gemini"],
  },
  {
    id: "pol-strict",
    name: "강화 검사 정책",
    description: "민감 부서 대상 강화 검사",
    targets: ["주민등록번호", "전화번호", "이메일", "신용카드번호", "계좌번호", "여권번호", "사업자등록번호"],
    aiNerEnabled: true,
    services: ["chatgpt", "claude", "gemini", "copilot"],
  },
];

export function getInspectPolicies() { return [...inspectPolicies]; }
export function getInspectPolicy(id: string) { return inspectPolicies.find((p) => p.id === id); }
export function addInspectPolicy(p: InspectPolicy) { inspectPolicies.push(p); }
export function updateInspectPolicy(id: string, data: Partial<InspectPolicy>) {
  const idx = inspectPolicies.findIndex((p) => p.id === id);
  if (idx !== -1) inspectPolicies[idx] = { ...inspectPolicies[idx], ...data };
}

// --- 처리 정책 ---
export interface ActionPolicy {
  id: string;
  name: string;
  promptIn: "allow" | "mask" | "block";
  promptOut: "allow" | "block";
  fileAction: "allow" | "mask" | "block";
  imageAction: "allow" | "mask" | "block";
}

const actionPolicies: ActionPolicy[] = [
  { id: "act-default", name: "기본 처리", promptIn: "mask", promptOut: "allow", fileAction: "mask", imageAction: "block" },
  { id: "act-strict", name: "엄격 처리", promptIn: "block", promptOut: "block", fileAction: "block", imageAction: "block" },
  { id: "act-open", name: "허용 처리", promptIn: "allow", promptOut: "allow", fileAction: "allow", imageAction: "allow" },
];

export function getActionPolicies() { return [...actionPolicies]; }
export function addActionPolicy(p: ActionPolicy) { actionPolicies.push(p); }
export function updateActionPolicy(id: string, data: Partial<ActionPolicy>) {
  const idx = actionPolicies.findIndex((p) => p.id === id);
  if (idx !== -1) actionPolicies[idx] = { ...actionPolicies[idx], ...data };
}

// --- 프롬프트 로그 ---
export interface PromptLog {
  id: string;
  timestamp: string;
  userId: string;
  userGroup: string;
  service: string;
  direction: "input" | "output";
  content: string;
  response: string;
  detectedItems: string[];
  action: "allow" | "mask" | "block";
  risk: "none" | "low" | "medium" | "high";
  tokenCount: number;
}

const promptLogs: PromptLog[] = [
  // 4/14
  { id: "log-001", timestamp: "2026-04-14T09:12:33Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "이 코드에서 버그를 찾아줘. 담당자 연락처는 010-1234-5678이야.", detectedItems: ["전화번호"], action: "block", risk: "low", tokenCount: 45, response: "해당 코드를 분석한 결과, null 참조 오류가 발견되었습니다." },
  { id: "log-002", timestamp: "2026-04-14T09:15:10Z", userId: "user-lee", userGroup: "인사팀", service: "Claude", direction: "input", content: "다음 직원 정보를 정리해줘: 홍길동 950101-1234567 서울시 강남구", detectedItems: ["주민등록번호", "이름"], action: "block", risk: "high", tokenCount: 38, response: "직원 정보가 정리되었습니다. 개인정보가 포함되어 있어 차단되었습니다." },
  { id: "log-003", timestamp: "2026-04-14T09:20:45Z", userId: "user-park", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "React에서 state management 패턴 추천해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "React 상태 관리 패턴으로는 Redux Toolkit, Zustand, Jotai를 추천드립니다." },
  { id: "log-004", timestamp: "2026-04-14T09:25:00Z", userId: "user-choi", userGroup: "경영진", service: "Gemini", direction: "input", content: "2026년 1분기 매출 보고서를 요약해줘. 매출 150억, 영업이익 30억", detectedItems: [], action: "allow", risk: "none", tokenCount: 55, response: "1분기 매출 보고서 요약이 완료되었습니다." },
  { id: "log-005", timestamp: "2026-04-14T09:30:22Z", userId: "user-jung", userGroup: "개발팀", service: "Claude", direction: "output", content: "아래는 요청하신 고객 데이터입니다: 이름: 박지성, 연락처: 010-9876-5432", detectedItems: ["전화번호", "이름"], action: "block", risk: "high", tokenCount: 62, response: "아래는 요청하신 고객 데이터입니다: 이름: 박지성, 연락처: 010-9876-5432" },
  { id: "log-006", timestamp: "2026-04-14T10:05:11Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "이 SQL 쿼리를 최적화해줘: SELECT * FROM users WHERE email = 'test@company.com'", detectedItems: ["이메일"], action: "mask", risk: "low", tokenCount: 40, response: "최적화된 SQL 쿼리를 제안드립니다. 인덱스 추가를 권장합니다." },
  { id: "log-007", timestamp: "2026-04-14T10:12:00Z", userId: "user-lee", userGroup: "인사팀", service: "Gemini", direction: "input", content: "신입사원 온보딩 자료를 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 18, response: "신입사원 온보딩 자료 초안을 작성했습니다." },
  { id: "log-008", timestamp: "2026-04-14T10:30:55Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "input", content: "계약서 검토해줘. 계약금액 5억원, 사업자등록번호 123-45-67890", detectedItems: ["사업자등록번호"], action: "block", risk: "medium", tokenCount: 72, response: "계약서를 검토했습니다. 주요 조항별 리스크 분석 결과입니다." },
  { id: "log-009", timestamp: "2026-04-14T10:45:20Z", userId: "user-park", userGroup: "개발팀", service: "Claude", direction: "input", content: "TypeScript에서 제네릭 활용 방법 알려줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 28, response: "TypeScript 제네릭을 활용하면 타입 안전성을 높일 수 있습니다." },
  { id: "log-010", timestamp: "2026-04-14T11:02:18Z", userId: "user-choi", userGroup: "경영진", service: "ChatGPT", direction: "input", content: "고객사 대표 이메일 help@partner.co.kr 로 보낼 제안서 초안 작성해줘", detectedItems: ["이메일"], action: "mask", risk: "low", tokenCount: 52, response: "제안서 초안이 작성되었습니다." },
  { id: "log-011", timestamp: "2026-04-14T11:15:33Z", userId: "user-yang", userGroup: "개발팀", service: "Copilot", direction: "input", content: "Docker compose 설정 파일 만들어줘. DB 비밀번호는 P@ssw0rd123", detectedItems: [], action: "allow", risk: "none", tokenCount: 35, response: "Docker Compose 설정 파일을 생성했습니다." },
  { id: "log-012", timestamp: "2026-04-14T11:28:44Z", userId: "user-lee", userGroup: "인사팀", service: "Claude", direction: "input", content: "퇴직자 명단 정리: 김철수 860215-1234567, 이영희 910830-2345678", detectedItems: ["주민등록번호"], action: "block", risk: "high", tokenCount: 48, response: "퇴직자 명단이 정리되었습니다. 개인정보 차단 처리되었습니다." },
  { id: "log-013", timestamp: "2026-04-14T11:40:10Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "output", content: "다음은 분석 결과입니다. 사용자 계좌번호 110-234-567890으로 환불 처리하세요.", detectedItems: ["계좌번호"], action: "block", risk: "medium", tokenCount: 66, response: "다음은 분석 결과입니다. 사용자 계좌번호 110-234-567890으로 환불 처리하세요." },
  { id: "log-014", timestamp: "2026-04-14T13:05:22Z", userId: "user-park", userGroup: "개발팀", service: "Gemini", direction: "input", content: "Kubernetes 클러스터 모니터링 대시보드 설계해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 30, response: "Kubernetes 모니터링 대시보드 설계안을 제안드립니다." },
  { id: "log-015", timestamp: "2026-04-14T13:20:15Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "input", content: "이 이력서를 검토해줘. 박민수, 연락처 010-5555-7777, minsu.park@gmail.com", detectedItems: ["전화번호", "이메일"], action: "block", risk: "medium", tokenCount: 58, response: "이력서 검토 결과를 정리했습니다." },
  { id: "log-016", timestamp: "2026-04-14T13:35:40Z", userId: "user-jung", userGroup: "개발팀", service: "Claude", direction: "input", content: "CI/CD 파이프라인 구축 가이드 작성해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 24, response: "CI/CD 파이프라인 구축 가이드를 작성했습니다." },
  { id: "log-017", timestamp: "2026-04-14T14:00:05Z", userId: "user-choi", userGroup: "경영진", service: "Gemini", direction: "input", content: "경쟁사 분석 보고서를 만들어줘. A사 매출 200억, B사 매출 180억", detectedItems: [], action: "allow", risk: "none", tokenCount: 42, response: "경쟁사 분석 보고서가 완성되었습니다." },
  { id: "log-018", timestamp: "2026-04-14T14:15:30Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "SSH 접속 정보 정리해줘. 서버 IP 10.54.102.50, 계정 admin, 비밀번호 root1234", detectedItems: ["IP주소"], action: "mask", risk: "low", tokenCount: 44, response: "SSH 접속 정보가 정리되었습니다." },
  { id: "log-019", timestamp: "2026-04-14T14:30:22Z", userId: "user-lee", userGroup: "인사팀", service: "Claude", direction: "output", content: "정리된 급여 데이터: 김민수 연봉 5,200만원, 계좌 국민은행 123-456-789012", detectedItems: ["계좌번호", "이름"], action: "block", risk: "high", tokenCount: 70, response: "정리된 급여 데이터: 김민수 연봉 5,200만원, 계좌 국민은행 123-456-789012" },
  { id: "log-020", timestamp: "2026-04-14T14:45:55Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "Python Flask REST API 템플릿 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 20, response: "Python Flask REST API 템플릿을 생성했습니다." },
  // 4/13
  { id: "log-021", timestamp: "2026-04-13T09:00:12Z", userId: "user-park", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "신용카드번호 4512-3456-7890-1234로 결제한 내역 조회해줘", detectedItems: ["신용카드번호"], action: "block", risk: "high", tokenCount: 38, response: "요청하신 결제 내역 조회를 위해 추가 인증이 필요합니다." },
  { id: "log-022", timestamp: "2026-04-13T09:18:45Z", userId: "user-choi", userGroup: "경영진", service: "Claude", direction: "input", content: "이번 주 일정 정리해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 15, response: "이번 주 일정을 정리했습니다." },
  { id: "log-023", timestamp: "2026-04-13T09:35:30Z", userId: "user-han", userGroup: "기본 그룹", service: "Gemini", direction: "input", content: "고객 김지연 여권번호 M12345678 확인 부탁합니다", detectedItems: ["여권번호"], action: "block", risk: "high", tokenCount: 32, response: "여권 정보 확인이 완료되었습니다." },
  { id: "log-024", timestamp: "2026-04-13T10:10:00Z", userId: "user-jung", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "AWS Lambda 함수 최적화 방법 알려줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 25, response: "Lambda 함수 최적화를 위한 5가지 방법을 안내드립니다." },
  { id: "log-025", timestamp: "2026-04-13T10:25:18Z", userId: "user-kim", userGroup: "개발팀", service: "Copilot", direction: "input", content: "운전면허번호 11-123456-78 유효성 검사 코드 만들어줘", detectedItems: ["운전면허번호"], action: "mask", risk: "medium", tokenCount: 36, response: "운전면허번호 유효성 검사 코드를 작성했습니다." },
  { id: "log-026", timestamp: "2026-04-13T10:42:33Z", userId: "user-lee", userGroup: "인사팀", service: "Claude", direction: "input", content: "연말정산 안내 메일 템플릿 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "연말정산 안내 메일 템플릿이 준비되었습니다." },
  { id: "log-027", timestamp: "2026-04-13T11:00:50Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "output", content: "환자 정보: 이름 최수정, 건강보험번호 12345678901234, 진료일 2026-03-15", detectedItems: ["건강보험번호", "이름"], action: "block", risk: "high", tokenCount: 55, response: "환자 정보: 이름 최수정, 건강보험번호 12345678901234, 진료일 2026-03-15" },
  { id: "log-028", timestamp: "2026-04-13T11:20:15Z", userId: "user-park", userGroup: "개발팀", service: "Gemini", direction: "input", content: "마이크로서비스 아키텍처 설계 패턴 비교해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 28, response: "마이크로서비스 아키텍처 패턴을 비교 분석했습니다." },
  { id: "log-029", timestamp: "2026-04-13T11:45:40Z", userId: "user-choi", userGroup: "경영진", service: "ChatGPT", direction: "input", content: "거래처 담당자 연락처 정리해줘. 김대리 010-2222-3333, 박과장 010-4444-5555", detectedItems: ["전화번호"], action: "mask", risk: "low", tokenCount: 46, response: "거래처 연락처가 정리되었습니다." },
  { id: "log-030", timestamp: "2026-04-13T13:10:22Z", userId: "user-han", userGroup: "기본 그룹", service: "Claude", direction: "input", content: "영문 이력서 번역해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 18, response: "영문 이력서 번역이 완료되었습니다." },
  { id: "log-031", timestamp: "2026-04-13T13:30:08Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "외국인등록번호 860101-5123456 검증 로직 구현해줘", detectedItems: ["외국인등록번호"], action: "block", risk: "medium", tokenCount: 34, response: "외국인등록번호 검증 로직을 구현했습니다." },
  { id: "log-032", timestamp: "2026-04-13T14:05:55Z", userId: "user-jung", userGroup: "개발팀", service: "Claude", direction: "input", content: "GraphQL vs REST API 장단점 비교해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "GraphQL과 REST API의 장단점을 비교 정리했습니다." },
  { id: "log-033", timestamp: "2026-04-13T14:25:40Z", userId: "user-lee", userGroup: "인사팀", service: "Gemini", direction: "input", content: "채용공고 초안 작성해줘. 지원서 접수 이메일 recruit@company.com", detectedItems: ["이메일"], action: "mask", risk: "low", tokenCount: 40, response: "채용공고 초안이 작성되었습니다." },
  { id: "log-034", timestamp: "2026-04-13T14:50:10Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "output", content: "데이터베이스 접속 정보: host=db.internal.com, user=admin, password=SecureP@ss!", detectedItems: [], action: "allow", risk: "none", tokenCount: 48, response: "데이터베이스 접속 정보: host=db.internal.com, user=admin" },
  { id: "log-035", timestamp: "2026-04-13T15:15:30Z", userId: "user-park", userGroup: "개발팀", service: "Copilot", direction: "input", content: "이 CSV 파일에서 이메일 주소 추출하는 코드 작성해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 26, response: "CSV 파일에서 이메일 주소를 추출하는 코드를 작성했습니다." },
  // 4/12
  { id: "log-036", timestamp: "2026-04-12T09:05:15Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "고객 DB에서 주민번호 880515-1234567 조회하는 쿼리 만들어줘", detectedItems: ["주민등록번호"], action: "block", risk: "high", tokenCount: 42, response: "주민번호 기반 조회 쿼리는 보안 정책에 의해 차단되었습니다." },
  { id: "log-037", timestamp: "2026-04-12T09:22:30Z", userId: "user-choi", userGroup: "경영진", service: "Claude", direction: "input", content: "프레젠테이션 스크립트 작성해줘. 주제: 2026년 사업 전략", detectedItems: [], action: "allow", risk: "none", tokenCount: 32, response: "프레젠테이션 스크립트 초안을 작성했습니다." },
  { id: "log-038", timestamp: "2026-04-12T09:40:18Z", userId: "user-lee", userGroup: "인사팀", service: "ChatGPT", direction: "input", content: "직원 비상연락처 목록: 김과장 010-1111-2222, 이대리 010-3333-4444, 박사원 010-5555-6666", detectedItems: ["전화번호"], action: "mask", risk: "low", tokenCount: 50, response: "비상연락처 목록이 정리되었습니다." },
  { id: "log-039", timestamp: "2026-04-12T10:00:45Z", userId: "user-park", userGroup: "개발팀", service: "Gemini", direction: "input", content: "Next.js 16 App Router 새로운 기능 정리해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 20, response: "Next.js 16 App Router의 주요 변경사항을 정리했습니다." },
  { id: "log-040", timestamp: "2026-04-12T10:18:22Z", userId: "user-han", userGroup: "기본 그룹", service: "Claude", direction: "input", content: "계좌번호 352-0123-4567-89로 송금 확인서 만들어줘", detectedItems: ["계좌번호"], action: "block", risk: "medium", tokenCount: 38, response: "계좌번호 기반 송금 확인서 생성이 차단되었습니다." },
  { id: "log-041", timestamp: "2026-04-12T10:35:50Z", userId: "user-jung", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "성능 테스트 시나리오 작성해줘. 동시 사용자 1000명 기준", detectedItems: [], action: "allow", risk: "none", tokenCount: 30, response: "성능 테스트 시나리오를 작성했습니다." },
  { id: "log-042", timestamp: "2026-04-12T11:00:14Z", userId: "user-yang", userGroup: "개발팀", service: "Copilot", direction: "output", content: "API 키: sk-proj-abc123def456ghi789, 환경변수에 등록하세요", detectedItems: [], action: "allow", risk: "none", tokenCount: 35, response: "API 키: sk-proj-abc123def456ghi789, 환경변수에 등록하세요" },
  { id: "log-043", timestamp: "2026-04-12T11:22:38Z", userId: "user-kim", userGroup: "개발팀", service: "Claude", direction: "input", content: "보험 가입자 정보: 홍길동, 생년월일 1990-05-15, 신용카드 5432-1234-5678-9012", detectedItems: ["신용카드번호", "이름"], action: "block", risk: "high", tokenCount: 56, response: "보험 가입자 정보에 개인정보가 포함되어 차단되었습니다." },
  { id: "log-044", timestamp: "2026-04-12T11:45:20Z", userId: "user-choi", userGroup: "경영진", service: "Gemini", direction: "input", content: "분기 보고서 형식 제안해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 18, response: "분기 보고서 형식을 제안드립니다." },
  { id: "log-045", timestamp: "2026-04-12T13:10:05Z", userId: "user-lee", userGroup: "인사팀", service: "ChatGPT", direction: "input", content: "해외 출장자 여권 정보: 이수현 M87654321, 김태호 M11223344", detectedItems: ["여권번호"], action: "block", risk: "high", tokenCount: 44, response: "여권 정보 포함으로 인해 차단되었습니다." },
  { id: "log-046", timestamp: "2026-04-12T13:30:40Z", userId: "user-park", userGroup: "개발팀", service: "Claude", direction: "input", content: "Elasticsearch 인덱스 최적화 전략 알려줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 26, response: "Elasticsearch 인덱스 최적화 전략을 정리했습니다." },
  { id: "log-047", timestamp: "2026-04-12T13:55:18Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "output", content: "고객 정보 조회 결과: 이메일 customer@test.com, IP 주소 192.168.1.100", detectedItems: ["이메일", "IP주소"], action: "mask", risk: "medium", tokenCount: 60, response: "고객 정보 조회 결과: 이메일 customer@test.com, IP 주소 192.168.1.100" },
  { id: "log-048", timestamp: "2026-04-12T14:20:30Z", userId: "user-jung", userGroup: "개발팀", service: "Gemini", direction: "input", content: "Redis 캐싱 전략 비교 분석해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "Redis 캐싱 전략을 비교 분석했습니다." },
  { id: "log-049", timestamp: "2026-04-12T14:45:55Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "사업자등록번호 456-78-90123 으로 등록된 업체 정보 정리해줘", detectedItems: ["사업자등록번호"], action: "mask", risk: "low", tokenCount: 36, response: "사업자등록번호 기반 업체 정보가 정리되었습니다." },
  { id: "log-050", timestamp: "2026-04-12T15:10:12Z", userId: "user-kim", userGroup: "개발팀", service: "Copilot", direction: "input", content: "단위 테스트 코드 작성해줘. Jest + Testing Library 사용", detectedItems: [], action: "allow", risk: "none", tokenCount: 28, response: "Jest + Testing Library 기반 단위 테스트 코드를 작성했습니다." },
  // 4/11
  { id: "log-051", timestamp: "2026-04-11T09:08:30Z", userId: "user-lee", userGroup: "인사팀", service: "ChatGPT", direction: "input", content: "퇴직금 계산서: 박영호, 주민번호 750320-1567890, 근속 15년", detectedItems: ["주민등록번호", "이름"], action: "block", risk: "high", tokenCount: 46, response: "퇴직금 계산서에 개인정보가 포함되어 차단되었습니다." },
  { id: "log-052", timestamp: "2026-04-11T09:25:15Z", userId: "user-park", userGroup: "개발팀", service: "Claude", direction: "input", content: "Go 언어로 gRPC 서버 구현 예시 보여줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 24, response: "Go 언어 gRPC 서버 구현 예시를 준비했습니다." },
  { id: "log-053", timestamp: "2026-04-11T09:42:40Z", userId: "user-choi", userGroup: "경영진", service: "Gemini", direction: "input", content: "투자자 미팅 자료 준비해줘. 작년 매출 500억, 올해 목표 650억", detectedItems: [], action: "allow", risk: "none", tokenCount: 40, response: "투자자 미팅 자료를 준비했습니다." },
  { id: "log-054", timestamp: "2026-04-11T10:00:22Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "input", content: "택배 송장에 있는 전화번호 010-7777-8888 로 연락 부탁해", detectedItems: ["전화번호"], action: "mask", risk: "low", tokenCount: 30, response: "택배 관련 요청이 처리되었습니다." },
  { id: "log-055", timestamp: "2026-04-11T10:18:55Z", userId: "user-jung", userGroup: "개발팀", service: "Claude", direction: "output", content: "조회 결과: 홍길동, 계좌 우리은행 1002-456-789012, 잔액 2,500만원", detectedItems: ["계좌번호", "이름"], action: "block", risk: "high", tokenCount: 58, response: "조회 결과: 홍길동, 계좌 우리은행 1002-456-789012, 잔액 2,500만원" },
  { id: "log-056", timestamp: "2026-04-11T10:35:10Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "Terraform으로 AWS 인프라 구성하는 예시 보여줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 26, response: "Terraform AWS 인프라 구성 예시를 준비했습니다." },
  { id: "log-057", timestamp: "2026-04-11T11:00:45Z", userId: "user-yang", userGroup: "개발팀", service: "Copilot", direction: "input", content: "개인정보 마스킹 처리 함수 구현해줘. 예시: 010-****-5678", detectedItems: [], action: "allow", risk: "none", tokenCount: 32, response: "개인정보 마스킹 처리 함수를 구현했습니다." },
  { id: "log-058", timestamp: "2026-04-11T11:22:30Z", userId: "user-lee", userGroup: "인사팀", service: "Gemini", direction: "input", content: "조직 개편안 초안 작성해줘. 개발본부 신설, 인원 30명", detectedItems: [], action: "allow", risk: "none", tokenCount: 34, response: "조직 개편안 초안을 작성했습니다." },
  { id: "log-059", timestamp: "2026-04-11T11:45:18Z", userId: "user-park", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "고객 이메일 john.doe@example.com과 jane@corp.co.kr 로 발송할 뉴스레터 작성해줘", detectedItems: ["이메일"], action: "mask", risk: "low", tokenCount: 48, response: "뉴스레터 초안이 작성되었습니다." },
  { id: "log-060", timestamp: "2026-04-11T13:05:40Z", userId: "user-choi", userGroup: "경영진", service: "Claude", direction: "input", content: "SWOT 분석 프레임워크로 현재 사업 상황 분석해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 28, response: "SWOT 분석 결과를 정리했습니다." },
  { id: "log-061", timestamp: "2026-04-11T13:28:15Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "input", content: "면접 질문 리스트 만들어줘. 시니어 백엔드 개발자 포지션", detectedItems: [], action: "allow", risk: "none", tokenCount: 26, response: "시니어 백엔드 개발자 면접 질문 리스트를 작성했습니다." },
  { id: "log-062", timestamp: "2026-04-11T13:50:33Z", userId: "user-kim", userGroup: "개발팀", service: "Gemini", direction: "input", content: "고객 주소록: 이철수 서울시 강남구 역삼동 123-45, IP주소 172.16.0.1", detectedItems: ["IP주소"], action: "mask", risk: "low", tokenCount: 42, response: "고객 주소록이 정리되었습니다." },
  { id: "log-063", timestamp: "2026-04-11T14:10:20Z", userId: "user-jung", userGroup: "개발팀", service: "Claude", direction: "input", content: "OAuth 2.0 인증 플로우 설명해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 20, response: "OAuth 2.0 인증 플로우를 설명합니다." },
  { id: "log-064", timestamp: "2026-04-11T14:30:48Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "output", content: "주문 내역: 카드번호 9876-5432-1098-7654, 결제금액 150,000원", detectedItems: ["신용카드번호"], action: "block", risk: "high", tokenCount: 52, response: "주문 내역: 카드번호 9876-5432-1098-7654, 결제금액 150,000원" },
  { id: "log-065", timestamp: "2026-04-11T14:55:05Z", userId: "user-lee", userGroup: "인사팀", service: "ChatGPT", direction: "input", content: "직원 건강검진 일정 안내문 작성해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "직원 건강검진 일정 안내문을 작성했습니다." },
  // 4/10
  { id: "log-066", timestamp: "2026-04-10T09:12:00Z", userId: "user-park", userGroup: "개발팀", service: "Claude", direction: "input", content: "사내 네트워크 IP 대역 10.54.102.0/24 에 대한 방화벽 규칙 정리해줘", detectedItems: ["IP주소"], action: "mask", risk: "low", tokenCount: 38, response: "방화벽 규칙을 정리했습니다." },
  { id: "log-067", timestamp: "2026-04-10T09:30:25Z", userId: "user-choi", userGroup: "경영진", service: "ChatGPT", direction: "input", content: "회의록 요약해줘. 참석자: 김사장, 이전무, 박상무", detectedItems: [], action: "allow", risk: "none", tokenCount: 30, response: "회의록 요약이 완료되었습니다." },
  { id: "log-068", timestamp: "2026-04-10T09:48:40Z", userId: "user-kim", userGroup: "개발팀", service: "Gemini", direction: "input", content: "보험계약 조회: 계약자 최민지, 주민번호 920410-2345678", detectedItems: ["주민등록번호", "이름"], action: "block", risk: "high", tokenCount: 44, response: "보험계약 조회에 개인정보가 포함되어 차단되었습니다." },
  { id: "log-069", timestamp: "2026-04-10T10:05:18Z", userId: "user-han", userGroup: "기본 그룹", service: "ChatGPT", direction: "input", content: "영문 비즈니스 이메일 작성해줘. 수신자: partner@overseas.com", detectedItems: ["이메일"], action: "mask", risk: "low", tokenCount: 34, response: "영문 비즈니스 이메일 초안을 작성했습니다." },
  { id: "log-070", timestamp: "2026-04-10T10:22:55Z", userId: "user-lee", userGroup: "인사팀", service: "Claude", direction: "input", content: "복리후생 제도 비교 자료 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "복리후생 제도 비교 자료를 만들었습니다." },
  { id: "log-071", timestamp: "2026-04-10T10:40:30Z", userId: "user-jung", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "API Gateway 로그에서 특정 사용자 IP 192.168.10.55 추적하는 쿼리 만들어줘", detectedItems: ["IP주소"], action: "mask", risk: "low", tokenCount: 40, response: "API Gateway 로그 추적 쿼리를 생성했습니다." },
  { id: "log-072", timestamp: "2026-04-10T11:00:12Z", userId: "user-yang", userGroup: "개발팀", service: "Copilot", direction: "input", content: "Spring Boot 3.0 마이그레이션 체크리스트 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 28, response: "Spring Boot 3.0 마이그레이션 체크리스트를 작성했습니다." },
  { id: "log-073", timestamp: "2026-04-10T11:18:48Z", userId: "user-park", userGroup: "개발팀", service: "Claude", direction: "output", content: "고객 CRM 데이터: 전화번호 010-8888-9999, 이메일 vip@customer.com, 등급 VIP", detectedItems: ["전화번호", "이메일"], action: "block", risk: "medium", tokenCount: 64, response: "고객 CRM 데이터: 전화번호 010-8888-9999, 이메일 vip@customer.com, 등급 VIP" },
  { id: "log-074", timestamp: "2026-04-10T11:35:22Z", userId: "user-choi", userGroup: "경영진", service: "Gemini", direction: "input", content: "OKR 작성 가이드라인 만들어줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 20, response: "OKR 작성 가이드라인을 준비했습니다." },
  { id: "log-075", timestamp: "2026-04-10T13:05:45Z", userId: "user-kim", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "코드 리뷰 체크리스트 작성해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 18, response: "코드 리뷰 체크리스트를 작성했습니다." },
  { id: "log-076", timestamp: "2026-04-10T13:28:10Z", userId: "user-han", userGroup: "기본 그룹", service: "Claude", direction: "input", content: "사업자등록번호 789-01-23456 으로 등록된 법인 정보 찾아줘", detectedItems: ["사업자등록번호"], action: "block", risk: "medium", tokenCount: 36, response: "사업자등록번호 기반 법인 정보 조회가 차단되었습니다." },
  { id: "log-077", timestamp: "2026-04-10T13:50:33Z", userId: "user-lee", userGroup: "인사팀", service: "ChatGPT", direction: "input", content: "연차 사용 현황 대시보드 설계 도와줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 24, response: "연차 사용 현황 대시보드를 설계했습니다." },
  { id: "log-078", timestamp: "2026-04-10T14:10:20Z", userId: "user-jung", userGroup: "개발팀", service: "Gemini", direction: "input", content: "외부 API 연동 시 보안 체크리스트 정리해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 26, response: "외부 API 연동 보안 체크리스트를 정리했습니다." },
  { id: "log-079", timestamp: "2026-04-10T14:30:55Z", userId: "user-yang", userGroup: "개발팀", service: "ChatGPT", direction: "input", content: "로그 분석 중 발견한 고객 데이터: 운전면허번호 22-987654-32, 이름 정민호", detectedItems: ["운전면허번호", "이름"], action: "block", risk: "high", tokenCount: 50, response: "로그 분석 결과에 개인정보가 포함되어 차단되었습니다." },
  { id: "log-080", timestamp: "2026-04-10T15:00:10Z", userId: "user-park", userGroup: "개발팀", service: "Copilot", direction: "input", content: "PostgreSQL 쿼리 성능 튜닝 가이드 작성해줘", detectedItems: [], action: "allow", risk: "none", tokenCount: 22, response: "PostgreSQL 쿼리 성능 튜닝 가이드를 작성했습니다." },
];

export function getPromptLogs() {
  return [...promptLogs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function addPromptLog(log: PromptLog) { promptLogs.push(log); }

// --- 인증서 관리 ---
export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  status: "active" | "expired" | "revoked";
  fingerprint: string;
}

const certificates: Certificate[] = [
  { id: "cert-001", name: "GenAI 필터 Root CA", issuer: "GenAI 필터", validFrom: "2026-01-01", validTo: "2028-01-01", status: "active", fingerprint: "A1:B2:C3:D4:E5:F6:78:90:AB:CD" },
];

export function getCertificates() { return [...certificates]; }
export function addCertificate(c: Certificate) { certificates.push(c); }

// --- 알림 설정 ---
export interface AlertSetting {
  id: string;
  name: string;
  enabled: boolean;
  threshold: number; // 차단 횟수 임계치
  email: string;
  interval: "realtime" | "hourly" | "daily";
}

const alertSettings: AlertSetting[] = [
  { id: "alert-001", name: "고위험 차단 알림", enabled: true, threshold: 5, email: "admin@company.com", interval: "realtime" },
  { id: "alert-002", name: "일일 리포트", enabled: true, threshold: 0, email: "security@company.com", interval: "daily" },
];

export function getAlertSettings() { return [...alertSettings]; }
export function updateAlertSetting(id: string, data: Partial<AlertSetting>) {
  const idx = alertSettings.findIndex((a) => a.id === id);
  if (idx !== -1) alertSettings[idx] = { ...alertSettings[idx], ...data };
}
export function addAlertSetting(a: AlertSetting) { alertSettings.push(a); }

// --- 비용 관리 ---
export interface TokenUsage {
  date: string;
  service: string;
  inputTokens: number;
  outputTokens: number;
  cost: number; // KRW
}

const tokenUsages: TokenUsage[] = [
  { date: "2026-04-14", service: "ChatGPT", inputTokens: 12500, outputTokens: 8700, cost: 3200 },
  { date: "2026-04-14", service: "Claude", inputTokens: 8200, outputTokens: 6100, cost: 2100 },
  { date: "2026-04-14", service: "Gemini", inputTokens: 5600, outputTokens: 4200, cost: 1400 },
  { date: "2026-04-13", service: "ChatGPT", inputTokens: 15800, outputTokens: 11200, cost: 4100 },
  { date: "2026-04-13", service: "Claude", inputTokens: 9100, outputTokens: 7300, cost: 2400 },
  { date: "2026-04-13", service: "Gemini", inputTokens: 6200, outputTokens: 4800, cost: 1600 },
  { date: "2026-04-12", service: "ChatGPT", inputTokens: 11000, outputTokens: 7500, cost: 2800 },
  { date: "2026-04-12", service: "Claude", inputTokens: 7500, outputTokens: 5900, cost: 1900 },
];

export function getTokenUsages() { return [...tokenUsages]; }

export interface BudgetSetting {
  monthlyBudget: number; // KRW
  alertThreshold: number; // percentage
}

let budgetSetting: BudgetSetting = { monthlyBudget: 500000, alertThreshold: 80 };
export function getBudgetSetting() { return { ...budgetSetting }; }
export function updateBudgetSetting(data: Partial<BudgetSetting>) { budgetSetting = { ...budgetSetting, ...data }; }

// --- 대시보드 통계 ---
export function getDashboardStats() {
  const logs = getPromptLogs();
  const total = logs.length;
  const blocked = logs.filter((l) => l.action === "block").length;

  const allowed = logs.filter((l) => l.action === "allow").length;
  const highRisk = logs.filter((l) => l.risk === "high").length;
  const todayTokens = tokenUsages.filter((t) => t.date === "2026-04-14").reduce((sum, t) => sum + t.inputTokens + t.outputTokens, 0);
  const todayCost = tokenUsages.filter((t) => t.date === "2026-04-14").reduce((sum, t) => sum + t.cost, 0);
  const activeServices = aiServices.filter((s) => s.enabled).length;

  return { total, blocked, allowed, highRisk, todayTokens, todayCost, activeServices, totalServices: aiServices.length };
}
