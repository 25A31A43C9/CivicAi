import { CategoryDef } from "../types";

export const CATEGORIES: CategoryDef[] = [
  {
    id: "gov",
    name: "Government & Public Services",
    emoji: "🏛️",
    starterQuestion: "How can AI and civic portals simplify public services like document issuance, licensing, and citizen grievance redressal?",
    colorClass: "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300",
    accentClass: "border-emerald-500 text-emerald-700",
  },
  {
    id: "smart-cities",
    name: "Smart Cities",
    emoji: "🏙️",
    starterQuestion: "What technologies make a city 'smart', and how do intelligent traffic systems and IoT grids enhance daily urban living?",
    colorClass: "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100 hover:border-sky-300",
    accentClass: "border-sky-500 text-sky-700",
  },
  {
    id: "environment",
    name: "Environment & Sustainability",
    emoji: "🌱",
    starterQuestion: "How can civic technologies, smart waste bins, and environmental sensor networks combat urban pollution and climate change?",
    colorClass: "bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100 hover:border-teal-300",
    accentClass: "border-teal-500 text-teal-700",
  },
  {
    id: "public-safety",
    name: "Public Safety",
    emoji: "🚨",
    starterQuestion: "How do civic early-warning systems, emergency response drones, and disaster management apps protect communities during crises?",
    colorClass: "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100 hover:border-amber-300",
    accentClass: "border-amber-500 text-amber-800",
  },
  {
    id: "citizen",
    name: "Citizen & Community",
    emoji: "👥",
    starterQuestion: "How can civic tech platforms empower participatory budgeting, neighborhood reporting, and inclusive democratic feedback?",
    colorClass: "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300",
    accentClass: "border-indigo-500 text-indigo-700",
  },
];
