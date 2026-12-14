import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import ImageToolPage from "@/components/ImageToolPage";

export const metadata = backgroundPageMetadata(
  "/image-resizer",
  "Free Image Resizer | Resize JPG, PNG and WebP Online",
  "Resize JPG, PNG or WebP to an exact width and height online. Keep the aspect ratio and download for free. Your image stays on your device.",
  "website",
);

export default function ImageResizerPage() {
  return <ImageToolPage mode="resize" />;
}
