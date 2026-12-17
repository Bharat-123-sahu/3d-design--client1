// Content and tuning shared by the companion and the feedback page.
export const characterConfig = {
  arrivalFade: 0.8,
  travel: {
    min: 1.1,
    max: 2.8,
    turn: 0.3,
    settle: 0.35,
    walkSpeed: 2.2,
    runSpeed: 3.6,
    runDistance: 5.8,
    runThreshold: 2.1,
    turnResponse: 12,
  },
  visualScale: {
    desktop: 0.7,
    tablet: 0.76,
    mobile: 0.72,
    tabletMax: 1024,
    mobileMax: 600,
  },
  // The whole map at once, seen from slightly above.
  waiting: {
    position: [0, -1.6, 0.9],
    camera: [0, 2.9, 9.4],
    lookAt: [0, -0.75, -0.9],
    rotation: 0,
  },
  poseBlend: 9,
  navDuration: 0.24,
  studio: { seatHeight: 0.36, deskHeight: 0.68 },
  view: { desktop: 168, mobile: 112, breakpoint: 600, dpr: 1.5 },
};

export const feedbackContent = {
  title: "How was your experience?",
  description: "Two taps is enough. Every answer gets read, and the honest ones are the most useful.",
  options: [
    {
      value: "loved",
      label: "Loved it",
      symbol: "♡",
      reaction: "celebrate",
      reply: "That made our day.",
    },
    {
      value: "good",
      label: "Good",
      symbol: "↗",
      reaction: "wave",
      reply: "A little wave of appreciation.",
    },
    {
      value: "okay",
      label: "Okay",
      symbol: "○",
      reaction: "thinking",
      reply: "Room to grow. What would make it better?",
    },
    {
      value: "improve",
      label: "Needs improvement",
      symbol: "✳",
      reaction: "curious",
      reply: "All ears. What could feel better?",
    },
  ],
};
