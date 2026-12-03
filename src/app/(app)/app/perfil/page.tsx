import { requireMember } from "@/lib/supabase/membership";
import { emptyProfile } from "@/lib/member-profile";
import { ProfileEditor } from "./profile-editor";

export default async function ProfilePage() {
  const { supabase, user } = await requireMember();
  const { data: profile, error } = await supabase.from("profiles")
    .select("full_name, headline, sector, city, can_help_with, looking_for, linkedin_url, whatsapp_phone, show_whatsapp, newsletter_opt_in, avatar_url")
    .eq("id", user.id).maybeSingle();

  return (
    <>
      <h1 className="font-heading text-4xl font-extrabold tracking-tight">Mi perfil</h1>
      <p className="mt-3 text-muted-foreground">Edita lo que verán los demás miembros en tu tarjeta.</p>
      {error
        ? <p role="alert" className="glass mt-8 p-5 text-rose-300">No pudimos cargar tu perfil. Vuelve a intentarlo.</p>
        : <ProfileEditor userId={user.id} initialProfile={profile ?? emptyProfile} />}
    </>
  );
}
