// Fondo del escudo original y acento sobre superficies claras.
const clubs: Record<string, [string, string]> = {
  wolfpack: ["#26578f", "#26578f"],
  raptors: ["#050505", "#93213e"],
  tigers: ["#040404", "#d66b20"],
  hunters: ["#060806", "#889b20"],
  saints: ["#17141c", "#8a6834"],
  eagles: ["#050505", "#9d813a"],
  "aguilas-doradas": ["#17191c", "#b38a32"],
};
export const clubBase = (id: string) => clubs[id]?.[0] ?? "#102847";
export const clubAccent = (id?: string) => (id && clubs[id]?.[1]) || "#c8102e";
