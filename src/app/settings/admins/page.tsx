"use client";

import { useState, type CSSProperties } from "react";
import { Search, Trash2, Plus, X, Info } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13.5 };

type AdminGrade = "슈퍼관리자" | "일반관리자" | "그룹관리자";

interface Admin {
  id: string;
  grade: AdminGrade;
  loginId: string;
  name: string;
  email: string;
  accessIp: string;
  permissions: string;
  assignedGroup: string;
  lastLogin: string;
  lastModified: string;
}

const PERMISSIONS = ["모니터링", "정책 관리"];

const gradeBadge = (grade: AdminGrade): CSSProperties => {
  const map: Record<AdminGrade, { bg: string; color: string }> = {
    "슈퍼관리자": { bg: "#fef2f2", color: "#dc2626" },
    "일반관리자": { bg: "#eff6ff", color: "#2563eb" },
    "그룹관리자": { bg: "#ecfdf5", color: "#059669" },
  };
  const c = map[grade];
  return { display: "inline-block", padding: "2px 10px", fontSize: 11.5, fontWeight: 600, borderRadius: 999, background: c.bg, color: c.color };
};

export default function AdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([
    { id: "1", grade: "슈퍼관리자", loginId: "admin",      name: "관리자",  email: "admin@company.com",      accessIp: "전체",             permissions: "전체 권한",         assignedGroup: "전체",         lastLogin: "2026-04-23 09:12:04", lastModified: "2026-04-22 17:30:11" },
    { id: "2", grade: "일반관리자", loginId: "manager1",   name: "김민수",  email: "minsu@company.com",      accessIp: "192.168.1.0/24",   permissions: "전체 권한",         assignedGroup: "전체",         lastLogin: "2026-04-23 08:45:32", lastModified: "2026-04-20 11:08:55" },
    { id: "3", grade: "일반관리자", loginId: "manager2",   name: "이지은",  email: "jieun@company.com",      accessIp: "전체",             permissions: "전체 권한",         assignedGroup: "전체",         lastLogin: "2026-04-22 18:20:10", lastModified: "2026-04-19 14:02:38" },
    { id: "4", grade: "그룹관리자", loginId: "worker1",    name: "박서준",  email: "sjpark@company.com",     accessIp: "192.168.1.100",    permissions: "모니터링, 정책 관리", assignedGroup: "개발1팀",     lastLogin: "2026-04-23 10:05:41", lastModified: "2026-04-21 09:14:25" },
    { id: "5", grade: "그룹관리자", loginId: "yura.choi",  name: "최유라",  email: "yura.choi@company.com",  accessIp: "전체",             permissions: "모니터링",          assignedGroup: "개발2팀",     lastLogin: "2026-04-22 14:50:08", lastModified: "2026-04-18 16:40:02" },
  ]);

  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    grade: "일반관리자" as AdminGrade,
    loginId: "",
    name: "",
    phone: "",
    email: "",
    password: "",
    passwordConfirm: "",
    accessIp: "",
    assignedGroup: "",
    permissions: [] as string[],
  });

  const filtered = admins.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.loginId.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  /* only non-super rows are checkable */
  const checkable = filtered.filter((a) => a.grade !== "슈퍼관리자");
  const allChecked = checkable.length > 0 && checkable.every((a) => checked.has(a.id));

  const toggleAll = () => {
    if (allChecked) setChecked(new Set());
    else setChecked(new Set(checkable.map((a) => a.id)));
  };

  const toggleOne = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDelete = () => {
    if (checked.size === 0) return alert("삭제할 관리자를 선택하세요.");
    setAdmins((prev) => prev.filter((a) => !checked.has(a.id)));
    setChecked(new Set());
  };

  const openRegister = () => {
    setForm({ grade: "일반관리자", loginId: "", name: "", phone: "", email: "", password: "", passwordConfirm: "", accessIp: "", assignedGroup: "", permissions: [] });
    setShowModal(true);
  };

  const togglePerm = (p: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(p) ? prev.permissions.filter((x) => x !== p) : [...prev.permissions, p],
    }));
  };

  const handleSave = () => {
    if (!form.loginId || !form.name || !form.password) return;
    const newAdmin: Admin = {
      id: String(Date.now()),
      grade: form.grade,
      loginId: form.loginId,
      name: form.name,
      email: form.email,
      accessIp: form.accessIp || "전체",
      permissions: form.permissions.length > 0 ? form.permissions.join(", ") : "없음",
      assignedGroup: form.grade === "그룹관리자" && form.assignedGroup ? form.assignedGroup : "전체",
      lastLogin: "-",
      lastModified: new Date().toISOString().slice(0, 19).replace("T", " "),
    };
    setAdmins((prev) => [...prev, newAdmin]);
    setShowModal(false);
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>관리자 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>관리자 계정을 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>관리자 설정</span>
          </nav>
        </div>

        {/* Card */}
        <div style={card}>
          {/* Card header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>
            관리자 목록
          </div>

          {/* Toolbar */}
          <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* Search */}
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", overflow: "hidden", height: 34, width: 280 }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="검색어를 입력하세요."
                style={{ flex: 1, border: "none", outline: "none", padding: "0 12px", fontSize: 13, color: "var(--g700)" }} />
              <button style={{ padding: "0 10px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                <Search style={{ width: 15, height: 15 }} />
              </button>
            </div>
            {/* Actions */}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleDelete}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
                <Trash2 style={{ width: 14, height: 14 }} /> 삭제
              </button>
              <button onClick={openRegister}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "none", background: "var(--or)", fontSize: 13, fontWeight: 600, color: "#fff", cursor: "pointer" }}>
                <Plus style={{ width: 14, height: 14 }} /> 등록
              </button>
            </div>
          </div>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={{ ...thS, width: 40 }}>
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                </th>
                <th style={thS}>권한</th>
                <th style={thS}>ID</th>
                <th style={thS}>관리자 명</th>
                <th style={thS}>이메일</th>
                <th style={thS}>적용 그룹 명</th>
                <th style={thS}>로그인 일시</th>
                <th style={thS}>최근 수정 일시</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((admin) => (
                <tr key={admin.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ ...tdS, width: 40 }} onClick={(e) => e.stopPropagation()}>
                    {admin.grade !== "슈퍼관리자" ? (
                      <input type="checkbox" checked={checked.has(admin.id)} onChange={() => toggleOne(admin.id)} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                    ) : null}
                  </td>
                  <td style={tdS}>
                    <span style={gradeBadge(admin.grade)}>{admin.grade}</span>
                  </td>
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{admin.loginId}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{admin.name}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{admin.email}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{admin.assignedGroup}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12, color: "var(--g500)", whiteSpace: "nowrap" }}>{admin.lastLogin}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12, color: "var(--g500)", whiteSpace: "nowrap" }}>{admin.lastModified}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>관리자가 없습니다.</td></tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderTop: "1px solid var(--g100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <select defaultValue={15} style={{ height: 28, padding: "0 24px 0 8px", fontSize: 12.5, border: "1px solid var(--g300)", borderRadius: 4, background: "#fff", appearance: "none" as const }}>
                <option value={15}>15</option><option value={30}>30</option><option value={50}>50</option>
              </select>
              <span style={{ fontSize: 12.5, color: "var(--g500)" }}>1 - {filtered.length} / {filtered.length}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" }}>이전</button>
              <button style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--or)", background: "var(--or)", fontSize: 13, color: "#fff", fontWeight: 600, cursor: "pointer" }}>1</button>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" }}>다음</button>
            </div>
          </div>
        </div>

        {/* Register Modal */}
        {showModal && (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={() => setShowModal(false)}
          >
            <div
              style={{ background: "#fff", borderRadius: 10, width: 520, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 17, fontWeight: 700, color: "var(--g800)" }}>관리자 등록</span>
                <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>

              {/* Modal body */}
              <div style={{ padding: "24px 24px 20px", display: "flex", flexDirection: "column", gap: 20 }}>
                {/* 관리자 등급 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 10 }}>관리자 등급 <span style={{ color: "var(--or)" }}>*</span></label>
                  <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                    {(["일반관리자", "그룹관리자"] as AdminGrade[]).map((g) => (
                      <label key={g} onClick={() => setForm({ ...form, grade: g })}
                        style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14, fontWeight: form.grade === g ? 700 : 400, color: form.grade === g ? "var(--g800)" : "var(--g500)" }}>
                        <span style={{
                          width: 20, height: 20, borderRadius: "50%", border: form.grade === g ? "2px solid var(--or)" : "2px solid var(--g300)",
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>
                          {form.grade === g && <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--or)" }} />}
                        </span>
                        {g}
                      </label>
                    ))}
                  </div>
                </div>

                {/* ID */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>ID <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="text" value={form.loginId} onChange={(e) => setForm({ ...form, loginId: e.target.value })}
                    placeholder="관리자 ID를 입력하세요."
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 관리자 명 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>관리자 명 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="관리자 명을 입력하세요."
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 연락처 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>연락처</label>
                  <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="하이픈(-) 입력 (예시: 010-0000-0000)"
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 이메일 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>이메일 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="관리자 이메일을 입력하세요."
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 비밀번호 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>비밀번호 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="영문, 숫자, 특수문자 조합 9~16자리 입력"
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 비밀번호 확인 */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>비밀번호 확인 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="password" value={form.passwordConfirm} onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
                    placeholder="영문, 숫자, 특수문자 조합 9~16자리 입력"
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 접근 IP */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>접근 IP</label>
                  <input type="text" value={form.accessIp} onChange={(e) => setForm({ ...form, accessIp: e.target.value })}
                    placeholder="접근 IP를 입력하세요."
                    style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {/* 담당 그룹 (그룹관리자인 경우) */}
                {form.grade === "그룹관리자" && (
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>담당 그룹 <span style={{ color: "var(--or)" }}>*</span></label>
                    <select value={form.assignedGroup} onChange={(e) => setForm({ ...form, assignedGroup: e.target.value })}
                      style={{ width: "100%", height: 44, border: "1px solid var(--g200)", borderRadius: 6, padding: "0 14px", fontSize: 14, color: "var(--g800)", outline: "none", boxSizing: "border-box", background: "#fff", appearance: "none" as const }}>
                      <option value="">담당 그룹을 선택하세요.</option>
                      <option value="biz">사업본부</option>
                      <option value="biz-exec">사업수행팀</option>
                      <option value="biz-qc">QC팀</option>
                      <option value="biz-sales">영업팀</option>
                      <option value="rnd">연구소</option>
                      <option value="rnd-dev1">개발1팀</option>
                      <option value="rnd-dev2">개발2팀</option>
                      <option value="mgmt">경영관리실</option>
                      <option value="mgmt-hr">인사팀</option>
                      <option value="mgmt-fin">재무팀</option>
                      <option value="mkt">전략마케팅실</option>
                    </select>
                    <p style={{ fontSize: 11.5, color: "var(--g400)", marginTop: 4 }}>해당 그룹의 사용자 및 정책을 관리합니다.</p>
                  </div>
                )}

                {/* 관리자 권한 */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "var(--g700)" }}>관리자 권한</label>
                    <Info style={{ width: 14, height: 14, color: "var(--g400)" }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    {PERMISSIONS.map((p) => (
                      <label key={p} style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", fontSize: 14, color: "var(--g700)" }}>
                        <input type="checkbox" checked={form.permissions.includes(p)} onChange={() => togglePerm(p)}
                          style={{ width: 18, height: 18, accentColor: "var(--or)", cursor: "pointer" }} />
                        {p}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal footer */}
              <div style={{ display: "flex", justifyContent: "center", gap: 10, padding: "16px 24px 20px", borderTop: "1px solid var(--g100)" }}>
                <button onClick={() => setShowModal(false)}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 24px", fontSize: 14, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                  <span style={{ fontSize: 15 }}>×</span> 취소
                </button>
                <button onClick={handleSave}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 24px", fontSize: 14, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  등록
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
