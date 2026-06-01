"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import AuthButton from "@/app/components/AuthButton";

const ratingCriteria = [
  { key: "ambience", label: "Ambience" },
  { key: "noise", label: "Noise level" },
  { key: "seating", label: "Seating" },
  { key: "outlets", label: "Outlets" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "food", label: "Coffee / food" },
  { key: "lateNight", label: "Late-night" },
  { key: "safety", label: "Safety" },
  { key: "parking", label: "Parking" },
  { key: "productivity", label: "Productivity" },
] as const;

const categories = [
  "All",
  "Cafe",
  "Kava bar",
  "Bar",
  "Campus",
  "Library",
  "Restaurant",
  "Outdoor",
];

type RatingKey = (typeof ratingCriteria)[number]["key"];
type Ratings = Record<RatingKey, number>;
type View = "rated" | "submit" | "admin";
type SubmissionStatus = "Pending" | "Approved" | "Rejected";

type ReviewPhoto = {
  id: string;
  src: string;
  alt: string;
};

type Review = {
  author: string;
  body: string;
  note: string;
  photos?: ReviewPhoto[];
};

type Spot = {
  id: string;
  name: string;
  category: string;
  area: string;
  summary: string;
  bestFor: string[];
  ratings: Ratings;
  reviews: Review[];
};

type Submission = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  status: SubmissionStatus;
  photos?: ReviewPhoto[];
  ratings?: Ratings;
  targetSpotId?: string;
};

function mockPhoto(id: string, label: string, start: string, end: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><rect x="44" y="54" width="552" height="300" rx="18" fill="rgba(255,248,236,.18)" stroke="rgba(255,248,236,.4)" stroke-width="3"/><circle cx="120" cy="116" r="30" fill="rgba(233,189,119,.8)"/><path d="M88 314h464L418 178l-92 102-62-66z" fill="rgba(21,17,13,.5)"/><text x="54" y="388" fill="#fff8ec" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700">${label}</text></svg>`;

  return {
    id,
    src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    alt: label,
  };
}

