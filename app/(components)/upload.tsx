import { Camera } from "lucide-react";
import { shrink } from "../(lib)/data";
export default function Upload({
  wait,
  warn,
  onPhoto,
}: {
  wait: (b: boolean) => void;
  warn: (s: string) => void;
  onPhoto: (src: string) => void;
}) {
  return (
    <label className="upload">
      <Camera size={17} /> Upload photo
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          wait(true);
          warn("");
          try {
            const photo = await shrink(file);
            onPhoto(photo);
          } catch {
            warn("Choose a JPG, PNG or WebP under 8 MB.");
          } finally {
            wait(false);
          }
        }}
      />
    </label>
  );
}
