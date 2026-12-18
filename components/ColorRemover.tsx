"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics/react";

export default function ColorRemover() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [original, setOriginal] = useState<ImageData>();
  const [color, setColor] = useState([255, 255, 255]);
  const [tolerance, setTolerance] = useState(24);
  const [dark, setDark] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load(file?: File) {
    setBusy(true);
    setError("");
    setOriginal(undefined);
    const url = file ? URL.createObjectURL(file) : "/examples/crustpunks-wordmark-original.jpg";
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      if (width * height > 12000000 || Math.max(width, height) > 8192) {
        setError("Resize your image to 12 megapixels or less and at most 8192 pixels per side.");
        return;
      }
      const target = canvas.current!;
      target.width = width;
      target.height = height;
      const context = target.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, width, height);
      const corner = Array.from(pixels.data.slice(0, 3));
      setColor(corner);
      setDark(corner[0] + corner[1] + corner[2] < 380);
      setTolerance(24);
      setOriginal(pixels);
      track("color_image_loaded", { sample: !file });
    } catch {
      setError("Could not read this image. Try a smaller JPG, PNG or WebP.");
    } finally {
      if (file) URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!original) return;
    const frame = requestAnimationFrame(() => {
      const pixels = new ImageData(original.data.slice(), original.width, original.height);
      const data = pixels.data;
      for (let i = 0; i < data.length; i += 4) {
        const distance = Math.max(
          Math.abs(data[i] - color[0]),
          Math.abs(data[i + 1] - color[1]),
          Math.abs(data[i + 2] - color[2]),
        );
        if (distance <= tolerance) data[i + 3] = 0;
      }
      canvas.current?.getContext("2d")?.putImageData(pixels, 0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [original, tolerance, color]);

  function download() {
    canvas.current?.toBlob(blob => {
      if (!blob) {
        setError("Export failed. Try a smaller image.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "transparent.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      track("image_download_started", { type: "free_color" });
    }, "image/png");
  }

  return (
    <section className="rounded-2xl border bg-white p-5 text-slate-900">
      <div className="flex flex-wrap items-center gap-4">
        <input aria-label="Choose logo or graphic" className="max-w-full" type="file" disabled={busy}
          accept="image/jpeg,image/png,image/webp" onChange={event => {
            const file = event.target.files?.[0];
            if (file) void load(file);
            event.target.value = "";
          }} />
        <button className="text-blue-700 underline" disabled={busy} onClick={() => load()}>Try a sample logo</button>
      </div>
      {busy && <p role="status">Opening image…</p>}
      {error && <p role="alert">{error}</p>}
      <div hidden={!original}>
        <p className="my-4">We picked the top-left pixel. Tap the image to pick another color or use the color box. Matching parts of the subject disappear too.</p>
        <canvas ref={canvas} aria-label="Transparent PNG preview"
          className="mx-auto h-auto max-h-[50vh] max-w-full cursor-crosshair"
          style={{ backgroundColor: dark ? "#253044" : "#f1f5f9" }}
          onClick={event => {
            if (!original) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const x = Math.min(original.width - 1, Math.floor((event.clientX - rect.left) * original.width / rect.width));
            const y = Math.min(original.height - 1, Math.floor((event.clientY - rect.top) * original.height / rect.height));
            const index = (y * original.width + x) * 4;
            setColor(Array.from(original.data.slice(index, index + 3)));
          }} />
        <div className="my-5 flex flex-wrap items-center gap-5">
          <label>Remove <input type="color" value={"#" + color.map(v => v.toString(16).padStart(2, "0")).join("")}
            onChange={event => setColor([1, 3, 5].map(i => parseInt(event.target.value.slice(i, i + 2), 16)))} /></label>
          <label>Tolerance {tolerance} <input type="range" min="0" max="255" value={tolerance}
            onChange={event => setTolerance(Number(event.target.value))} /></label>
          <button className="underline" onClick={() => setDark(!dark)}>Preview on {dark ? "light" : "dark"}</button>
        </div>
        <button className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white" onClick={download}>Download free transparent PNG</button>
      </div>
    </section>
  );
}
