type BackgroundExampleProps = {
  image: string;
  label: string;
  before: string;
  after: string;
  note: string;
  white?: boolean;
  wide?: boolean;
};

export default function BackgroundExample({ image, label, before, after, note, white = false, wide = false }: BackgroundExampleProps) {
  const frame = wide ? "aspect-[3/1]" : "aspect-square";
  const backdrop = white ? "bg-white" : wide ? "bg-slate-900" : "bg-white bg-[url('/checkerboard.png')]";
  const size = wide ? { width: 335, height: 96 } : { width: 640, height: 640 };
  return (
    <figure aria-label={label}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <img src={`/examples/${image}-original.jpg`} alt={before} {...size} loading="lazy" decoding="async"
            className={`${frame} w-full rounded-xl border border-slate-200 bg-white object-contain`} />
          <p className="mt-2 text-sm font-medium">Original image</p>
        </div>
        <div>
          <img src={`/examples/${image}-cutout.webp`} alt={after} {...size} loading="lazy" decoding="async"
            className={`${frame} w-full rounded-xl border border-slate-200 object-contain ${backdrop}`} />
          <p className="mt-2 text-sm font-medium">Result from our editor</p>
        </div>
      </div>
      <figcaption className="mt-3 text-sm leading-6 text-slate-600">{note}</figcaption>
    </figure>
  );
}
