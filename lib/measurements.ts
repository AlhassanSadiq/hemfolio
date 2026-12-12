export const groups = [
  {
    name: "Upper body",
    fields: [
      "Chest",
      "Waist",
      "Shoulders",
      "Neck",
      "Sleeve length",
      "Bicep",
      "Wrist",
      "Back length",
    ],
  },
  {
    name: "Lower body",
    fields: ["Hips", "Thigh", "Inseam", "Trouser length", "Knee", "Ankle"],
  },
];
export const keyFor = (name: string) => name.toLowerCase().replaceAll(" ", "_");
