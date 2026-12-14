import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import ImageToolPage from "@/components/ImageToolPage";

export const metadata = backgroundPageMetadata(
  "/image-upscaler",
  "Free Image Upscaler | Enlarge and Sharpen Photos up to 4×",
  "Upscale JPG, PNG or WebP images by 2×, 3× or 4×. Adjust sharpening, preview the result and download directly from your browser.",
  "website",
);

export default function ImageUpscalerPage() {
  return <ImageToolPage mode="upscale" />;
}
