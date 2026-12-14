import { backgroundPageMetadata } from "@/components/BackgroundGuide";
import ImageToolPage from "@/components/ImageToolPage";

export const metadata = backgroundPageMetadata(
  "/image-compressor",
  "Free Image Compressor | Compress an Image to 100 KB or Any Size",
  "Compress a JPG, PNG or WebP to 100 KB or a custom file-size limit. Preview your results and download a JPG or WebP. No signup or upload required.",
  "website",
);

export default function ImageCompressorPage() {
  return <ImageToolPage mode="compress" />;
}
