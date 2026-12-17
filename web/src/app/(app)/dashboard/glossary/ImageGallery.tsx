import { useRef, useState } from "react";
import type { TermImage } from "@/lib/dashboard/types";
import Icon from "../ui/Icon";

type Props = {
  images: TermImage[];
  dragOver: boolean;
  dropHandlers: React.HTMLAttributes<HTMLDivElement>;
  onRemove: (id: string) => void;
  onResize: (id: string, width: number) => void;
};

export default function ImageGallery({ images, dragOver, dropHandlers, onRemove, onResize }: Props) {
  const gallery = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, width: 0 });
  const [resizing, setResizing] = useState<string | null>(null);

  return (
    <div ref={gallery} className={`img-gallery${images.length ? " has-items" : ""}${dragOver ? " drag-over" : ""}`} {...dropHandlers}>
      {images.length === 0 && (
        <span className="img-gallery-placeholder">
          Тут з&apos;являться додані фото — перетягни файл, встав з буфера (Ctrl+V) або натисни «Зображення»
        </span>
      )}
      {images.map((image) => (
        <div key={image.id} className={`img-wrap${resizing === image.id ? " resizing" : ""}`} style={{ width: image.width }}>
          <img src={image.src} alt="зображення" />
          <span className="img-size-tag">{resizing === image.id ? `${image.width} px` : ""}</span>
          <button type="button" className="img-remove-btn" title="Видалити зображення" onClick={() => onRemove(image.id)}>
            <Icon name="close" size={13} />
          </button>
          <span
            className="img-resize-handle"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, width: e.currentTarget.parentElement!.getBoundingClientRect().width };
              setResizing(image.id);
            }}
            onPointerMove={(e) => {
              if (resizing !== image.id) return;
              const max = gallery.current?.clientWidth || 600;
              const width = Math.round(drag.current.width + e.clientX - drag.current.x);
              onResize(image.id, Math.max(90, Math.min(max, width)));
            }}
            onPointerUp={() => setResizing(null)}
          />
        </div>
      ))}
    </div>
  );
}
