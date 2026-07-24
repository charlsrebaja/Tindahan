import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "./sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar
        userName={session.user.name || "User"}
        userRole={session.user.role}
      />
      <main
        style={{
          flex: 1,
          marginLeft: "260px",
          transition: "margin-left 200ms ease",
          minHeight: "100vh",
        }}
      >
        {/* Topbar */}
        <div className="topbar">
          <div />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "13px",
              color: "var(--color-text-muted)",
            }}
          >
            <span>
              Signed in as{" "}
              <strong style={{ color: "var(--color-text-primary)" }}>
                {session.user.name}
              </strong>
            </span>
            <span
              style={{
                padding: "2px 8px",
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                background: "var(--color-primary-light)",
                color: "var(--color-primary)",
                borderRadius: "4px",
              }}
            >
              {session.user.role}
            </span>
          </div>
        </div>

        {/* Page content */}
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
