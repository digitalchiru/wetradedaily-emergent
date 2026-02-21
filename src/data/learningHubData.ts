export interface LearningModule {
  id: number;
  title: string;
  duration: string;
  completed: boolean;
  lessons: number;
  progress?: number;
}

export const learningModules: LearningModule[] = [
  { id: 1, title: "Market Structure Foundations", duration: "24 min", completed: true, lessons: 5 },
  { id: 2, title: "Break of Structure & MSS", duration: "32 min", completed: true, lessons: 6 },
  { id: 3, title: "Liquidity Concepts", duration: "28 min", completed: false, lessons: 7, progress: 60 },
  { id: 4, title: "Order Blocks Explained", duration: "35 min", completed: false, lessons: 8, progress: 20 },
  { id: 5, title: "Fair Value Gaps", duration: "22 min", completed: false, lessons: 4, progress: 0 },
  { id: 6, title: "Premium & Discount Theory", duration: "18 min", completed: false, lessons: 3, progress: 0 },
  { id: 7, title: "Session Liquidity Mapping", duration: "40 min", completed: false, lessons: 9, progress: 0 },
  { id: 8, title: "Risk Management Framework", duration: "30 min", completed: false, lessons: 6, progress: 0 },
  { id: 9, title: "Execution Psychology", duration: "26 min", completed: false, lessons: 5, progress: 0 },
  { id: 10, title: "Advanced Trade Planning", duration: "38 min", completed: false, lessons: 7, progress: 0 },
];

export const modalContent: Record<string, { title: string; body: string[] }> = {
  Notes: {
    title: "Lesson Notes",
    body: [
      "Market structure is the backbone of SMC trading. Every move is either continuation or reversal.",
      "Identify swing highs and swing lows on the HTF before zooming into LTF entries.",
      "Always mark the most recent BOS level — it becomes the reference point for your bias.",
    ],
  },
  Takeaways: {
    title: "Key Takeaways",
    body: [
      "Market structure defines the overall trend direction through higher highs and higher lows (bullish) or lower highs and lower lows (bearish).",
      "A Break of Structure (BOS) occurs when price moves beyond the previous swing point, confirming continuation.",
      "Market Structure Shift (MSS) signals a potential reversal when internal structure breaks against the prevailing trend.",
    ],
  },
  Quiz: {
    title: "Knowledge Quiz",
    body: [
      "Q1: What does BOS stand for, and what does it confirm?",
      "Q2: In a bearish trend, what pattern of highs and lows do you look for?",
      "Q3: How does MSS differ from a regular BOS?",
    ],
  },
  "Apply on Chart": {
    title: "Apply on Chart",
    body: [
      "Switch to the Trade Room and select any asset from your watchlist.",
      "On the live chart, identify the most recent swing high and swing low.",
      "Mark the BOS level and observe whether price respects or breaks it.",
    ],
  },
  "Key Takeaways": {
    title: "Key Takeaways",
    body: [
      "Market structure defines the overall trend direction through higher highs and higher lows (bullish) or lower highs and lower lows (bearish).",
      "A Break of Structure (BOS) occurs when price moves beyond the previous swing point, confirming continuation.",
      "Market Structure Shift (MSS) signals a potential reversal when internal structure breaks against the prevailing trend.",
    ],
  },
};
