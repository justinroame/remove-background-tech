export const backgroundTopics = {
  "remove-background": {
    title: "Remove Background Online",
    description: "Upload a photo, remove its background, and see the result in your browser. Try a free watermarked PNG preview without signing up.",
    upload: "Upload a Photo",
    sections: [
      { heading: "Remove a photo background in three steps", steps: [
        "Choose a photo with one clear subject. Keep the original file so you can try a different crop if needed.",
        "Upload it above. The editor opens with a transparent background selected. Use white or black to check the edges.",
        "Save the free watermarked PNG preview. If you need the image without a watermark, select Download Without Watermark to use one credit.",
      ] },
      { heading: "Choose the background for where the image will go", paragraphs: [
        "Use transparency for a banner, slide, or design where the layer underneath should show through. Choose white for a clean catalog image. Black can work for light objects and also makes leftover pale pixels easier to see.",
        "For a mixed group photo or a picture with overlapping objects, crop closer to the person or item you want to keep. Leave a margin so hair, handles, and other parts of the subject stay inside the frame.",
      ] },
    ],
    related: ["/remove-background-from-image", "/transparent-background-remover", "/blog/how-to-remove-background-from-image"],
  },
  "remove-background-from-image": {
    title: "Remove Background from an Image",
    description: "Remove the background from an image online. Upload a JPG, PNG, or WebP and check the cutout before saving a PNG.",
    upload: "Upload an Image",
    sections: [
      { heading: "Start with the best version of your image", paragraphs: [
        "Use your original JPG, PNG, or WebP when you have it. Resaving a small screenshot at a larger size will not bring back details around the subject. If the file is dark, start with a brighter version or use a photo with clearer edges.",
        "Upload the entire subject. If your image contains several objects, crop around the one you want first. Leave room around the whole outline, including handles, straps, and shadows you intend to keep.",
      ] },
      { heading: "Check the result before you export", steps: [
        "Inspect the outline of the subject and gaps between its parts, such as between an arm and the body or inside a handle.",
        "Switch between white and black in the editor. A pale outline is easier to catch against black and dark remnants are easier to see against white.",
        "Choose the final backdrop and save the PNG. A watermarked preview is free, and a clean PNG uses one credit.",
      ] },
      { heading: "What happens to the output format?", paragraphs: [
        "This tool exports PNG even if you upload a JPG or WebP. PNG can preserve transparency. If you choose white or black in the editor, that color becomes part of the downloaded file.",
      ] },
    ],
    related: ["/background-remover-png", "/blog/transparent-png-maker", "/blog/how-to-remove-background-from-image"],
  },
  "ai-background-remover": {
    title: "AI Background Remover",
    description: "Use AI to separate a photo subject from its background. Preview the result and check fine edges before downloading a PNG.",
    upload: "Try AI on Your Photo",
    sections: [
      { heading: "What the AI keeps", paragraphs: [
        "The AI identifies the main subject and estimates which pixels belong to it. This lets it remove the area around a person or product while keeping colors inside the subject, even when some of those colors also appear in the background.",
        "The result depends on how clearly the subject stands out. A sharp photograph with a simple backdrop is usually easier to separate than a crowded scene or a subject with similar colors to its surroundings.",
      ] },
      { heading: "Where to inspect the result", steps: [
        "Check hair, fur, lace, cables, and other thin details where the edges can blend with the backdrop.",
        "Try the cutout on both black and white. Look through handles and between strands for pixels the tool may have missed.",
        "If the tool cut into the subject, retry with a clearer original or a crop that emphasizes the intended subject. Keep the original photo.",
      ] },
      { heading: "When a manual edit makes sense", paragraphs: [
        "A transparent object, a reflection, or a group with overlapping people may need a manual mask when every edge matters. Start with the free watermarked preview to see whether the automatic result is good enough for your use.",
      ] },
    ],
    related: ["/remove-background-from-image", "/transparent-background-remover", "/blog/remove-background-from-portrait-headshot"],
  },
  "background-remover-png": {
    title: "Background Remover for PNG Images",
    description: "Upload an existing PNG and remove its solid background. Save a new PNG with transparency after checking the edges.",
    upload: "Upload a PNG",
    sections: [
      { heading: "Check whether your PNG already has transparency", paragraphs: [
        "A file can be a PNG and still have a solid backdrop. Place your original over a colored layer in an editor. If a rectangle follows the image onto every color, the background is still part of the pixels.",
        "If the original already has clean transparency, use that original. Reprocessing it can change fine shapes or create a new cutout where you already have one.",
      ] },
      { heading: "Remove a background that is baked into a PNG", steps: [
        "Upload the sharpest copy of the PNG. An original source file usually works better than a screenshot of it.",
        "Keep transparency selected in the editor. Check corners, fine strokes, and gaps in letters over a dark and a light background.",
        "Download the free watermarked preview or use one credit for the clean PNG. Reopen the result over a colored layer to confirm the background was removed.",
      ] },
    ],
    related: ["/remove-background-png", "/blog/remove-background-from-logo", "/blog/transparent-png-maker"],
  },
  "remove-background-png": {
    title: "Remove Background and Save as PNG",
    description: "Turn a photo into a transparent PNG cutout. See how to save the file and preserve transparency when using it elsewhere.",
    upload: "Make a PNG Cutout",
    sections: [
      { heading: "Make a transparent PNG from a photo", steps: [
        "Upload the original photo, even if it is a JPG. The input file does not need to be a PNG.",
        "Choose Transparent background. White and black are useful for checking edges, then switch back before downloading.",
        "Save the watermarked PNG preview for free, or use one credit to save the PNG without a watermark.",
      ] },
      { heading: "Keep the background transparent after download", paragraphs: [
        "Import the downloaded PNG file straight into your project. Taking a screenshot of the preview may capture the checkerboard or page color. Converting the PNG to JPG also flattens the transparent pixels.",
        "If the image looks white in a preview app, test it in a design or document with a bright fill behind it. Some apps display transparency over white even though the file is still transparent.",
      ] },
      { heading: "Choose the file for the next step", paragraphs: [
        "Keep the transparent master for reuse in different designs. If a store asks for a white backdrop, make a separate white version so you still have the original cutout.",
      ] },
    ],
    related: ["/background-remover-png", "/blog/transparent-png-maker", "/blog/white-background-product-photos"],
  },
  "transparent-background-remover": {
    title: "Transparent Background Remover",
    description: "Isolate your subject and check the alpha edges over different colors. Export the result as a transparent PNG.",
    upload: "Make Background Transparent",
    sections: [
      { heading: "Use transparency to place a cutout anywhere", paragraphs: [
        "A transparent image lets the layout underneath show through around the subject. That makes it possible to use the same product or portrait on a light page, a dark storefront banner, or a colored slide.",
        "An image can also have partly transparent pixels along the edges. These smooth transitions make a cutout look less jagged. They can carry color from the old backdrop, which is why it helps to check the result over two different colors.",
      ] },
      { heading: "Check for edge halos", steps: [
        "Upload your photo and try a white background. Look for dark fringes or stray patches around the subject.",
        "Try black and check again. Fine hair, clear objects, and pale edges may look different.",
        "Switch back to transparency before downloading. Use your original or try a clearer photo if either check reveals missing details.",
      ] },
      { heading: "Confirm the final image in your project", paragraphs: [
        "Open the saved PNG over the actual background where it will appear. That last check is especially helpful for logos and small product thumbnails.",
      ] },
    ],
    related: ["/blog/transparent-png-maker", "/remove-background-png", "/ai-background-remover"],
  },
  "white-background-remover": {
    title: "White Background Remover",
    description: "Remove a white backdrop from a photo or logo and export the remaining subject as a transparent PNG.",
    upload: "Remove a White Backdrop",
    sections: [
      { heading: "Remove the backdrop while keeping white parts of the subject", paragraphs: [
        "A white wall, sheet, or studio backdrop may look even, but shadows and lighting often make different parts of it different shades. Upload the whole image so the tool can look for the subject boundary rather than treating every light pixel as background.",
        "If your subject is also white, inspect its edges carefully. A white shoe, lettering, or label can blend into the backdrop, particularly in a low-resolution screenshot. A sharper original with a clear outline is a better starting point.",
      ] },
      { heading: "Verify the white is gone", steps: [
        "Start with the original image and upload it above.",
        "Check the result with Black background selected. A white halo or a leftover patch will stand out.",
        "Switch back to Transparent background and save a PNG. Use the free watermarked preview to check the result before spending a credit.",
      ] },
      { heading: "Need to add a white background instead?", paragraphs: [
        "To replace a distracting background with pure white, use the white product photo page linked below. That workflow opens the editor with white selected.",
      ] },
    ],
    related: ["/blog/white-background-product-photos", "/blog/remove-background-from-logo", "/transparent-background-remover"],
  },
} as const;

export type BackgroundTopicSlug = keyof typeof backgroundTopics;

export const backgroundTopicSlugs = Object.keys(backgroundTopics) as BackgroundTopicSlug[];

export const backgroundPageNames: Record<string, string> = {
  "/blog/how-to-remove-background-from-image": "How to remove a background from an image",
  "/blog/transparent-png-maker": "Transparent PNG maker",
  "/blog/white-background-product-photos": "Make a product photo background white",
  "/blog/remove-background-from-logo": "Remove a logo background",
  "/blog/remove-background-from-portrait-headshot": "Remove a portrait background",
};
