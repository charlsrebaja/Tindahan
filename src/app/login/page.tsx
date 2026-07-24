"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    async (_prevState: { error: string } | undefined, formData: FormData) => {
      return await loginAction(formData);
    },
    undefined
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--color-background)",
        padding: "16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "400px" }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          {/* Barcode stripe motif */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2px",
              marginBottom: "24px",
              height: "32px",
            }}
          >
            {[3, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 3, 1, 2, 3, 1, 4, 2].map(
              (w, i) => (
                <span
                  key={i}
                  style={{
                    display: "block",
                    width: `${w}px`,
                    height: "100%",
                    backgroundColor:
                      i % 3 === 0
                        ? "var(--color-primary)"
                        : "var(--color-text-primary)",
                    borderRadius: "1px",
                    opacity: i % 3 === 0 ? 1 : 0.2,
                  }}
                />
              )
            )}
          </div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "var(--color-text-primary)",
              marginBottom: "8px",
              letterSpacing: "-0.02em",
            }}
          >
            Tindahan
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: "var(--color-text-muted)",
            }}
          >
            Store Inventory Management System
          </p>
        </div>

        {/* Login form */}
        <div
          style={{
            border: "1px solid var(--color-border)",
            borderRadius: "12px",
            padding: "32px",
          }}
        >
          <h2
            style={{
              fontSize: "18px",
              fontWeight: 600,
              marginBottom: "24px",
              color: "var(--color-text-primary)",
            }}
          >
            Sign in to your account
          </h2>

          {state?.error && (
            <div
              style={{
                padding: "12px 16px",
                backgroundColor: "#fde8e8",
                border: "1px solid #fca5a5",
                borderRadius: "8px",
                fontSize: "13px",
                color: "var(--color-destructive)",
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                style={{ flexShrink: 0 }}
              >
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 5v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="8" cy="11" r="0.75" fill="currentColor" />
              </svg>
              {state.error}
            </div>
          )}

          <form action={formAction}>
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="login-email" className="input-label">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@tindahan.com"
                className="input-field"
                disabled={isPending}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label htmlFor="login-password" className="input-label">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                className="input-field"
                disabled={isPending}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={isPending}
              style={{ width: "100%" }}
            >
              {isPending ? (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    style={{
                      animation: "spin 1s linear infinite",
                    }}
                  >
                    <circle
                      cx="8"
                      cy="8"
                      r="6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="28"
                      strokeDashoffset="8"
                      strokeLinecap="round"
                    />
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            fontSize: "12px",
            color: "var(--color-text-light)",
            marginTop: "24px",
          }}
        >
          Default credentials: admin@tindahan.com / admin123
        </p>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
