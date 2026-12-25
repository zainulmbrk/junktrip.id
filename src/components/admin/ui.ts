// Kelas Tailwind yang dipakai bersama di seluruh dashboard (mengikuti token brand di globals.css)

export const inputCls =
  "w-full px-4 py-3 bg-background rounded-xl text-sm border border-muted focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition text-primary placeholder:text-muted-foreground disabled:opacity-60";

export const labelCls =
  "block text-xs font-bold text-primary mb-1.5 uppercase tracking-wider";

export const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.98]";

export const btnPrimary = `${btnBase} px-5 py-3 bg-primary hover:bg-primary/90 text-white`;
export const btnAccent = `${btnBase} px-5 py-3 bg-accent hover:bg-accent-hover text-primary`;
export const btnGhost = `${btnBase} px-4 py-2.5 border border-muted bg-background hover:bg-muted/40 text-primary`;
export const btnDanger = `${btnBase} px-4 py-2.5 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700`;
export const btnSmall = `${btnBase} px-3 py-1.5 text-xs border border-muted bg-background hover:bg-muted/40 text-primary`;

export const cardCls = "bg-background border border-muted rounded-3xl shadow-sm ";
