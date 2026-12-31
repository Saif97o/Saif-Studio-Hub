import type catalog from "../data/projects.json";
export type Project = (typeof catalog.projects)[number] & {
  verified?: string;
  managed?: boolean;
};
export type Catalog = { projects: Project[]; removed: string[] };
export type T = (ar: string, en: string) => string;
export const home = "https://github.com/Saif97o/Saif-Studio-Hub";
export const stamp = () => new Date().toISOString().slice(0, 10);
