"use client";

import { track } from "@vercel/analytics/react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/useUser";
import { getEditorImage, type EditorImage } from "@/lib/editorTransfer";
import { processEditorImage } from "@/lib/clientImageUpload";


type BgStyle = "none" | "white" | "black";

export default function EditorContent() {
  const router = useRouter();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [image, setImage] = useState<EditorImage>();
  const [bgStyle, setBgStyle] = useState<BgStyle>("none");
  const [loading, setLoading] = useState(false);
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [showWelcomeLink, setShowWelcomeLink] = useState(false);
  const [download, setDownload] = useState<{ url: string; filename: string } | null>(null);

  useEffect(() => {
    void getEditorImage().then(setImage);
    if (new URLSearchParams(window.location.search).get("background") === "white") {
      setBgStyle("white");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (download) URL.revokeObjectURL(download.url);
    };
  }, [download]);

  async function preparePng(
    imageUrl: string,
    background: BgStyle
  ) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    await img.decode();

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;

    if (background === "white") ctx.fillStyle = "#fff";
    if (background === "black") ctx.fillStyle = "#000";
    if (background !== "none") ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Unable to prepare the download.");

    return blob;
  }

  function downloadPng(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.hidden = true;
    document.body.appendChild(a);
    setDownload({ url, filename });
    a.click();
    a.remove();
  }

  const handlePreviewDownload = async () => {
    if (!image || loading) return;

    setLoading(true);
    try {
      const png = await preparePng(image.preview, bgStyle);
      downloadPng(png, "background-removed-preview.png");
      track("image_download_started", { type: "preview" });
      if (image.ticket) {
        try {
          if (!sessionStorage.getItem("rb_first_preview")) {
            sessionStorage.setItem("rb_first_preview", "1");
            setShowWelcomeLink(true);
          }
        } catch {
          setShowWelcomeLink(true);
        }
      }
    } catch {
      setReplaceError("Unable to prepare the download. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCleanDownload = async () => {
    if (!image?.ticket || loading) return;
    if (!user) {
      router.push("/auth/signup?credits=5");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/image-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: image.ticket, background: bgStyle }),
      });

      if (res.status === 401) {
        router.push("/auth/login?credits=5");
        return;
      }

      if (res.status === 402) {
        router.push("/pricing");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setReplaceError(data?.error || "Unable to download the PNG.");
        return;
      }

      downloadPng(await res.blob(), "background-removed.png");
      track("image_download_started", { type: "clean" });
      window.dispatchEvent(new Event("credits-updated"));
      window.dispatchEvent(new Event("auth-changed"));
    } catch {
      setReplaceError("Unable to complete the download. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReplaceImage = async (file: File) => {
    if (loading) return;

    setReplaceError(null);
    setLoading(true);

    try {
      const nextImage = await processEditorImage(file);
      setImage(nextImage);
      setDownload(null);
    } catch (err: any) {
      setReplaceError(err?.message || "Background removal failed");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
      setLoading(false);
    }
  };

  const previewBgClass =
    bgStyle === "white" ? "bg-white" : bgStyle === "black" ? "bg-black" : "bg-transparent";

  return (
    <div className="min-h-screen bg-[#F4F5F6]">
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex flex-wrap justify-end gap-3">
        <Button onClick={handlePreviewDownload} disabled={loading || !image} variant="outline">
          <Download className="mr-2 size-4" />
          {loading ? "Processing…" : "Download Free Preview"}
        </Button>
        {image?.ticket && <Button onClick={handleCleanDownload} disabled={loading} className="bg-blue-600 text-white">
          <Download className="mr-2 size-4" />
          {loading ? "Processing…" : "Download Without Watermark"}
        </Button>}
      </div>

      {download && (
        <p role="status" className="pt-4 text-center text-sm">
          If your download didn’t start,{" "}
          <a className="font-medium text-blue-700 underline" href={download.url} download={download.filename}>
            save the PNG
          </a>.
        </p>
      )}

      {showWelcomeLink && (
        <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
          <p className="text-sm text-slate-800">Want a PNG without the watermark?</p>
          <Link href="/pricing" className="rounded-md bg-blue-700 px-3 py-2 text-sm font-semibold text-white">
            See first-purchase offer
          </Link>
        </div>
      )}
      <div className="flex justify-center px-6 py-8">
        <div className="flex gap-4 max-w-5xl w-full">
          <div>
            <div className={`rounded-xl shadow-lg p-4 border ${previewBgClass}`}>
              {image && <img src={image.preview} className="max-h-[65vh] object-contain" alt="Edited image" />}
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 h-16 w-16 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer bg-white"
            >
              <Plus />
              <input
                ref={fileInputRef}
                hidden
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleReplaceImage(file);
                }}
              />
            </div>
            {image && <p className="mt-2 text-sm text-gray-600">{image.ticket ? "Free previews have a watermark. A clean PNG uses one credit." : "Upload your own image to download it without a watermark."}</p>}
            {replaceError && <p role="alert" className="mt-3 text-sm text-red-600">{replaceError}</p>}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <button type="button" aria-label="Transparent background" aria-pressed={bgStyle === "none"} onClick={() => setBgStyle("none")} className="h-14 w-14 border bg-[url('/checkerboard.png')] bg-cover" />
            <button type="button" aria-label="White background" aria-pressed={bgStyle === "white"} onClick={() => setBgStyle("white")} className="h-14 w-14 bg-white border" />
            <button type="button" aria-label="Black background" aria-pressed={bgStyle === "black"} onClick={() => setBgStyle("black")} className="h-14 w-14 bg-black border" />
          </div>
        </div>
      </div>
    </div>
  );
}
