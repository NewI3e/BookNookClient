import type { Metadata } from "next"

import { MyProfileView } from "@/components/profile/MyProfileView"

export const metadata: Metadata = {
  title: "BookNook | My Profile",
  description:
    "Manage your BookNook reader profile, reading preferences, and community activity.",
}

export default function MyProfilePage() {
  return <MyProfileView />
}
