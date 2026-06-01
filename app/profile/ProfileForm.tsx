"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileUpdateState } from "@/app/profile/actions";

type ProfileFormValues = {
  display_name: string;
  major: string;
  year: string;
  bio: string;
};

const yearOptions = [
  "",
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Graduate",
  "Alumni",
];

export default function ProfileForm({ values }: { values: ProfileFormValues }) {
  const [state, formAction, pending] = useActionState<
    ProfileUpdateState,
    FormData
  >(updateProfile, {});

  return (
    <form action={formAction} className="grid gap-5">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[#d8c8b2]">
          Display name
        </span>
        <input
          className="h-12 w-full rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 text-sm text-[#fff7e7] outline-none transition placeholder:text-[#8f806d] focus:border-[#e9bd77]"
          defaultValue={values.display_name}
          maxLength={80}
          name="display_name"
          placeholder="How your name shows up"
          required
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#d8c8b2]">
            Major
          </span>
          <input
            className="h-12 w-full rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 text-sm text-[#fff7e7] outline-none transition placeholder:text-[#8f806d] focus:border-[#e9bd77]"
            defaultValue={values.major}
            maxLength={80}
            name="major"
            placeholder="e.g. Computer Science"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#d8c8b2]">
            Year
          </span>
          <select
            className="h-12 w-full rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 text-sm text-[#fff7e7] outline-none transition focus:border-[#e9bd77]"
            defaultValue={values.year}
            name="year"
          >
            {yearOptions.map((option) => (
              <option key={option || "none"} value={option}>
                {option || "Select year"}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[#d8c8b2]">
          Bio
        </span>
        <textarea
          className="min-h-28 w-full resize-y rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 py-3 text-sm leading-7 text-[#fff7e7] outline-none transition placeholder:text-[#8f806d] focus:border-[#e9bd77]"
          defaultValue={values.bio}
          maxLength={400}
          name="bio"
          placeholder="Favorite spots, study style, go-to order..."
        />
      </label>

      {state.error ? (
        <p className="rounded-lg border border-[#b9776a] bg-[#3a221d] px-4 py-3 text-sm font-semibold text-[#f0c8bd]">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg border border-[#8da17b] bg-[#263124] px-4 py-3 text-sm font-semibold text-[#e8f3df]">
          Profile saved.
        </p>
      ) : null}

      <button
        className="w-fit rounded-lg bg-[#e9bd77] px-5 py-3 font-semibold text-[#21160f] transition hover:bg-[#f0cd92] disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
