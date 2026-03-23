import { ImageIcon } from "lucide-react";
import { Box } from "@/components/ui/layout/Box";

type SiteThumbnailProps = {
  src?: string;
  alt: string;
};

export function SiteThumbnail({ src, alt }: SiteThumbnailProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="size-12 shrink-0 rounded-md object-cover"
      />
    );
  }

  return (
    <Box
      className="flex size-12 shrink-0 items-center justify-center rounded-md bg-stone-200 text-stone-500"
      aria-hidden
    >
      <ImageIcon className="size-5" strokeWidth={1.5} />
    </Box>
  );
}
