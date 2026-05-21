import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authService } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useUIStore } from '@/store/uiStore'

const loginSchema = z.object({
  email:    z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const addToast = useUIStore((s) => s.addToast)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      await authService.signIn(data)
      // Auth state change listener in useAuth() will handle the rest
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'فشل تسجيل الدخول. تحقق من بياناتك.',
        'error'
      )
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Input
        label="البريد الإلكتروني"
        type="email"
        placeholder="your@email.com"
        dir="ltr"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="كلمة المرور"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        dir="ltr"
        autoComplete="current-password"
        error={errors.password?.message}
        endIcon={
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="text-text-muted hover:text-text-dim transition-colors"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        }
        {...register('password')}
      />

      <Button
        type="submit"
        isLoading={isSubmitting}
        fullWidth
        size="lg"
      >
        دخول إلى النظام
      </Button>
    </form>
  )
}
