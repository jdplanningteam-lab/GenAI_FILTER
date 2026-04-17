"use client";

import { useEffect, useState } from "react";

interface Certificate {
  id: string;
  name: string;
  issuer: string;
  validFrom: string;
  validTo: string;
  status: string;
  fingerprint: string;
}

const statusStyle: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-600",
  expired: "bg-red-50 text-red-500",
  revoked: "bg-gray-100 text-text-muted",
};

const statusLabel: Record<string, string> = {
  active: "유효",
  expired: "만료",
  revoked: "폐기",
};

export default function CertificatesPage() {
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchCerts = () => {
    fetch("/api/certificates")
      .then((r) => r.json())
      .then((data) => {
        setCerts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  const handleDownload = (cert: Certificate) => {
    alert(`인증서 "${cert.name}" 다운로드 (데모)`);
  };

  const formatDate = (dateStr: string) => {
    return dateStr.replace(/-/g, ".");
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 4 }}>인증서 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>SSL/TLS 인증서를 관리하고 CA 인증서를 생성합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>인증서 관리</span>
          </nav>
        </div>

        {loading ? (
          <div className="text-[13px] text-text-muted">로딩 중...</div>
        ) : certs.length === 0 ? (
          <div className="bg-white rounded border border-border p-8 text-center text-[13px] text-text-muted">
            등록된 인증서가 없습니다.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {certs.map((cert) => (
              <div key={cert.id} className="bg-white rounded border border-border p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-[14px] font-semibold text-text-primary">{cert.name}</div>
                    <div className="text-[12px] text-text-muted mt-0.5">발급자: {cert.issuer}</div>
                  </div>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      statusStyle[cert.status] || "bg-gray-100 text-text-muted"
                    }`}
                  >
                    {statusLabel[cert.status] || cert.status}
                  </span>
                </div>

                <div className="border-t border-border pt-3 mt-2 space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-secondary">발급 대상</span>
                    <span className="text-text-primary font-medium">*.genai-filter.local</span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-secondary">유효 기간</span>
                    <span className="text-text-primary">
                      {formatDate(cert.validFrom)} ~ {formatDate(cert.validTo)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-secondary">인증서 경로</span>
                    <span className="text-text-primary font-mono text-[11px]">/etc/ssl/certs/genai-filter-ca.crt</span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-secondary">KEY</span>
                    <span className="text-text-primary font-mono text-[11px]">{cert.fingerprint}</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleDownload(cert)}
                    className="px-3 py-1.5 border border-border text-[12px] text-text-secondary rounded hover:bg-gray-50 transition-colors"
                  >
                    다운로드
                  </button>
                  <button
                    onClick={() => alert("인증서 교체 기능")}
                    className="px-3 py-1.5 border border-accent text-[12px] text-accent rounded hover:bg-accent hover:text-white transition-colors"
                  >
                    인증서 교체
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
