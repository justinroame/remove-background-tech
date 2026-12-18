"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/useUser";
import { incrementGuestUpload } from "@/lib/guestLimit";
import { processEditorImage } from "@/lib/clientImageUpload";
import { setEditorTransfer } from "@/lib/editorTransfer";

const samples = [
  { name: "Portrait", image: "woman-in-pink-dress" },
  { name: "Phone", image: "iphone-product" },
  { name: "Sports car", image: "silver-sports-car" },
  { name: "Watch", image: "watch-closeup" },
];

type UploaderProps = { embedded?: boolean; initialBackground?: "white"; uploadLabel?: string };

export default function HomeUploader({ embedded = false, initialBackground, uploadLabel = "Upload Image" }: UploaderProps) {
  const editorUrl = initialBackground === "white" ? "/editor?background=white" : "/editor";
  const fileInput = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useUser();

  async function handleFile(file: File) {
    if (loading) return;

    setError(null);
    setLoading(true);

    try {
      await processEditorImage(file);
      if (!user) incrementGuestUpload();
      router.push(editorUrl);
    } catch (err: any) {
      setError(err?.message || "Background removal failed");
    } finally {
      setLoading(false);
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (file) handleFile(file);
  }

  async function handleSampleClick(image: string) {
    if (loading) return;
    await setEditorTransfer({ preview: `/demos/${image}.webp` });
    router.push(editorUrl);
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  return (
    <div className={embedded ? "my-8 rounded-2xl border border-slate-200 bg-slate-50" : "min-h-screen bg-[#F4F5F6]"}>
      <div className={embedded ? "px-5 py-7" : "mx-auto max-w-4xl px-6 py-10 md:py-20"}>
        <div className="flex flex-col items-center text-center">
          {!embedded && <>
          <div className="mb-6 flex justify-end w-full">
            <Sparkles className="size-8 text-yellow-500" />
          </div>

          <h1 className="mb-6 text-3xl md:text-5xl font-bold text-gray-800">
            Background Remover
          </h1>

          <p className="text-gray-600 mb-6">Remove the background from a photo, product image, or logo. No account is needed for a free watermarked PNG. A PNG without the watermark uses one credit.</p>
          </>}

          <div className="mb-6 w-full max-w-lg" onDrop={onDrop} onDragOver={onDragOver}>
            <input ref={fileInput} type="file" accept="image/*" onChange={onFileChange} hidden />
            <Button
              type="button"
              className="h-auto w-full rounded-2xl border-2 border-dashed border-gray-300 bg-white p-8 shadow-none hover:border-blue-500 hover:bg-white focus-visible:ring-2 focus-visible:ring-blue-500"
              disabled={loading}
              onClick={() => fileInput.current?.click()}
            >
              <span className="inline-flex items-center rounded-full bg-blue-600 px-10 py-2.5 text-lg text-white">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing…
                  </>
                ) : (
                  uploadLabel
                )}
              </span>
            </Button>
          </div>

          {error && <p role="alert" className="text-red-600 mt-4">{error}</p>}

          {!embedded && <div className="mt-10">
            <p className="text-sm font-medium text-gray-700 mb-3">No image? Try one of these:</p>
            <div className="flex gap-3 justify-center">
              {samples.map(({ name, image }) => (
                <button key={image} type="button" disabled={loading}
                  aria-label={`Try the ${name.toLowerCase()} example`}
                  className="rounded-xl hover:ring-4 hover:ring-blue-300 focus-visible:ring-4 focus-visible:ring-blue-500"
                  onClick={() => handleSampleClick(image)}
                >
                  <img src={`/${image}.jpg`} alt="" className="size-16 rounded-xl object-cover" />
                </button>
              ))}
            </div>
          </div>}

          <div className={embedded ? "text-xs text-gray-600" : "mt-12 pt-8 border-t border-gray-200 text-xs text-gray-600"}>
            {!embedded && <nav aria-label="Background removal guides" className="mb-4 flex flex-wrap justify-center gap-4">
              <Link href="/blog" className="underline">Background Removal Library</Link>
              <Link href="/remove-color" className="underline">Remove a solid color free · No watermark</Link>
              <Link href="/blog/transparent-png-maker" className="underline">Transparent PNG maker</Link>
              <Link href="/blog/white-background-product-photos" className="underline">White backgrounds for product photos</Link>
              <Link href="/blog/remove-background-from-logo" className="underline">Transparent logos</Link>
            </nav>}
            <p>
              By uploading an image you agree to our{" "}
              <Link href="/legal" className="underline">
                Terms & Privacy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
