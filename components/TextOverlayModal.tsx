"use client";

import { useState } from "react";
import { ColorPicker } from "@/components/ColorPicker";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { TextOverlayConfig } from "@/lib/poster-placeholder";

const FONT_OPTIONS = [
  { value: "Impact, sans-serif", label: "Impact" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "'Courier New', monospace", label: "Courier New" },
];

const POSITION_OPTIONS = [
  { value: "top", label: "Top" },
  { value: "center", label: "Center" },
  { value: "bottom", label: "Bottom" },
];

export interface TextOverlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  initial?: Partial<TextOverlayConfig>;
  onApply: (config: TextOverlayConfig) => void;
}

const defaultOverlay: TextOverlayConfig = {
  text: "",
  font: "Impact, sans-serif",
  fontSize: 48,
  color: "#ffffff",
  position: "center",
};

export function TextOverlayModal({
  isOpen,
  onClose,
  initial,
  onApply,
}: TextOverlayModalProps) {
  const [overlay, setOverlay] = useState<TextOverlayConfig>({
    ...defaultOverlay,
    ...initial,
  });

  const handleApply = () => {
    if (!overlay.text.trim()) return;
    onApply(overlay);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Text Overlay Editor">
      <div className="space-y-5">
        <Input
          label="Overlay text"
          value={overlay.text}
          onChange={(e) => setOverlay((o) => ({ ...o, text: e.target.value }))}
          placeholder="Enter text to display on poster"
          required
        />

        <Select
          label="Font"
          options={FONT_OPTIONS}
          value={overlay.font}
          onChange={(e) => setOverlay((o) => ({ ...o, font: e.target.value }))}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Font size: {overlay.fontSize}px
          </label>
          <input
            type="range"
            min={24}
            max={120}
            value={overlay.fontSize}
            onChange={(e) =>
              setOverlay((o) => ({
                ...o,
                fontSize: Number(e.target.value),
              }))
            }
            className="w-full accent-indigo-600"
          />
        </div>

        <ColorPicker
          label="Text color"
          value={overlay.color}
          onChange={(color) => setOverlay((o) => ({ ...o, color }))}
        />

        <Select
          label="Position"
          options={POSITION_OPTIONS}
          value={overlay.position}
          onChange={(e) =>
            setOverlay((o) => ({
              ...o,
              position: e.target.value as TextOverlayConfig["position"],
            }))
          }
        />

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleApply}
            disabled={!overlay.text.trim()}
            className="flex-1"
          >
            Apply
          </Button>
        </div>
      </div>
    </Modal>
  );
}
