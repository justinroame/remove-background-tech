import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import ImageToolPage from "@/components/ImageToolPage";

export const metadata = backgroundPageMetadata(
  "/image-upscaler",
  "Free AI Image Upscaler | Enlarge and Sharpen Photos up to 4×",
  "Enlarge JPG, PNG or WebP images by 2× or 4× with the Real-ESRGAN AI model. Compare the result with your original and download it free.",
  "website",
);

export default function ImageUpscalerPage() {
  return <ImageToolPage mode="upscale" />;
}
