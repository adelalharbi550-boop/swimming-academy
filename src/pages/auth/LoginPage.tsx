import { LoginForm } from '@/features/auth/LoginForm'

export function LoginPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{
        background:
          'radial-gradient(ellipse at 20% 30%, rgba(14,165,233,0.07) 0%, transparent 60%), #060b18',
      }}
    >
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="h-16 w-16 rounded-3xl bg-accent-gradient flex items-center justify-center text-3xl mx-auto mb-5 shadow-2xl shadow-accent/30">
            🏊
          </div>
          <h1 className="text-2xl font-black text-text mb-1">Swimming Academy Pro</h1>
          <p className="text-text-muted text-sm">نظام إدارة الأكاديميات والمسابح</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-4xl border border-border p-7 shadow-2xl animate-fade-up">
          <h2 className="text-lg font-black text-text mb-6">تسجيل الدخول</h2>
          <LoginForm />
        </div>

        <p className="text-center text-xs text-text-muted mt-5">
          Swimming Academy Pro v2.0 — Production
        </p>
      </div>
    </div>
  )
}
