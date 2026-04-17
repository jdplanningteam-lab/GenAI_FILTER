import { getCertificates, addCertificate } from "@/lib/store";

export async function GET() {
  return Response.json(getCertificates());
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, issuer, validFrom, validTo, status, fingerprint } = body;

  if (!name) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const cert = {
    id: `cert-${Date.now()}`,
    name,
    issuer: issuer ?? "",
    validFrom: validFrom ?? "",
    validTo: validTo ?? "",
    status: status ?? "active",
    fingerprint: fingerprint ?? "",
  };

  addCertificate(cert);
  return Response.json(cert, { status: 201 });
}
