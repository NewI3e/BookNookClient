"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookMarked,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

import { FriendlyErrorCard } from "@/components/ui/FriendlyErrorCard"
import {
  API_BASE_URL,
  getLoginUrl,
  setAuthSession,
  useAuth,
  type AuthUser,
} from "@/lib/auth"

interface ProfileStats {
  shared: number
  borrowed: number
  returned: number
}

interface ProfileResponse {
  user: AuthUser & { createdAt?: string }
  stats: ProfileStats
}

function formatMemberSince(value?: string): string {
  if (!value) return "Member"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Member"
  return `Member since ${date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })}`
}

export function MyProfileView() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, isLoggedIn } = useAuth()

  const [isLoading, setIsLoading] = React.useState(true)
  const [hasError, setHasError] = React.useState(false)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [name, setName] = React.useState(user?.name || "")
  const [email, setEmail] = React.useState(user?.email || "")
  const [photoUrl, setPhotoUrl] = React.useState(user?.photoUrl || "")
  const [createdAt, setCreatedAt] = React.useState<string | undefined>()
  const [stats, setStats] = React.useState<ProfileStats>({
    shared: 0,
    borrowed: 0,
    returned: 0,
  })

  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Private route: redirect unauthenticated users to /login
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn) {
        router.push(getLoginUrl(pathname))
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [isLoggedIn, pathname, router])

  // Load profile and library activity stats
  React.useEffect(() => {
    if (!token) return

    let cancelled = false

    fetch(`${API_BASE_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load profile")
        }
        return res.json() as Promise<ProfileResponse>
      })
      .then((data) => {
        if (!cancelled) {
          setName(data.user.name || "")
          setEmail(data.user.email || "")
          setPhotoUrl(data.user.photoUrl || "")
          setCreatedAt(data.user.createdAt)
          setStats(data.stats)
          setHasError(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, reloadKey])

  // Cleanup blob preview URL
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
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

  async function handleSaveChanges(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) {
      toast.error("Please login again to update your profile.")
      router.push(getLoginUrl(pathname))
      return
    }

    if (!name.trim()) {
      toast.error("Full name cannot be empty.")
      return
    }

    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.append("name", name.trim())
      if (photoFile) {
        formData.append("photo", photoFile)
      }

      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to update profile.")
      }

      const updatedUser = data.user as AuthUser
      setName(updatedUser.name || "")
      setPhotoUrl(updatedUser.photoUrl || "")
      setPhotoFile(null)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      }

      // Sync updated user name & photo into Navbar/session
      setAuthSession({
        token,
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          photoUrl: updatedUser.photoUrl,
        },
      })

      toast.success("Profile updated successfully!")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile."
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
        <p className="text-sm text-muted-foreground">
          Checking your session...
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
        <p className="text-sm text-muted-foreground">
          Loading your reader profile...
        </p>
      </div>
    )
  }

  if (hasError) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <FriendlyErrorCard
          variant="server"
          badge="Profile Unavailable"
          title="Unable to Load Your Profile"
          description="We couldn't fetch your account details right now. Please try again in a moment."
          onRetry={() => {
            setIsLoading(true)
            setHasError(false)
            setReloadKey((k) => k + 1)
          }}
          secondaryHref="/"
          secondaryLabel="Back to Home"
        />
      </section>
    )
  }

  const activeAvatar = previewUrl || photoUrl

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner Card */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-gradient-to-r from-card via-card to-[#EBF2EE]/70 p-6 shadow-sm sm:flex-row sm:items-center sm:p-8 dark:to-[#1E2C26]/50">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Member account
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage your BookNook reader profile, reading preferences, and
            community activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/my-books"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <BookOpen className="h-3.5 w-3.5" />
            My Books
          </Link>
          <Link
            href="/my-borrows"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#09392b]"
          >
            <BookMarked className="h-3.5 w-3.5" />
            My Borrows
          </Link>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Profile Summary + Library Activity */}
        <div className="space-y-6 lg:col-span-4">
          {/* Profile Summary Card */}
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
            />

            <div className="relative mx-auto h-24 w-24">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-border bg-[#EBF2EE] font-serif text-2xl font-bold text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
                {activeAvatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={activeAvatar}
                    alt={name || "User avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (name || email || "B").charAt(0).toUpperCase()
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
                title="Change profile photo"
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-[#0B4635] text-white shadow-sm transition-colors hover:bg-[#09392b]"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
              {name || "BookNook Reader"}
            </h2>
            <p className="mt-0.5 break-all text-xs text-muted-foreground">
              {email}
            </p>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FAF1E6] px-3 py-1 text-[11px] font-medium text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A85D24] dark:bg-[#E09254]" />
              Community Lender
            </span>

            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-border/80 pt-4 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatMemberSince(createdAt)}</span>
            </div>
          </div>

          {/* Library Activity Card */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-serif text-sm font-bold text-foreground">
              Library Activity
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-muted/60 px-2 py-3">
                <p className="font-serif text-lg font-bold text-foreground">
                  {stats.shared}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Shared
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 px-2 py-3">
                <p className="font-serif text-lg font-bold text-[#A85D24] dark:text-[#E09254]">
                  {stats.borrowed}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Borrowed
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 px-2 py-3">
                <p className="font-serif text-lg font-bold text-[#0B4635] dark:text-[#7CD4B2]">
                  {stats.returned}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Returned
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Personal Information Form */}
        <div className="lg:col-span-8">
          <form
            onSubmit={handleSaveChanges}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8"
          >
            <div className="mb-6">
              <h2 className="font-serif text-xl font-bold text-foreground">
                Personal Information
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Update how your name and profile photo appear when you share books.
              </p>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    readOnly
                    value={email}
                    className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/70 px-3.5 py-2.5 text-sm text-muted-foreground focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Used for sign-in and borrow records
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
