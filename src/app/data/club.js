export const programs = [
  {
    name: "Strength", photo: "strength", duration: 50,
    intensity: [2,3,3,4,5,6,4,4,7,8,4,4,8,9,5,4,8,9,4,3,6,6,5,4,3],
    description: "Learn the main barbell lifts in a small group. Your coach helps you set up each lift and choose a starting weight.",
    blocks: ["10 min · Movement prep", "25 min · Main lifts", "15 min · Accessory work"],
  },
  {
    name: "Conditioning", photo: "conditioning", duration: 40,
    intensity: [2,3,4,4,5,6,9,4,3,7,9,4,3,8,10,4,3,8,10,4,3,8,6,4,2],
    description: "Rotate through short intervals on the turf. Each station has a lower-impact option, so you can set your own pace.",
    blocks: ["10 min · Warm-up", "25 min · Timed circuits", "5 min · Cooldown"],
  },
  {
    name: "Personal training", photo: "personal-training", duration: 60,
    intensity: [1,2,2,3,4,4,4,5,6,4,4,6,7,5,5,6,7,7,6,5,4,2,2,1,1],
    description: "Work one-on-one with a coach. Start with a movement assessment and leave with a plan for your next week on the floor.",
    blocks: ["10 min · Goals and movement", "40 min · Coached practice", "10 min · Plan review"],
  },
];

const orientation = {
  name: "Open gym orientation", duration: 30,
  blocks: ["5 min · Check-in", "10 min · Equipment walkthrough", "15 min · Independent training"],
};

export const trials = {
  "Open Gym": [orientation],
  "All Access": [programs[0], programs[1], orientation],
  "Elite Coaching": [programs[2]],
};

export const spaces = [
  { photo: "strength-floor", name: "The strength floor", detail: "Squat racks, lifting platforms and space to move between sets." },
  { photo: "free-weights", name: "Free weights", detail: "A full run of dumbbells with adjustable benches for solo sessions." },
  { photo: "functional-training", name: "Functional training", detail: "Open lanes for circuits, group sessions and conditioning work." },
];

export const journal = [
  {
    name: "Your first day on the floor", photo: "first-day",
    paragraphs: [
      "Bring a water bottle, a towel and shoes you can move in. Arrive a few minutes early so you can find a locker and meet your coach.",
      "Tell your coach what you want to learn. A concrete goal, like setting up a squat rack independently, gives you both something to work toward.",
      "Before you leave, write down the equipment settings you used. It’s one less thing to figure out on your next visit.",
    ],
  },
  {
    name: "What to log after a lift", photo: "lift-log",
    paragraphs: [
      "Begin with the movement, the weight, and how many sets and reps you completed. Then add one sentence about how the final set felt.",
      "If a coach gave you a cue that made the movement click, record it in your own words. That line can be the most useful part of the entry when you return to the bar.",
    ],
  },
  {
    name: "Find a training partner", photo: "training-partner",
    paragraphs: [
      "The easiest place to meet someone who trains on your schedule is the class you already attend. Ask your coach to introduce you to a regular.",
      "Pick one session to repeat together each week. You can share a warm-up or take turns at a station even when you’re following different programs.",
    ],
  },
];