const initialSpots: Spot[] = [
  {
    id: "lineage",
    name: "Lineage Coffee",
    category: "Cafe",
    area: "East Orlando",
    summary:
      "Warm tables, bright window seats, and the right amount of cafe hum for laptop work.",
    bestFor: ["Solo work", "Reading", "Coffee meetings"],
    ratings: {
      ambience: 9.4,
      noise: 8.9,
      seating: 9.0,
      outlets: 8.8,
      wifi: 9.1,
      food: 9.2,
      lateNight: 8.6,
      safety: 9.1,
      parking: 8.7,
      productivity: 9.3,
    },
    reviews: [
      {
        author: "Maya",
        body: "Great lighting and a calm coffee-shop hum. I can lock in for a few hours if I get there before the rush.",
        note: "Outlet seats go quickly.",
        photos: [
          mockPhoto("lineage-window", "window table", "#8b5a2b", "#2a2118"),
        ],
      },
      {
        author: "Andre",
        body: "Feels cozy without getting sleepy. Best for notes, laptop work, and low-key project planning.",
        note: "Better for solo study than groups.",
      },
    ],
  },
  {
    id: "hitt-library",
    name: "John C. Hitt Library",
    category: "Campus",
    area: "UCF campus",
    summary:
      "Reliable campus study base with strong Wi-Fi, quiet floors, and enough variety to match your mood.",
    bestFor: ["Deep work", "Finals week", "Group study"],
    ratings: {
      ambience: 7.8,
      noise: 9.0,
      seating: 9.4,
      outlets: 8.9,
      wifi: 9.6,
      food: 7.4,
      lateNight: 8.4,
      safety: 9.2,
      parking: 7.2,
      productivity: 9.4,
    },
    reviews: [
      {
        author: "Jules",
        body: "The safest pick when I need to get real work done. Different floors feel like different study modes.",
        note: "Gets packed during exam weeks.",
        photos: [
          mockPhoto("hitt-quiet-floor", "quiet floor", "#504231", "#171b23"),
          mockPhoto("hitt-group-table", "group table", "#796448", "#263124"),
        ],
      },
    ],
  },
  {
    id: "vespr",
    name: "Vespr Coffee Bar",
    category: "Cafe",
    area: "Waterford Lakes",
    summary:
      "A focused cafe setting with polished drinks, steady tables, and a productive evening feel.",
    bestFor: ["Writing", "Online classes", "Evening sessions"],
    ratings: {
      ambience: 8.9,
      noise: 8.0,
      seating: 8.2,
      outlets: 7.4,
      wifi: 8.3,
      food: 8.5,
      lateNight: 8.8,
      safety: 8.6,
      parking: 8.0,
      productivity: 8.7,
    },
    reviews: [
      {
        author: "Sam",
        body: "Good spot when I want cafe energy without feeling like I am fighting for a table.",
        note: "Bring headphones if you are sensitive to chatter.",
      },
    ],
  },
  {
    id: "kava-culture",
    name: "Kava Culture",
    category: "Kava bar",
    area: "Waterford / UCF area",
    summary:
      "Relaxed, social, and ambient. Better for lighter study blocks than silent cram sessions.",
    bestFor: ["Discussion", "Casual reading", "Late sessions"],
    ratings: {
      ambience: 8.8,
      noise: 6.9,
      seating: 7.8,
      outlets: 7.0,
      wifi: 7.5,
      food: 6.7,
      lateNight: 9.2,
      safety: 8.1,
      parking: 7.4,
      productivity: 7.2,
    },
    reviews: [
      {
        author: "Nico",
        body: "Not silent, but the mood is unmatched for low-pressure work. I like it for readings and discussion posts.",
        note: "More social than academic.",
      },
    ],
  },
  {
    id: "austins",
    name: "Austin's Coffee",
    category: "Cafe",
    area: "UCF adjacent",
    summary:
      "Artsy, lived-in, and late-session friendly with a louder creative-room energy.",
    bestFor: ["Night work", "Creative projects", "Group chats"],
    ratings: {
      ambience: 9.0,
      noise: 6.6,
      seating: 7.6,
      outlets: 6.8,
      wifi: 7.3,
      food: 8.2,
      lateNight: 9.5,
      safety: 7.8,
      parking: 6.9,
      productivity: 7.6,
    },
    reviews: [
      {
        author: "Tara",
        body: "Best when I need a place that still feels alive at night. Not my pick for memorization, great for drafting.",
        note: "Noise level depends on the night.",
      },
    ],
  },
  {
    id: "valencia-east",
    name: "Valencia East Library",
    category: "Library",
    area: "Valencia East",
    summary:
      "Quiet, practical, and calmer than most coffee shops when you need a reset from campus traffic.",
    bestFor: ["Quiet study", "Reading", "Catch-up days"],
    ratings: {
      ambience: 7.4,
      noise: 8.9,
      seating: 8.0,
      outlets: 7.7,
      wifi: 8.4,
      food: 5.8,
      lateNight: 6.5,
      safety: 8.8,
      parking: 8.5,
      productivity: 8.6,
    },
    reviews: [
      {
        author: "Leah",
        body: "Simple and dependable. I go here when I want fewer distractions and easier parking.",
        note: "Not much cafe ambience, but it works.",
      },
    ],
  },
];

const initialQueue: Submission[] = [
  {
    id: "queue-1",
    kind: "New spot",
    title: "Foxtail Coffee - University",
    detail: "Cafe submission with notes about outlet seats and morning crowding.",
    status: "Pending",
  },
  {
    id: "queue-2",
    kind: "Review",
    title: "John C. Hitt Library",
    detail: "Adds a quiet-floor review and updated parking notes.",
    status: "Pending",
    targetSpotId: "hitt-library",
    photos: [
      mockPhoto("queue-hitt-desk", "desk view", "#5d5144", "#202a31"),
    ],
  },
  {
    id: "queue-3",
    kind: "Edit",
    title: "Kava Culture",
    detail: "Suggests category notes for late-night study and social noise.",
    status: "Approved",
  },
];

