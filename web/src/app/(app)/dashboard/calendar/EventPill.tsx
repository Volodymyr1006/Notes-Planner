import type { CalEvent } from "@/lib/dashboard/types";
import { colorFor, mutedColor } from "@/lib/dashboard/utils";
import { useApp } from "../context";
import Icon from "../ui/Icon";

export function usePillStyle() {
  const { state } = useApp();
  return (event: CalEvent) =>
    ({ "--pill-line": mutedColor(colorFor(event.type || "Інше", state.eventTypeColors)) }) as React.CSSProperties;
}

export function Location({ className, text }: { className: string; text: string }) {
  return (
    <div className={className}>
      <Icon name="pin" />
      {text}
    </div>
  );
}
