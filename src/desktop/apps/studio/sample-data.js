// Sample content for visitors in Agent Studio. Written by hand from what this portfolio already shows;
// never put the agent's real facts or visitors' questions here, since this file ships to every browser.
export const NO_ANSWER = "I haven't shared that yet. You can ask about my projects, skills, or experience.";

export const SAMPLE_FACTS = [
  { id: "about-name", topic: "About me", text: "My name is Phan Tan Duy." },
  { id: "about-home", topic: "About me", text: "I live in Ho Chi Minh City and build web apps." },
  { id: "skills-front", topic: "Skills", text: "On the front end I work with React.js, Next.js and Tailwind CSS." },
  { id: "skills-back", topic: "Skills", text: "On the back end I work with NestJS and Laravel." },
  { id: "skills-chain", topic: "Skills", text: "I have built on-chain projects with Solidity and Ethers.js." },
  { id: "moviex-what", topic: "MovieX", text: "MovieX is a movie streaming app with AI subtitle translation." },
  { id: "moviex-tech", topic: "MovieX", text: "I built MovieX with Next.js, TypeScript and Firebase." },
  { id: "moviex-sync", topic: "MovieX", text: "MovieX keeps your watch progress in sync across devices." },
  {
    id: "lab-what",
    topic: "Laboratory Management",
    text: "Laboratory Management is an admin dashboard for a university lab.",
  },
  {
    id: "lab-tech",
    topic: "Laboratory Management",
    text: "I built the lab dashboard with Next.js, NextUI, SWR and Cloudinary.",
  },
];

// result: missing | partial | answered · status: open | taught | closed
export const SAMPLE_QUESTIONS = [
  {
    id: "q-portfolio",
    question: "How did you build this portfolio?",
    answer: NO_ANSWER,
    result: "missing",
    status: "open",
    askedAt: "Today, 21:42",
    topic: "This portfolio",
    suggestedFact: "I built this portfolio as a desktop-style web app with React and Tailwind CSS.",
  },
  {
    id: "q-alone",
    question: "Did you build it alone?",
    context: "Tell me about MovieX",
    answer: "MovieX is a movie streaming app with AI subtitle translation. I haven't shared who worked on it yet.",
    result: "partial",
    rating: "down",
    status: "open",
    askedAt: "Today, 20:05",
    topic: "MovieX",
    suggestedFact: "I am the only developer of MovieX.",
  },
  {
    id: "q-real-ai",
    question: "Is this chat a real AI?",
    answer: NO_ANSWER,
    result: "missing",
    status: "open",
    askedAt: "Yesterday, 16:20",
    topic: "This portfolio",
    suggestedFact: "This chat is a real AI agent that runs on Cloudflare Workers and answers from facts I write.",
  },
  {
    id: "q-backend",
    question: "Which back-end frameworks do you use?",
    answer: "I build web apps. I haven't shared my back-end frameworks yet.",
    newAnswer: "On the back end I work with NestJS and Laravel.",
    result: "partial",
    status: "taught",
    askedAt: "24 Dec",
    topic: "Skills",
  },
  {
    id: "q-moviex-tech",
    question: "What did you build MovieX with?",
    answer: "I built MovieX with Next.js, TypeScript and Firebase.",
    result: "answered",
    rating: "up",
    status: "closed",
    askedAt: "24 Dec",
    topic: "MovieX",
  },
];

export const SAMPLE_CHANGES = [
  {
    id: "c-backend",
    type: "Edited",
    factId: "skills-back",
    topic: "Skills",
    changedAt: "25 Dec",
    before: "I also write back-end code.",
    after: "On the back end I work with NestJS and Laravel.",
  },
];

// Which fact answers each known question, so the demo doesn't depend on word matching for them.
export const SAMPLE_ANSWERS = {
  "what did you build moviex with?": "moviex-tech",
  "which back-end frameworks do you use?": "skills-back",
};

export const SAMPLE_PROMPTS = [
  "What did you build MovieX with?",
  "How did you build this portfolio?",
  "Which back-end frameworks do you use?",
];
