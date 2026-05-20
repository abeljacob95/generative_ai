export async function downloadPosterImage(
  imagePath: string,
  filename: string,
  format: "png" | "jpeg" = "png"
): Promise<void> {
  const response = await fetch(imagePath);
  if (!response.ok) {
    throw new Error("Failed to fetch image for download");
  }

  const blob = await response.blob();

  if (format === "png") {
    triggerDownload(blob, filename.endsWith(".png") ? filename : `${filename}.png`);
    return;
  }

  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas context");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);

  const jpegBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("JPEG conversion failed"))),
      "image/jpeg",
      0.92
    );
  });

  triggerDownload(
    jpegBlob,
    filename.replace(/\.(png|jpg|jpeg)$/i, ".jpg")
  );
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
