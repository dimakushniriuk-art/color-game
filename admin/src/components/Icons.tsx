// Line icons drawn like the Figma ones (1.5px stroke, round caps).
import type { ReactNode, SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const make = (body: ReactNode, fill = false) => ({ size = 20, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'}
    strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{body}</svg>
);

export const IconPencil = make(<><path d="M16.9 3.6a2.1 2.1 0 0 1 3 3L8 18.5 3.5 19.8 4.8 15.3z" /><path d="m14.8 5.7 3 3" /></>);
export const IconTrash = make(<><path d="M4 6.5h16" /><path d="M9.5 6.5V4.8c0-.7.5-1.3 1.2-1.3h2.6c.7 0 1.2.6 1.2 1.3v1.7" /><path d="M6 6.5l.9 12.6c.1 1 .9 1.9 2 1.9h6.2c1 0 1.9-.8 2-1.9L18 6.5" /><path d="M10 10.5v6.5M14 10.5v6.5" /></>);
export const IconSend = make(<><path d="M21 3 3 10.4l7.3 3.3L13.6 21z" /><path d="m21 3-10.7 10.7" /></>);
export const IconX = make(<path d="M6 6l12 12M18 6 6 18" />);
export const IconArrowLeft = make(<path d="M20 12H4m6-6-6 6 6 6" />);
export const IconArrowRight = make(<path d="M4 12h16m-6-6 6 6-6 6" />);
export const IconSearch = make(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4" /></>);
export const IconChevronDown = make(<path d="m6 9 6 6 6-6" />);
export const IconChevronUp = make(<path d="m6 15 6-6 6 6" />);
export const IconDetails = make(<><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><circle cx="9" cy="9" r="1.8" /><path d="m20.5 15-4.5-4.5-9.5 10" /></>);
export const IconPlusCircle = make(<><circle cx="12" cy="12" r="8.5" /><path d="M12 8.5v7M8.5 12h7" /></>);
export const IconUpload = make(<><path d="M9.5 5 4 10.5 9.5 16" /><path d="M4 10.5h9.5a6.5 6.5 0 0 1 6.5 6.5v2" /></>);
export const IconEye = make(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>);
export const IconEyeOff = make(<><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-2.6 3.4M6.2 6.7C3.9 8.3 2.5 12 2.5 12S6 18.5 12 18.5a9.3 9.3 0 0 0 5-1.4" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /><path d="m3 3 18 18" /></>);
export const IconCalendar = make(<><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01" strokeWidth={2} /></>);
export const IconClock = make(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>);
export const IconSparkle = make(<path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" />, true);
export const IconRotate = make(<><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" /><path d="M4 4v4.5h4.5" /></>);
export const IconDownload = make(<><path d="M12 4v11m-5-5 5 5 5-5" /><path d="M4 19.5h16" /></>);
export const IconCheck = make(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const IconBrowse = make(<><rect x="3.5" y="9" width="11.5" height="11.5" rx="1.5" /><path d="M9 3.5h1.5M13.5 3.5H15M18 3.5a2.5 2.5 0 0 1 2.5 2.5M20.5 9v1.5M20.5 13.5V15M9 6V3.5" /></>);

/** Filled circle with three dots (row actions). */
export function IconMore({ size = 20, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill={active ? '#DE412B' : '#2D2D2D'} />
      <circle cx="6" cy="10" r="1.1" fill="#fff" /><circle cx="10" cy="10" r="1.1" fill="#fff" /><circle cx="14" cy="10" r="1.1" fill="#fff" />
    </svg>
  );
}