const defaultRatings = ratingCriteria.reduce((ratings, criterion) => {
  ratings[criterion.key] = 8;
  return ratings;
}, {} as Ratings);

function getScore(ratings: Ratings) {
  const total = ratingCriteria.reduce((sum, criterion) => {
    return sum + ratings[criterion.key];
  }, 0);

  return Number((total / ratingCriteria.length).toFixed(1));
}

function formatScore(score: number) {
  return score.toFixed(1);
}

function averageRatings(current: Ratings, next: Ratings) {
  return ratingCriteria.reduce((updatedRatings, criterion) => {
    updatedRatings[criterion.key] = Number(
      ((current[criterion.key] + next[criterion.key]) / 2).toFixed(1),
    );
    return updatedRatings;
  }, {} as Ratings);
}

function readPhotoFile(file: File): Promise<ReviewPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.addEventListener("load", () => {
      resolve({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        src: String(reader.result),
        alt: file.name,
      });
    });
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [activeView, setActiveView] = useState<View>("rated");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [spotList, setSpotList] = useState(initialSpots);
  const [ratedOpenSpotId, setRatedOpenSpotId] = useState<string | null>(null);
  const [submitSpotId, setSubmitSpotId] = useState(initialSpots[0].id);
  const [newSpotName, setNewSpotName] = useState("");
  const [personalNote, setPersonalNote] = useState("");
  const [reviewPhotos, setReviewPhotos] = useState<ReviewPhoto[]>([]);
  const [ratings, setRatings] = useState<Ratings>(defaultRatings);
  const [submissionSent, setSubmissionSent] = useState(false);
  const [queue, setQueue] = useState(initialQueue);

  const ratedSpots = useMemo(() => {
    return [...spotList].sort((a, b) => getScore(b.ratings) - getScore(a.ratings));
  }, [spotList]);

  const filteredSpots = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return ratedSpots.filter((spot) => {
      const matchesCategory =
        selectedCategory === "All" || spot.category === selectedCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${spot.name} ${spot.category} ${spot.area} ${spot.summary}`
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [query, ratedSpots, selectedCategory]);

  function updateSubmissionStatus(id: string, status: SubmissionStatus) {
    const submission = queue.find((item) => item.id === id);

    if (
      status === "Approved" &&
      submission?.kind === "Review" &&
      submission.status !== "Approved" &&
      submission.targetSpotId
    ) {
      setSpotList((currentSpots) =>
        currentSpots.map((spot) =>
          spot.id === submission.targetSpotId
            ? {
                ...spot,
                ratings: submission.ratings
                  ? averageRatings(spot.ratings, submission.ratings)
                  : spot.ratings,
                reviews: [
                  {
                    author: "Demo user",
                    body: submission.detail,
                    note: "Approved from the admin queue.",
                    photos: submission.photos,
                  },
                  ...spot.reviews,
                ],
              }
            : spot,
        ),
      );
    }

    setQueue((currentQueue) =>
      currentQueue.map((submission) =>
        submission.id === id ? { ...submission, status } : submission,
      ),
    );
  }

  function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const selectedSpot = spotList.find((spot) => spot.id === submitSpotId);
    const target =
      submitSpotId === "new"
        ? newSpotName.trim() || "Untitled study spot"
        : selectedSpot?.name ?? "Untitled study spot";

    setQueue((currentQueue) => [
      {
        id: `queue-${Date.now()}`,
        kind: submitSpotId === "new" ? "New spot" : "Review",
        title: target,
        detail:
          personalNote.trim() ||
          "Rating submission with a personal note pending admin review.",
        photos: reviewPhotos,
        ratings,
        status: "Pending",
        targetSpotId: submitSpotId === "new" ? undefined : submitSpotId,
      },
      ...currentQueue,
    ]);
    setSubmissionSent(true);
    setPersonalNote("");
    setNewSpotName("");
    setReviewPhotos([]);
    setRatings(defaultRatings);
  }

  async function handlePhotoFiles(files: FileList | null) {
    if (!files) {
      setReviewPhotos([]);
      return;
    }

    const selectedFiles = Array.from(files).slice(0, 4);
    const photos = await Promise.all(selectedFiles.map(readPhotoFile));
    setReviewPhotos(photos);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#15110d] text-[#f7efe1]">
      <section className="border-b border-[#f7efe1]/10 bg-[#1b140f]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-5 sm:px-8 lg:px-10">
          <header className="flex flex-col gap-4 border-b border-[#f7efe1]/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="w-fit text-left text-2xl font-semibold tracking-normal text-[#fff9ea]"
              onClick={() => setActiveView("rated")}
              type="button"
            >
              UCFStudySpots
            </button>
            <nav className="flex flex-wrap items-center gap-2">
              {[
                ["rated", "Rated list"],
                ["submit", "Submit"],
                ["admin", "Admin"],
              ].map(([view, label]) => (
                <button
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                    activeView === view
                      ? "border-[#e9bd77] bg-[#e9bd77] text-[#21160f]"
                      : "border-[#f7efe1]/18 bg-[#211a14]/55 text-[#f7efe1] hover:border-[#e9bd77]/70"
                  }`}
                  key={view}
                  onClick={() => setActiveView(view as View)}
                  type="button"
                >
                  {label}
                </button>
              ))}
              <AuthButton />
            </nav>
          </header>

          <div className="max-w-4xl py-10 lg:py-16">
            <p className="mb-4 w-fit rounded-lg border border-[#e9bd77]/35 bg-[#211a14] px-3 py-1 text-sm font-medium text-[#e9bd77]">
              UCF area study reviews
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-normal text-[#fff7e7] sm:text-5xl lg:text-6xl">
              Simple ratings for places to study around UCF.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#d8c8b2]">
              Browse cafes, campus corners, libraries, kava bars, and late-night
              spots rated by students for focus, comfort, Wi-Fi, outlets, and vibe.
            </p>

            <div className="mt-8 grid gap-3 rounded-lg border border-[#f7efe1]/14 bg-[#211a14] p-4 sm:grid-cols-[1fr_180px]">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[.18em] text-[#b9aa92]">
                  Search
                </span>
                <input
                  className="h-12 w-full rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 text-sm text-[#fff7e7] outline-none transition placeholder:text-[#8f806d] focus:border-[#e9bd77]"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cafe, library, campus..."
                  value={query}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[.18em] text-[#b9aa92]">
                  Category
                </span>
                <select
                  className="h-12 w-full rounded-lg border border-[#f7efe1]/14 bg-[#120f0c] px-4 text-sm text-[#fff7e7] outline-none transition focus:border-[#e9bd77]"
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  value={selectedCategory}
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f3ead9] text-[#21160f]">
        {activeView === "rated" && (
          <RatedListView
            onSelectSpot={(id) => setRatedOpenSpotId(id)}
            openSpotId={ratedOpenSpotId}
            spots={filteredSpots}
          />
        )}

        {activeView === "submit" && (
          <SubmitView
            newSpotName={newSpotName}
            onNewSpotNameChange={setNewSpotName}
            onRatingChange={(key, value) =>
              setRatings((currentRatings) => ({
                ...currentRatings,
                [key]: value,
              }))
            }
            onSubmit={handleReviewSubmit}
            personalNote={personalNote}
            ratings={ratings}
            selectedSpotId={submitSpotId}
            sent={submissionSent}
            photos={reviewPhotos}
            setPersonalNote={setPersonalNote}
            setSelectedSpot={setSubmitSpotId}
            spots={spotList}
            onPhotoFiles={handlePhotoFiles}
          />
        )}

        {activeView === "admin" && (
          <AdminView queue={queue} updateSubmissionStatus={updateSubmissionStatus} />
        )}
      </section>
    </main>
  );
}

function SpotDetail({ spot }: { spot: Spot }) {
  const score = getScore(spot.ratings);
  const photos = spot.reviews.flatMap((review) => review.photos ?? []);

  return (
    <section className="rounded-lg border border-[#cdb592] bg-[#21160f] p-5 text-[#f7efe1] shadow-xl shadow-[#6a4a2d]/20 lg:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#e9bd77]">
            {spot.category} · {spot.area}
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-normal">
            {spot.name}
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-[#d8c8b2]">{spot.summary}</p>
        </div>
        <div className="w-fit rounded-lg border border-[#e9bd77]/35 bg-[#e9bd77] px-4 py-3 text-[#21160f]">
          <p className="text-sm font-bold uppercase tracking-[.16em]">
            Overall
          </p>
          <p className="text-4xl font-semibold">{formatScore(score)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {spot.bestFor.map((item) => (
          <span
            className="rounded-lg border border-[#f7efe1]/12 bg-[#2d231a] px-3 py-2 text-sm text-[#f2dec0]"
            key={item}
          >
            {item}
          </span>
        ))}
      </div>

      {photos.length > 0 && (
        <div className="mt-7">
          <h3 className="text-xl font-semibold">Student photos</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {photos.map((photo) => (
              <Image
                alt={photo.alt}
                className="aspect-[4/3] w-full rounded-lg border border-[#f7efe1]/12 object-cover"
                height={420}
                key={photo.id}
                src={photo.src}
                unoptimized
                width={640}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {ratingCriteria.map((criterion) => (
          <div key={criterion.key}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-[#d8c8b2]">{criterion.label}</span>
              <span className="font-semibold text-[#e9bd77]">
                {spot.ratings[criterion.key].toFixed(1)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#3a2a1d]">
              <div
                className="h-2 rounded-full bg-[#8da17b]"
                style={{ width: `${spot.ratings[criterion.key] * 10}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold">Student notes</h3>
        <div className="mt-4 grid gap-3">
          {spot.reviews.map((review) => (
            <article
              className="rounded-lg border border-[#f7efe1]/12 bg-[#2a2118] p-4"
              key={`${spot.id}-${review.author}`}
            >
              <p className="leading-7 text-[#f1e3ce]">&ldquo;{review.body}&rdquo;</p>
              <p className="mt-3 text-sm text-[#b9aa92]">
                {review.author} · {review.note}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function RatedListView({
  onSelectSpot,
  openSpotId,
  spots,
}: {
  onSelectSpot: (id: string) => void;
  openSpotId: string | null;
  spots: Spot[];
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#7f6145]">
          Rated list
        </p>
        <h2 className="mt-2 text-4xl font-semibold tracking-normal">
          Every study spot, highest rated first.
        </h2>
      </div>

      <div className="mt-8 overflow-hidden rounded-lg border border-[#d2bea0] bg-[#fff8ec]">
        {spots.map((spot, index) => (
          <div className="border-b border-[#e0cfb2] last:border-b-0" key={spot.id}>
            <button
              className={`grid w-full gap-4 border-2 border-transparent p-4 text-left transition hover:border-[#b98547] hover:bg-[#fff2dd] hover:ring-2 hover:ring-inset hover:ring-[#b98547] focus-visible:border-[#b98547] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b98547] sm:grid-cols-[72px_1fr_auto] sm:items-center ${
                openSpotId === spot.id
                  ? "border-[#b98547] bg-[#fff2dd] ring-2 ring-inset ring-[#b98547]"
                  : ""
              }`}
              onClick={() => onSelectSpot(spot.id)}
              type="button"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#e9bd77] text-lg font-semibold text-[#21160f]">
                {index + 1}
              </span>
              <span>
                <span className="block text-xl font-semibold">
                  {spot.name}
                </span>
                <span className="mt-1 block text-sm text-[#735941]">
                  {spot.category} · {spot.area}
                </span>
                <span className="mt-2 block max-w-3xl text-sm leading-6 text-[#5c4734]">
                  {spot.summary}
                </span>
                <span className="mt-3 flex flex-wrap gap-2">
                  {spot.bestFor.map((item) => (
                    <span
                      className="rounded-lg bg-[#ead8ba] px-2.5 py-1 text-xs font-semibold text-[#5a402d]"
                      key={item}
                    >
                      {item}
                    </span>
                  ))}
                </span>
              </span>
              <span className="w-fit rounded-lg bg-[#263124] px-4 py-3 text-[#f7efe1] sm:text-right">
                <span className="block text-xs font-bold uppercase tracking-[.14em] text-[#d8c8b2]">
                  Rating
                </span>
                <span className="block text-3xl font-semibold">
                  {formatScore(getScore(spot.ratings))}
                </span>
              </span>
            </button>
            {openSpotId === spot.id && (
              <div className="p-4 pt-0">
                <SpotDetail spot={spot} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SubmitView({
  newSpotName,
  onNewSpotNameChange,
  onPhotoFiles,
  onRatingChange,
  onSubmit,
  personalNote,
  photos,
  ratings,
  selectedSpotId,
  sent,
  setPersonalNote,
  setSelectedSpot,
  spots,
}: {
  newSpotName: string;
  onNewSpotNameChange: (value: string) => void;
  onPhotoFiles: (files: FileList | null) => void;
  onRatingChange: (key: RatingKey, value: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  personalNote: string;
  photos: ReviewPhoto[];
  ratings: Ratings;
  selectedSpotId: string;
  sent: boolean;
  setPersonalNote: (value: string) => void;
  setSelectedSpot: (value: string) => void;
  spots: Spot[];
}) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:px-10 lg:py-14">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#7f6145]">
          Pending review
        </p>
        <h2 className="mt-2 text-4xl font-semibold tracking-normal">
          Add a study spot or review.
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-[#5c4734]">
          Submissions land in the admin queue first. Reviews for an existing
          spot add to that place once approved.
        </p>
        {sent && (
          <p className="mt-5 rounded-lg border border-[#8da17b] bg-[#e8f0df] px-4 py-3 text-sm font-semibold text-[#33452e]">
            Submission added to the placeholder admin queue.
          </p>
        )}
      </section>

      <form
        className="rounded-lg border border-[#d2bea0] bg-[#fff8ec] p-5 shadow-sm"
        onSubmit={onSubmit}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-semibold text-[#4a3424]">
              Spot
            </span>
            <select
              className="h-12 w-full rounded-lg border border-[#d2bea0] bg-[#fffdf7] px-4 outline-none focus:border-[#b98547]"
              onChange={(event) => setSelectedSpot(event.target.value)}
              value={selectedSpotId}
            >
              {spots.map((spot) => (
                <option key={spot.id} value={spot.id}>
                  {spot.name}
                </option>
              ))}
              <option value="new">New spot</option>
            </select>
          </label>

          <label>
            <span className="mb-2 block text-sm font-semibold text-[#4a3424]">
              New spot name
            </span>
            <input
              className="h-12 w-full rounded-lg border border-[#d2bea0] bg-[#fffdf7] px-4 outline-none focus:border-[#b98547] disabled:opacity-55"
              disabled={selectedSpotId !== "new"}
              onChange={(event) => onNewSpotNameChange(event.target.value)}
              placeholder="Only for new spots"
              value={newSpotName}
            />
          </label>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {ratingCriteria.map((criterion) => (
            <label className="block" key={criterion.key}>
              <span className="mb-2 flex items-center justify-between gap-4 text-sm font-semibold text-[#4a3424]">
                {criterion.label}
                <span>{ratings[criterion.key]}</span>
              </span>
              <input
                className="w-full accent-[#8da17b]"
                max="10"
                min="1"
                onChange={(event) =>
                  onRatingChange(criterion.key, Number(event.target.value))
                }
                type="range"
                value={ratings[criterion.key]}
              />
            </label>
          ))}
        </div>

        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-semibold text-[#4a3424]">
            Personal notes
          </span>
          <textarea
            className="min-h-32 w-full resize-y rounded-lg border border-[#d2bea0] bg-[#fffdf7] px-4 py-3 leading-7 outline-none focus:border-[#b98547]"
            onChange={(event) => setPersonalNote(event.target.value)}
            placeholder="What is the vibe? When is it best? Any warnings?"
            value={personalNote}
          />
        </label>

        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-semibold text-[#4a3424]">
            Review photos
          </span>
          <input
            accept="image/*"
            className="block w-full rounded-lg border border-[#d2bea0] bg-[#fffdf7] px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#263124] file:px-4 file:py-2 file:font-semibold file:text-[#f7efe1]"
            multiple
            onChange={(event) => onPhotoFiles(event.target.files)}
            type="file"
          />
        </label>

        {photos.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {photos.map((photo) => (
              <Image
                alt={photo.alt}
                className="aspect-[4/3] w-full rounded-lg border border-[#d2bea0] object-cover"
                height={420}
                key={photo.id}
                src={photo.src}
                unoptimized
                width={640}
              />
            ))}
          </div>
        )}

        <button
          className="mt-5 w-full rounded-lg bg-[#263124] px-5 py-3 font-semibold text-[#f7efe1] transition hover:bg-[#33452e]"
          type="submit"
        >
          Submit for approval
        </button>
      </form>
    </div>
  );
}

function AdminView({
  queue,
  updateSubmissionStatus,
}: {
  queue: Submission[];
  updateSubmissionStatus: (id: string, status: SubmissionStatus) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[.18em] text-[#7f6145]">
          Admin queue
        </p>
        <h2 className="mt-2 text-4xl font-semibold tracking-normal">
          Review submissions before they go live.
        </h2>
      </div>

      <div className="mt-8 grid gap-4">
        {queue.map((submission) => (
          <article
            className="grid gap-4 rounded-lg border border-[#d2bea0] bg-[#fff8ec] p-5 lg:grid-cols-[1fr_auto]"
            key={submission.id}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="rounded-lg bg-[#d9c8a9] px-3 py-1 text-xs font-bold uppercase tracking-[.14em] text-[#4a3424]">
                  {submission.kind}
                </p>
                <p
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-[.14em] ${
                    submission.status === "Approved"
                      ? "bg-[#e8f0df] text-[#33452e]"
                      : submission.status === "Rejected"
                        ? "bg-[#f0dfda] text-[#704033]"
                        : "bg-[#f2e2bf] text-[#745322]"
                  }`}
                >
                  {submission.status}
                </p>
              </div>
              <h3 className="mt-3 text-2xl font-semibold">{submission.title}</h3>
              <p className="mt-2 leading-7 text-[#5c4734]">{submission.detail}</p>
              {submission.photos && submission.photos.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {submission.photos.map((photo) => (
                    <Image
                      alt={photo.alt}
                      className="aspect-[4/3] w-full rounded-lg border border-[#d2bea0] object-cover"
                      height={420}
                      key={photo.id}
                      src={photo.src}
                      unoptimized
                      width={640}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2 self-center">
              <button
                className="rounded-lg bg-[#263124] px-4 py-2 text-sm font-semibold text-[#f7efe1] transition hover:bg-[#33452e]"
                onClick={() => updateSubmissionStatus(submission.id, "Approved")}
                type="button"
              >
                Approve
              </button>
              <button
                className="rounded-lg border border-[#b98547] px-4 py-2 text-sm font-semibold text-[#704033] transition hover:bg-[#f0dfda]"
                onClick={() => updateSubmissionStatus(submission.id, "Rejected")}
                type="button"
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
