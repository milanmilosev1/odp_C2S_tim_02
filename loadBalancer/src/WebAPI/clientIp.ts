import { Request } from "express";

export function resolveClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const fallback = req.socket.remoteAddress ?? "0.0.0.0";
  const ip = (raw ?? fallback).split(",")[0].trim();

  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}
