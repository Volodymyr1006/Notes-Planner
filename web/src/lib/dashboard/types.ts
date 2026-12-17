export type Item = { id: number; text: string; done: boolean };
export type List = { id: number; name: string; items: Item[] };

export type CalEvent = {
  id: number;
  title: string;
  time: string;
  endTime?: string;
  type?: string;
  location?: string;
  note?: string;
  reminderAt?: string;
};

export type Priority = "low" | "medium" | "high";
export type TermImage = { id: string; src: string; width: number };

export type Term = {
  id: number;
  term: string;
  explanationHtml: string;
  category: string;
  priority: Priority;
  learned: boolean;
  images?: TermImage[];
};

export type Profile = { name: string; email: string; photo: string | null; joinDate: string };
export type Prefs = { notif: boolean; hints: boolean; compact: boolean; theme: boolean };

export type AppState = {
  lists: List[];
  listIdCounter: number;
  itemIdCounter: number;
  activeListId: number;
  events: Record<string, CalEvent[]>;
  eventIdCounter: number;
  profile: Profile;
  prefs: Prefs;
  glossary: Term[];
  glossaryIdCounter: number;
  categoryColors: Record<string, string>;
  eventTypeColors: Record<string, string>;
};

export type ViewName = "overview" | "notes" | "glossary" | "calendar" | "profile";
