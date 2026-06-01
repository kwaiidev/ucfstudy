"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { signOut } from "@/app/auth/actions";

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function signInWithGoogle() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  if (loading) {
    return (
      <span className="rounded-lg border border-[#f7efe1]/18 bg-[#211a14]/55 px-4 py-2 text-sm font-medium text-[#b9aa92]">
        ...
      </span>
    );
  }

  if (!user) {
    return (
      <button
        className="rounded-lg border border-[#8da17b]/65 bg-[#263124]/70 px-4 py-2 text-sm font-medium text-[#e8f3df] transition hover:border-[#8da17b]"
        onClick={signInWithGoogle}
        type="button"
      >
        Sign in with Google
      </button>
    );
  }

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email ??
    "Profile";
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;

  return (
    <span className="flex items-center gap-2">
      <Link
        className="flex items-center gap-2 rounded-lg border border-[#f7efe1]/18 bg-[#211a14]/55 px-3 py-2 text-sm font-medium text-[#f7efe1] transition hover:border-[#e9bd77]/70"
        href="/profile"
      >
        {avatarUrl ? (
          <Image
            alt=""
            className="h-6 w-6 rounded-full object-cover"
            height={24}
            src={avatarUrl}
            unoptimized
            width={24}
          />
        ) : null}
        <span className="max-w-32 truncate">{displayName}</span>
      </Link>
      <form action={signOut}>
        <button
          className="rounded-lg border border-[#8da17b]/65 bg-[#263124]/70 px-4 py-2 text-sm font-medium text-[#e8f3df] transition hover:border-[#8da17b]"
          type="submit"
        >
          Sign out
        </button>
      </form>
    </span>
  );
}
