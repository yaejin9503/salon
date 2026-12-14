import { createClient } from "@/src/libs/supabase/client";

const BUCKET = "visit-photos";
const MAX_DIM = 1600;
const QUALITY = 0.85;

export async function uploadVisitPhoto(
  file: File,
  customerId: string
): Promise<string> {
  const blob = await resizeImage(file, MAX_DIM, QUALITY);
  const path = `${customerId}/${Date.now()}-${randomId()}.jpg`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteVisitPhoto(publicUrl: string): Promise<void> {
  const marker = `/object/public/${BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;
  const path = publicUrl.slice(idx + marker.length);

  const supabase = createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

async function resizeImage(
  file: File,
  maxDim: number,
  quality: number
): Promise<Blob> {
  const img = await fileToImage(file);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas context 생성 실패");
  ctx.drawImage(img, 0, 0, w, h);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("이미지 변환 실패"));
      },
      "image/jpeg",
      quality
    );
  });
}

function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
