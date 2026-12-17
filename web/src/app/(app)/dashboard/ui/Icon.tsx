const PATHS = {
  home: <path d="M4 11 12 4l8 7M6 10v9h5v-5h2v5h5v-9" />,
  note: <><path d="M6 3h9l5 5v13H6z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></>,
  book: <><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  user: <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  trash: <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" />,
  check: <path d="M20 6 9 17l-5-5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  repeat: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 3v6h6" /></>,
  pin: <><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.3" /></>,
  camera: <><path d="M4 7h3l1.5-2.5h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.5" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.4-.7-.4-1.1 0-1 .8-1.8 1.8-1.8h1.9C19.6 15.1 21 13.2 21 11c0-4.4-4-8-9-8Z" /><circle cx="7.3" cy="10.3" r=".9" /><circle cx="10" cy="6.8" r=".9" /><circle cx="14.7" cy="6.8" r=".9" /><circle cx="17.3" cy="10.3" r=".9" /></>,
  sparkle: <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />,
  image: <><rect x="3" y="4" width="18" height="15" rx="2.5" /><circle cx="9" cy="10.5" r="1.6" /><path d="m4 17 5-5 3.5 3.5L17 11l3.5 3.5" /></>,
  marker: <><path d="m9 11-6 6v4h4l6-6" /><path d="m14.5 6.5 3 3L21 6l-3-3-3.5 3.5Z" /></>,
  clear: <path d="M4 7V4h13M9 7l3 13M15 7l-1.5 6.5M6 20h6" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></>,
  info: <><path d="M12 8v5M12 16h.01" /><circle cx="12" cy="12" r="9" /></>,
};

type Props = { name: keyof typeof PATHS; size?: number };

export default function Icon({ name, size }: Props) {
  return (
    <svg className={name === "close" ? "icon icon-x" : "icon"} viewBox="0 0 24 24" style={size ? { width: size, height: size } : undefined}>
      {PATHS[name]}
    </svg>
  );
}
