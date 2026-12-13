import { Disc3 } from "lucide-react";

type Platform = "youtube" | "tiktok" | "facebook" | "local";

type VideoItem = {
  id: number;
  title: string;
  platform: Platform;
  url: string;
  portrait?: boolean;
};

// Paste Jimbo's real YouTube / TikTok / Facebook video URLs here.
const VIDEOS: VideoItem[] = [
  {
    id: 1,
    title: "Fancy Dress Party",
    platform: "facebook",
    url: "https://www.facebook.com/reel/29573324385594558",
  },
  {
    id: 2,
    title: "Live at Sandy Park, Exeter Chiefs",
    platform: "facebook",
    url: "https://www.facebook.com/reel/1793945538515750/?s=single_unit",
  },
  {
    id: 3,
    title: "Fez Party",
    platform: "facebook",
    url: "https://www.facebook.com/reel/1017238618006368",
  },
  {
    id: 4,
    title: "Social Club Night",
    platform: "facebook",
    url: "https://www.facebook.com/reel/684556587401109",
  },
  {
    id: 5,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/26978e64-85a8-48d1-9d29-b561fbe2e386.mp4",
  },
  {
    id: 6,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/4136884b-95eb-41a7-a9a2-5af74653b01b.mp4",
  },
  {
    id: 7,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/78456b68-f5f1-4b10-8c1a-7f0f77788202.mp4",
  },
  {
    id: 8,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/db9e7811-1443-4a9c-8be2-75a33379c06e.mp4",
    portrait: true,
  },
  {
    id: 9,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/e2d4d33e-9b14-45d7-a2dc-8a647f2b2d71.mp4",
  },
  {
    id: 10,
    title: "DJ Jimbo Live",
    platform: "local",
    url: "/videos/ed1cdfff-b38d-4035-b1a9-ebac4f376aee.mp4",
  },
];

function getYoutubeEmbedSrc(url: string): string | null {
  const watchMatch = url.match(/[?&]v=([\w-]{6,})/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;

  const shortMatch = url.match(/youtu\.be\/([\w-]{6,})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;

  const embedMatch = url.match(/youtube\.com\/embed\/([\w-]{6,})/);
  if (embedMatch) return `https://www.youtube.com/embed/${embedMatch[1]}`;

  return null;
}

function getTikTokEmbedSrc(url: string): string | null {
  const match = url.match(/\/video\/(\d+)/);
  if (!match) return null;
  return `https://www.tiktok.com/embed/v2/${match[1]}`;
}

function getFacebookEmbedSrc(url: string): string {
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    url
  )}&show_text=false`;
}

function getEmbedSrc(video: VideoItem): string | null {
  switch (video.platform) {
    case "youtube":
      return getYoutubeEmbedSrc(video.url);
    case "tiktok":
      return getTikTokEmbedSrc(video.url);
    case "facebook":
      return getFacebookEmbedSrc(video.url);
    default:
      return null;
  }
}

export default function Videos() {
  return (
    <section id="videos" className="bg-black px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <div className="mb-3 flex items-center justify-center gap-2 text-brand-gold">
            <Disc3 className="h-6 w-6 animate-spin" style={{ animationDuration: "4s" }} />
            <span className="text-sm font-semibold uppercase tracking-widest">
              On the decks
            </span>
            <Disc3 className="h-6 w-6 animate-spin" style={{ animationDuration: "4s" }} />
          </div>
          <h2 className="font-display text-4xl text-brand-cream sm:text-5xl">
            VIDEOS
          </h2>
          <span className="mx-auto mt-3 block h-1 w-20 rounded-full bg-brand-red" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
          {VIDEOS.map((video) => {
            const embedSrc =
              video.platform === "local" ? null : getEmbedSrc(video);
            const isPortrait =
              video.portrait ??
              (video.platform === "tiktok" || video.url.includes("/reel/"));

            return (
              <div
                key={video.id}
                className="group overflow-hidden rounded-xl border border-brand-cream/10 bg-brand-navy/10 shadow-lg shadow-black/40"
              >
                <div
                  className={`relative mx-auto w-full overflow-hidden ${
                    isPortrait ? "aspect-[9/16] max-w-xs" : "aspect-video"
                  }`}
                >
                  {video.platform === "local" ? (
                    <video
                      className="absolute inset-0 h-full w-full object-cover"
                      src={video.url}
                      controls
                      preload="metadata"
                    />
                  ) : embedSrc ? (
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src={embedSrc}
                      title={video.title}
                      loading="lazy"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-brand-navy/20 px-4 text-center text-sm text-brand-cream/60">
                      Couldn&apos;t read a video ID from this URL.
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-semibold text-brand-cream">
                    {video.title}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-brand-gold" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
