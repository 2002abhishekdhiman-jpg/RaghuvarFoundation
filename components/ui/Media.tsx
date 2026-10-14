import Image from "next/image";
import type { Asset } from "@/lib/types";

const tones = {
  warm: "linear-gradient(135deg,#f6d9a8,#e9a55b)",
  teal: "linear-gradient(135deg,#bfe3d8,#5fae9a)",
  rose: "linear-gradient(135deg,#f6c9c9,#e08484)",
  sand: "linear-gradient(135deg,#efe3d0,#cdb08a)",
  dusk: "linear-gradient(135deg,#3b4666,#1a2244)",
};
export type Tone = keyof typeof tones;

type Props = { asset?: Asset; tone?: Tone; className?: string; sizes?: string; priority?: boolean; position?: string };

/** Admin image slot: asset hai to real image, warna placeholder. */
export default function Media({ asset, tone = "warm", className = "", sizes = "(min-width:768px) 33vw, 100vw", priority, position = "center" }: Props) {
  const pos = /\b(absolute|fixed)\b/.test(className) ? "" : "relative";
  return (
    <div className={`${pos} overflow-hidden ${className}`} style={{ background: tones[tone] }}>
      {asset?.url ? (
        <Image src={asset.url} alt={asset.alt} fill sizes={sizes} priority={priority} className="object-cover" style={{ objectPosition: position }} />
      ) : (
        <svg aria-hidden className="absolute inset-0 m-auto h-8 w-8 opacity-30 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 8" />
        </svg>
      )}
    </div>
  );
}
