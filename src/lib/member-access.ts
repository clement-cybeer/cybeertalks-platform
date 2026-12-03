export function canAccessProfile(profile: { status: string; trial_ends_at: string | null } | null) {
  return profile?.status === "active" ||
    (profile?.status === "trial" && (!profile.trial_ends_at || Date.parse(profile.trial_ends_at) > Date.now()));
}
