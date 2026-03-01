import { randomUUID } from "crypto";
import type {
  User, InsertUser,
  Project, InsertProject,
  Idea, InsertIdea,
  Link, InsertLink,
  Category, InsertCategory,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  getIdeas(): Promise<Idea[]>;
  getIdea(id: string): Promise<Idea | undefined>;
  createIdea(idea: InsertIdea): Promise<Idea>;
  updateIdea(id: string, idea: Partial<InsertIdea>): Promise<Idea | undefined>;
  deleteIdea(id: string): Promise<boolean>;

  getLinks(): Promise<Link[]>;
  getLink(id: string): Promise<Link | undefined>;
  createLink(link: InsertLink): Promise<Link>;
  updateLink(id: string, link: Partial<InsertLink>): Promise<Link | undefined>;
  deleteLink(id: string): Promise<boolean>;

  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private projects: Map<string, Project> = new Map();
  private ideas: Map<string, Idea> = new Map();
  private links: Map<string, Link> = new Map();
  private categories: Map<string, Category> = new Map();

  async getUser(id: string) { return this.users.get(id); }
  async getUserByUsername(username: string) {
    return Array.from(this.users.values()).find(u => u.username === username);
  }
  async createUser(user: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser = { ...user, id };
    this.users.set(id, newUser);
    return newUser;
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  async getProject(id: string) { return this.projects.get(id); }
  async createProject(project: InsertProject): Promise<Project> {
    const id = randomUUID();
    const newProject: Project = { ...project, id, createdAt: new Date(), tags: project.tags ?? [], featured: project.featured ?? false, url: project.url ?? null, imageUrl: project.imageUrl ?? null };
    this.projects.set(id, newProject);
    return newProject;
  }
  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projects.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.projects.set(id, updated);
    return updated;
  }
  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  async getIdeas(): Promise<Idea[]> {
    return Array.from(this.ideas.values()).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  async getIdea(id: string) { return this.ideas.get(id); }
  async createIdea(idea: InsertIdea): Promise<Idea> {
    const id = randomUUID();
    const newIdea: Idea = { ...idea, id, createdAt: new Date(), tags: idea.tags ?? [] };
    this.ideas.set(id, newIdea);
    return newIdea;
  }
  async updateIdea(id: string, updates: Partial<InsertIdea>): Promise<Idea | undefined> {
    const existing = this.ideas.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.ideas.set(id, updated);
    return updated;
  }
  async deleteIdea(id: string): Promise<boolean> {
    return this.ideas.delete(id);
  }

  async getLinks(): Promise<Link[]> {
    return Array.from(this.links.values()).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  async getLink(id: string) { return this.links.get(id); }
  async createLink(link: InsertLink): Promise<Link> {
    const id = randomUUID();
    const newLink: Link = { ...link, id, createdAt: new Date(), description: link.description ?? null, icon: link.icon ?? null };
    this.links.set(id, newLink);
    return newLink;
  }
  async updateLink(id: string, updates: Partial<InsertLink>): Promise<Link | undefined> {
    const existing = this.links.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.links.set(id, updated);
    return updated;
  }
  async deleteLink(id: string): Promise<boolean> {
    return this.links.delete(id);
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }
  async createCategory(category: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const newCat: Category = { ...category, id, icon: category.icon ?? null };
    this.categories.set(id, newCat);
    return newCat;
  }
  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }
}

export const storage = new MemStorage();

export async function seedStorage() {
  const existing = await storage.getProjects();
  if (existing.length > 0) return;

  await storage.createProject({
    title: "Replit App Builder",
    description: "An AI-powered platform that lets anyone build and deploy full-stack apps through natural language conversations.",
    url: "https://replit.com",
    imageUrl: null,
    category: "SaaS",
    status: "active",
    tags: ["AI", "Developer Tools", "SaaS"],
    featured: true,
  });

  await storage.createProject({
    title: "Personal Finance Tracker",
    description: "A clean, minimal web app for tracking monthly expenses, income, and savings goals across multiple accounts.",
    url: null,
    imageUrl: null,
    category: "Tools",
    status: "in-progress",
    tags: ["Finance", "Productivity", "React"],
    featured: false,
  });

  await storage.createProject({
    title: "E-Commerce Storefront",
    description: "A fully-featured online store with product management, cart, checkout flow, and order history built on Next.js and Stripe.",
    url: "https://example-store.com",
    imageUrl: null,
    category: "E-Commerce",
    status: "active",
    tags: ["Stripe", "Next.js", "E-Commerce"],
    featured: true,
  });

  await storage.createProject({
    title: "Open Source CLI Toolkit",
    description: "A collection of developer-friendly command-line utilities for automating repetitive file and git workflows.",
    url: "https://github.com/example/cli-toolkit",
    imageUrl: null,
    category: "Open Source",
    status: "active",
    tags: ["CLI", "Open Source", "TypeScript"],
    featured: false,
  });

  await storage.createIdea({
    title: "AI Writing Coach",
    description: "A tool that analyzes your writing style over time and gives personalized suggestions to improve clarity, tone, and conciseness. Could integrate with Google Docs.",
    category: "AI",
    status: "exploring",
    tags: ["AI", "Writing", "SaaS"],
  });

  await storage.createIdea({
    title: "Local Business Directory",
    description: "Hyper-local directory for small towns that highlights independent businesses over chains. Simple search, reviews, and event listings.",
    category: "Community",
    status: "raw",
    tags: ["Community", "Local", "Directory"],
  });

  await storage.createIdea({
    title: "Habit Stack Builder",
    description: "An app to help users attach new habits to existing routines using the 'habit stacking' technique. Visual timeline view and streak tracking.",
    category: "Productivity",
    status: "prototyping",
    tags: ["Habits", "Productivity", "Mobile"],
  });

  await storage.createLink({
    title: "GitHub",
    url: "https://github.com",
    description: "Code repositories and open source contributions",
    category: "Social",
    icon: "Github",
  });

  await storage.createLink({
    title: "Twitter / X",
    url: "https://twitter.com",
    description: "Thoughts, updates, and industry insights",
    category: "Social",
    icon: "Twitter",
  });

  await storage.createLink({
    title: "LinkedIn",
    url: "https://linkedin.com",
    description: "Professional network and career history",
    category: "Social",
    icon: "Linkedin",
  });

  await storage.createLink({
    title: "Dribbble",
    url: "https://dribbble.com",
    description: "Design portfolio and visual explorations",
    category: "Portfolio",
    icon: "Dribbble",
  });

  await storage.createLink({
    title: "Notion Workspace",
    url: "https://notion.so",
    description: "Internal docs, notes, and planning boards",
    category: "Tools",
    icon: "FileText",
  });

  await storage.createLink({
    title: "Personal Blog",
    url: "https://example-blog.com",
    description: "Long-form writing on technology and creativity",
    category: "Writing",
    icon: "BookOpen",
  });
}
