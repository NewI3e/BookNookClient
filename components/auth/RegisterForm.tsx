"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, UploadCloud, X } from "lucide-react"
import { toast } from "sonner"

import {
  API_BASE_URL,
  getLoginUrl,
  getSafeRedirectPath,
} from "@/lib/auth"
import { authClient } from "@/lib/auth-client"

interface RegisterFormProps {
  redirectTo?: string
}

export function RegisterForm({ redirectTo = "/" }: RegisterFormProps) {
  const router = useRouter()
  const safeRedirect = getSafeRedirectPath(redirectTo)
  const loginHref = getLoginUrl(safeRedirect)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [password, setPassword] = React.useState("")
  const [errorMessage, setErrorMessage] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)

  async function handleGoogleLogin() {
    setIsGoogleLoading(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: safeRedirect,
      })
      if (error) {
        toast.error(error.message || "Google sign-in failed.")
        setIsGoogleLoading(false)
      }
    } catch {
      toast.error("Unable to start Google sign-in.")
      setIsGoogleLoading(false)
    }
  }

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG or PNG).")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be under 10 MB.")
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setPhotoFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function handleRemovePhoto(event: React.MouseEvent) {
    event.stopPropagation()
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setPhotoFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function validatePassword(value: string): string | null {
    if (value.length < 6) {
      return "Password must be at least 6 characters long."
    }
    if (!/[A-Z]/.test(value)) {
      return "Password must include at least one uppercase letter."
    }
    if (!/[a-z]/.test(value)) {
      return "Password must include at least one lowercase letter."
    }
    return null
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (!name.trim() || !email.trim()) {
      setErrorMessage("Please enter your full name and email.")
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setErrorMessage(passwordError)
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("name", name.trim())
      formData.append("email", email.trim())
      formData.append("password", password)
      if (photoFile) {
        formData.append("photo", photoFile)
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        body: formData,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        const message = data?.message || "Registration failed."
        setErrorMessage(message)
        toast.error(message)
        return
      }

      toast.success("Account created! Please login to continue.")
      router.push(loginHref)
    } catch {
      const message = "Unable to connect to the server. Please try again."
      setErrorMessage(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          {errorMessage}
        </div>
      )}

      {/* Row 1: Full Name & Email */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Full Name
          </label>
          <input
            id="register-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Amina Rahman"
            className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="amina@booknook.org"
            className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>
      </div>

      {/* Profile Photo Upload (ImgBB) */}
      <div>
        <label
          htmlFor="register-photo-input"
          className="mb-1.5 block text-xs font-medium text-foreground"
        >
          Profile Photo
        </label>
        <input
          ref={fileInputRef}
          id="register-photo-input"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="sr-only"
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              fileInputRef.current?.click()
            }
          }}
          className="flex cursor-pointer items-center gap-3.5 rounded-xl border border-dashed border-border bg-background/60 px-4 py-3 transition-colors hover:border-primary/50 hover:bg-muted/30"
        >
          {previewUrl && photoFile ? (
            <>
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Selected profile preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {photoFile.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Click to change photo (hosted via imgbb)
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemovePhoto}
                aria-label="Remove selected photo"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
                <UploadCloud className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground">
                  Choose photo
                </p>
                <p className="text-[11px] text-muted-foreground">
                  JPG, PNG or WEBP up to 10 MB
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="register-password"
          className="mb-1.5 block text-xs font-medium text-foreground"
        >
          Password
        </label>
        <input
          id="register-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
          className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Must include an uppercase letter, a lowercase letter, and at least 6
          characters.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating Account...
          </>
        ) : (
          "Register"
        )}
      </button>

      {/* Divider */}
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border" />
        <span className="mx-3 shrink-0 text-xs text-muted-foreground">or</span>
        <div className="flex-grow border-t border-border" />
      </div>

      {/* Google Sign Up */}
      <button
        type="button"
        disabled={isGoogleLoading}
        onClick={handleGoogleLogin}
        className="flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-card py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </button>

      <p className="pt-1 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-semibold text-primary hover:underline"
        >
          Login here
        </Link>
      </p>
    </form>
  )
}
