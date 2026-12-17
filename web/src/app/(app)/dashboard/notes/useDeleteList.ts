import { useApp } from "../context";

export function useDeleteList() {
  const { state, update, toast } = useApp();
  return (id: number) => {
    if (state.lists.length <= 1) return toast("Це єдиний список");
    update((s) => {
      const lists = s.lists.filter((l) => l.id !== id);
      return { lists, activeListId: s.activeListId === id ? lists[0].id : s.activeListId };
    });
    toast("Список видалено");
  };
}
