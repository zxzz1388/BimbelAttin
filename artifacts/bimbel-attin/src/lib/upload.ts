export type UploadResult = { objectPath: string; url: string };

export async function uploadFile(file: File): Promise<UploadResult> {
  const r = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: file.name,
      size: file.size,
      contentType: file.type || "application/octet-stream",
    }),
  });
  if (!r.ok) throw new Error("Gagal meminta URL upload");
  const { uploadURL, objectPath } = (await r.json()) as { uploadURL: string; objectPath: string };

  const put = await fetch(uploadURL, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!put.ok) throw new Error("Gagal mengunggah file");

  return { objectPath, url: `/api/storage${objectPath}` };
}
