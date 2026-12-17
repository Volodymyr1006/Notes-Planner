import { useApp } from "../context";

export default function Avatar({ className }: { className: string }) {
  const { profile } = useApp().state;
  return (
    <div className={`avatar ${className}`}>
      {profile.photo ? <img src={profile.photo} alt="" /> : profile.name.trim().charAt(0).toUpperCase() || "К"}
    </div>
  );
}
