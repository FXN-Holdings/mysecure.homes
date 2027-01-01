// The home page's pictures, by day and after dark, and which one fits a category or topic.
// The files are ready-made sizes in public/scenes (from src/assets/home): most pages are built on
// request, and the image endpoint only serves article covers.
const pictures = {
  entry: ["entry-day", "entry-night"],
  room: ["room-day", "room-night"],
  yard: ["house-day", "yard-night"],
  house: ["house-day", "house-night"],
};

const pick = (name: string): keyof typeof pictures => {
  if (/outdoor|yard|garden|solar|flood/i.test(name)) return "yard";
  if (/door|lock|entry|sensor|keypad|garage/i.test(name)) return "entry";
  if (/camera|alarm|security/i.test(name) && !/indoor/i.test(name)) return "house";
  return "room";
};

/** The day and night picture for a picture's own name, or for the name of a category or topic. */
export const scenePair = (scene: string) =>
  pictures[scene in pictures ? (scene as keyof typeof pictures) : pick(scene)];
