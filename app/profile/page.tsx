import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "@/app/profile/ProfileForm";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, email, major, year, bio")
    .eq("id", user.id)
    .single();

  const avatarUrl =
    profile?.avatar_url ??
    (user.user_metadata?.avatar_url as string | undefined);
  const email = profile?.email ?? user.email ?? "";
  const displayName =
    profile?.display_name ??
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    "";

  return (
    <main className="min-h-screen bg-[#15110d] text-[#f7efe1]">
      <section className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 lg:py-14">
        <Link
          className="text-sm font-medium text-[#e9bd77] transition hover:text-[#f0cd92]"
          href="/"
        >
          &larr; Back to study spots
        </Link>

        <header className="mt-6 flex flex-col gap-5 border-b border-[#f7efe1]/12 pb-8 sm:flex-row sm:items-center">
          {avatarUrl ? (
            <Image
              alt=""
              className="h-20 w-20 rounded-full border border-[#f7efe1]/14 object-cover"
              height={80}
              src={avatarUrl}
              unoptimized
              width={80}
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-[#f7efe1]/14 bg-[#211a14] text-2xl font-semibold text-[#e9bd77]">
              {(displayName || email || "?").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <h1 className="text-3xl font-semibold tracking-normal text-[#fff7e7]">
              {displayName || "Your profile"}
            </h1>
            <p className="mt-1 text-sm text-[#b9aa92]">{email}</p>
          </div>
        </header>

        <div className="mt-8 rounded-lg border border-[#f7efe1]/14 bg-[#1b140f] p-6">
          <h2 className="mb-5 text-xl font-semibold">Edit your details</h2>
          <ProfileForm
            values={{
              display_name: displayName,
              major: profile?.major ?? "",
              year: profile?.year ?? "",
              bio: profile?.bio ?? "",
            }}
          />
        </div>
      </section>
    </main>
  );
}
