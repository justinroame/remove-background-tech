import Link from "next/link";
import ImageTool, { type ImageToolMode } from "@/components/ImageTool";

const routes = [
  { mode: "resize", href: "/image-resizer", label: "Image resizer" },
  { mode: "compress", href: "/image-compressor", label: "Image compressor" },
  { mode: "upscale", href: "/image-upscaler", label: "Image upscaler" },
] as const;

const descriptions = {
  resize: {
    title: "Free Image Resizer",
    intro: "Resize a JPG, PNG or WebP to the pixel dimensions you need. Keep the original proportions or enter an exact width and height.",
  },
  compress: {
    title: "Free Image Compressor",
    intro: "Make a photo small enough for a form, website or email. Set a maximum file size and download a JPG or WebP that fits.",
  },
  upscale: {
    title: "Free AI Image Upscaler",
    intro: "Enlarge a small or blurry JPG, PNG or WebP by 2× or 4× with Real-ESRGAN. Compare the AI result with the original before downloading.",
  },
};

export default function ImageToolPage({ mode }: { mode: ImageToolMode }) {
  const { title, intro } = descriptions[mode];

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12">
      <nav aria-label="Free image tools" className="mb-6 flex flex-wrap gap-2 text-sm font-semibold">
        {routes.map(({ mode: tool, href, label }) => (
          <Link key={href} href={href} aria-current={tool === mode ? "page" : undefined}
            className={`rounded-full px-4 py-2 ${tool === mode ? "bg-blue-100 text-blue-900" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}>
            {label}
          </Link>
        ))}
      </nav>

      <header>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">
          {intro}
        </p>
        <p className="mt-2 text-sm font-medium text-blue-800">{mode === "upscale" ? "No account required. Basic mode processes images on your device." : "Your image stays on your device. No account or credits required."}</p>
      </header>

      <ImageTool key={mode} mode={mode} />

      <section className="mt-10 max-w-3xl space-y-6 border-t border-slate-200 pt-7 text-sm leading-6 text-slate-700 sm:text-base">
        {mode === "resize" && (
          <>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">How to resize an image without stretching it</h2>
              <p className="mt-2">Select “Keep original proportions”. If your photo is 2400 × 1600 pixels and you set the width to 1200, the height becomes 800. Choose PNG or WebP if you need to keep transparent areas.</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">How to make a photo square without cropping</h2>
              <p className="mt-2">Choose “Fit to square without cropping” and enter the side length your shop needs. A 1536 × 1024 photo fits inside a 900 × 900 square as a 900 × 600 image with 150 pixels above and below. Choose JPG for white space or PNG or WebP for transparent padding. Select “Resize image” and check the preview before downloading.</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Need a smaller file for an upload?</h2>
              <p className="mt-2">Pixel dimensions describe the image’s width and height. If an upload form specifies a limit in KB or MB, use the <Link href="/image-compressor" className="font-medium text-blue-700 underline">image compressor</Link> to set that limit directly.</p>
            </div>
          </>
        )}
        {mode === "compress" && (
          <>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">How to compress an image to 100 KB</h2>
              <p className="mt-2">Choose an image, select 100 KB and click “Compress image.” Check the result preview and file size before downloading. If your photo can’t fit at its current dimensions, enable “Allow smaller dimensions if needed” or choose a higher limit.</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Which format should I choose?</h2>
              <p className="mt-2">Use JPG for a photo going into a form or email. Choose WebP when the destination accepts it and you need to keep transparency. If you need an exact width and height, set them with the <Link href="/image-resizer" className="font-medium text-blue-700 underline">image resizer</Link>.</p>
            </div>
          </>
        )}
        {mode === "upscale" && (
          <>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">How much larger will the image be?</h2>
              <p className="mt-2">The multiplier applies to both dimensions. A 300 × 200 pixel image becomes 600 × 400 at 2× or 1200 × 800 at 4×. For an exact width and height, use the <Link href="/image-resizer" className="font-medium text-blue-700 underline">image resizer</Link>.</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Can sharpening fix a blurry photo?</h2>
              <p className="mt-2">AI Enhance can improve edge clarity and texture in soft, low-resolution photos. It estimates detail and may alter fine text, faces or patterns. For a product label or document, compare the result carefully or choose Basic to stay closer to the source.</p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
