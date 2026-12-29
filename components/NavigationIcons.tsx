import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { active?: boolean };

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>;
}

export function HomeIcon({ active, ...props }: IconProps) {
  return <Icon {...props}><path d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2h-4.5v-5.5a1.5 1.5 0 0 0-1.5-1.5h-2a1.5 1.5 0 0 0-1.5 1.5V21H5a2 2 0 0 1-2-2v-8.5Z" fill={active ? "currentColor" : "none"} fillOpacity="0.22" /></Icon>;
}

export function CoursesIcon({ active, ...props }: IconProps) {
  return <Icon {...props}><path d="m2 9.5 10-5 10 5-10 5-10-5Z" fill={active ? "currentColor" : "none"} fillOpacity="0.25" /><path d="M6 11.5v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5M22 9.5v6" /></Icon>;
}

export function MomentsIcon({ active, ...props }: IconProps) {
  return <Icon {...props}><path d="M13 2.5 4.5 13.5h6.5L10 21.5l9.5-11.5H13V2.5Z" fill={active ? "currentColor" : "none"} fillOpacity="0.22" /></Icon>;
}

export function BookmarksIcon({ active, ...props }: IconProps) {
  return <Icon {...props}><path d="M5 5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v16l-7-4-7 4V5Z" fill={active ? "currentColor" : "none"} fillOpacity="0.28" /></Icon>;
}

export function ProfileIcon({ active, ...props }: IconProps) {
  return <Icon {...props}><circle cx="12" cy="8.5" r="3.5" fill={active ? "currentColor" : "none"} fillOpacity="0.28" /><path d="M5 19.5c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8" fill={active ? "currentColor" : "none"} fillOpacity="0.18" /></Icon>;
}
