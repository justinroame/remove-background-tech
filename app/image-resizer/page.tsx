import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import ImageToolPage from "@/components/ImageToolPage";

export const metadata = backgroundPageMetadata(
  "/image-resizer",
  "Free Image Resizer | Resize JPG, PNG and WebP Online",
  "Resize JPG, PNG or WebP to exact pixel dimensions or make a photo square without cropping. Add white or transparent padding right in your browser.",
  "website",
);

export default function ImageResizerPage() {
  return <ImageToolPage mode="resize" />;
}
