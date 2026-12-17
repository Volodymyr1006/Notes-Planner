import { useApp } from "../context";

export function useDeleteEvent() {
  const { update, toast } = useApp();
  return (date: string, id: number) => {
    update((s) => ({ events: { ...s.events, [date]: (s.events[date] ?? []).filter((e) => e.id !== id) } }));
    toast("План видалено");
  };
}
