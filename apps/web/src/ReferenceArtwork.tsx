const drawings={
 home:<><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>,
 book:<><path d="M3 4h6c2 0 3 2 3 3 0-1 1-3 3-3h6v16h-6c-2 0-3 1-3 1s-1-1-3-1H3z"/><path d="M12 7v14"/></>,
 lab:<><path d="M9 3h6m-5 0v8L4 20h16l-6-9V3M7 16h10"/></>,
 chart:<><path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
 file:<><path d="M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8"/></>,
 users:<><circle cx="10" cy="7" r="3"/><path d="M3 20v-3c0-5 14-5 14 0v3M17 5c5 1 5 7 0 8m2 2 2 2v3"/></>,
 settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/></>,
 math:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2"/></>,
 globe:<><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
 code:<><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></>,
 money:<><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6m12-6v6"/></>,
 chat:<><path d="M3 4h18v13H9l-6 4z"/><path d="M7 8h10m-10 5h6"/></>,
 screen:<><rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/></>,
 check:<><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>
};
export type ReferenceIconName=keyof typeof drawings;

export function ReferenceIcon({name}:{name:ReferenceIconName}){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{drawings[name]}</svg>;
}

export function ReferenceIllustration(){
 return <svg className="ref-hero-art" aria-hidden="true" focusable="false" viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><circle cx="130" cy="90" r="77" fill="#377cb5" opacity=".24"/><circle cx="130" cy="90" r="62" fill="none" stroke="#8ac5ff" opacity=".35" strokeDasharray="5 6"/><g transform="translate(65 48) rotate(-9 60 45)"><rect x="0" y="6" width="119" height="83" rx="10" fill="#0b2138" opacity=".4" transform="translate(5 6)"/><rect width="119" height="83" rx="10" fill="#e5efff"/><rect x="8" y="8" width="103" height="59" rx="4" fill="#afcffa"/><path d="M20 55 41 35 56 46 79 20 98 40" stroke="#2563eb" strokeWidth="4" fill="none"/><circle cx="79" cy="20" r="4" fill="#f4b740"/><path d="M44 83v10H27v5h65v-5H75V83" fill="#b2d0ff"/></g><g transform="translate(25 29) rotate(10)"><rect width="42" height="38" rx="8" fill="#10b981"/><path d="M12 19h18M21 10v18" stroke="white" strokeWidth="3"/></g><g transform="translate(171 111) rotate(10)"><rect width="40" height="37" rx="8" fill="#f4b740"/><path d="m9 18 7 7 15-15" stroke="#78521a" strokeWidth="3" fill="none"/></g><path d="M175 25v14m-7-7h14M42 136v12m-6-6h12" stroke="#c0ddff" strokeWidth="2" strokeLinecap="round"/></svg>;
}

