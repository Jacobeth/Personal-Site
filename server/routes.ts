import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage, seedStorage } from "./storage";
import { insertProjectSchema, insertIdeaSchema, insertLinkSchema, insertCategorySchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

function getAdminToken(): string {
  return crypto
    .createHmac("sha256", process.env.SESSION_SECRET || "dev-secret")
    .update(process.env.ADMIN_PASSWORD || "")
    .digest("hex");
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ message: "Unauthorized" });
  if (auth.slice(7) !== getAdminToken()) return res.status(401).json({ message: "Unauthorized" });
  next();
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await seedStorage();

  app.post("/api/admin/login", (req: Request, res: Response) => {
    const { password } = req.body;
    if (password === process.env.ADMIN_PASSWORD) {
      res.json({ token: getAdminToken() });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  app.get("/api/projects", async (_req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  app.get("/api/projects/:id", async (req, res) => {
    const project = await storage.getProject(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.post("/api/projects", requireAdmin, async (req, res) => {
    const result = insertProjectSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const project = await storage.createProject(result.data);
    res.status(201).json(project);
  });

  app.patch("/api/projects/:id", requireAdmin, async (req, res) => {
    const result = insertProjectSchema.partial().safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const project = await storage.updateProject(req.params.id, result.data);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.delete("/api/projects/:id", requireAdmin, async (req, res) => {
    const deleted = await storage.deleteProject(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Project not found" });
    res.status(204).send();
  });

  app.get("/api/ideas", async (_req, res) => {
    const ideas = await storage.getIdeas();
    res.json(ideas);
  });

  app.post("/api/ideas", requireAdmin, async (req, res) => {
    const result = insertIdeaSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const idea = await storage.createIdea(result.data);
    res.status(201).json(idea);
  });

  app.patch("/api/ideas/:id", requireAdmin, async (req, res) => {
    const result = insertIdeaSchema.partial().safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const idea = await storage.updateIdea(req.params.id, result.data);
    if (!idea) return res.status(404).json({ message: "Idea not found" });
    res.json(idea);
  });

  app.delete("/api/ideas/:id", requireAdmin, async (req, res) => {
    const deleted = await storage.deleteIdea(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Idea not found" });
    res.status(204).send();
  });

  app.get("/api/links", async (_req, res) => {
    const links = await storage.getLinks();
    res.json(links);
  });

  app.post("/api/links", requireAdmin, async (req, res) => {
    const result = insertLinkSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const link = await storage.createLink(result.data);
    res.status(201).json(link);
  });

  app.patch("/api/links/:id", requireAdmin, async (req, res) => {
    const result = insertLinkSchema.partial().safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const link = await storage.updateLink(req.params.id, result.data);
    if (!link) return res.status(404).json({ message: "Link not found" });
    res.json(link);
  });

  app.delete("/api/links/:id", requireAdmin, async (req, res) => {
    const deleted = await storage.deleteLink(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Link not found" });
    res.status(204).send();
  });

  app.get("/api/categories", async (_req, res) => {
    const cats = await storage.getCategories();
    res.json(cats);
  });

  app.post("/api/categories", async (req, res) => {
    const result = insertCategorySchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: result.error.message });
    const cat = await storage.createCategory(result.data);
    res.status(201).json(cat);
  });

  return httpServer;
}
