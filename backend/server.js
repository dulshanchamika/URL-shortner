import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Link } from './models.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(helmet({ contentSecurityPolicy: false }));

// Rate limiting and validation schemas (must be defined before routes)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
const shortenLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });

const emailSchema = z.string().trim().toLowerCase().email();
const passwordSchema = z.string().min(8).max(100).refine(
  v => /[A-Z]/.test(v) && /[a-z]/.test(v) && /[0-9]/.test(v),
  'Password must include upper, lower case letters and a number'
);
const urlSchema = z.string().url();
const slugSchema = z.string().regex(/^[a-zA-Z0-9-_]{3,32}$/);


// Env
import dotenv from 'dotenv';
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rovo_url_short';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// Mongo connection
mongoose.connect(MONGODB_URI).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

// Auth helpers
function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

async function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Missing Authorization header' });
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Invalid Authorization header' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// API routes
app.get('/api/links', async (req, res) => {
  const links = await Link.find({}).sort({ createdAt: -1 });
  const sanitized = links.map(l => { const o = l.toObject(); delete o.secretHash; return o; });
  res.json(sanitized);
});

app.post('/api/shorten', shortenLimiter, async (req, res) => {
  const { url, customSlug, title } = req.body || {};
  const parse = z.object({
    url: urlSchema,
    title: z.string().max(200).optional().or(z.literal('')),
    customSlug: z.string().optional(),
  }).safeParse({ url, customSlug, title });
  if (!parse.success) return res.status(400).json({ error: parse.error.errors[0].message });
  const base = req.protocol + '://' + req.get('host') + '/';
  let slug = parse.data.customSlug && String(parse.data.customSlug).trim();
  if (slug) {
    if (!slugSchema.safeParse(slug).success) {
      return res.status(400).json({ error: 'customSlug must be 3-32 chars [a-zA-Z0-9-_]' });
    }
    const existing = await Link.findOne({ slug });
    if (existing) return res.status(409).json({ error: 'customSlug already in use' });
  } else {
    slug = nanoid(7);
    // ensure unique slug
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const exists = await Link.exists({ slug });
      if (!exists) break;
      slug = nanoid(7);
    }
  }
  const secretPlain = nanoid(16);
  const secretHash = await bcrypt.hash(secretPlain, 10);
  const item = await Link.create({ slug, url: parse.data.url, title: parse.data.title || '', secretHash });
  const obj = item.toObject();
  delete obj.secretHash;
  res.status(201).json({ ...obj, shortUrl: base + slug, secret: secretPlain });
});

app.put('/api/links/:id', async (req, res) => {
  const { id } = req.params;
  const { url, title, secret } = req.body || {};
  if (url && typeof url !== 'string') return res.status(400).json({ error: 'Invalid url' });
  if (title && typeof title !== 'string') return res.status(400).json({ error: 'Invalid title' });
  if (!secret) return res.status(401).json({ error: 'Missing secret' });

  const link = await Link.findOne({ _id: id });
  if (!link) return res.status(404).json({ error: 'Not found' });
  const ok = await bcrypt.compare(secret, link.secretHash);
  if (!ok) return res.status(403).json({ error: 'Invalid secret' });
  if (url) link.url = url;
  if (typeof title === 'string') link.title = title;
  link.updatedAt = new Date();
  await link.save();
  const obj = link.toObject(); delete obj.secretHash;
  res.json(obj);
});

app.delete('/api/links/:id', async (req, res) => {
  const { id } = req.params;
  const secret = req.headers['x-link-secret'] || req.query.secret || (req.body && req.body.secret);
  if (!secret) return res.status(401).json({ error: 'Missing secret' });
  const link = await Link.findById(id);
  if (!link) return res.status(404).json({ error: 'Not found' });
  const ok = await bcrypt.compare(String(secret), link.secretHash);
  if (!ok) return res.status(403).json({ error: 'Invalid secret' });
  await Link.deleteOne({ _id: id });
  res.json({ ok: true });
});

// Redirect route must come after API routes
app.get('/:slug', async (req, res, next) => {
  const { slug } = req.params;
  if (slug === 'api') return next();
  const link = await Link.findOne({ slug });
  if (!link) return next();
  link.visits = (link.visits || 0) + 1;
  link.updatedAt = new Date();
  await link.save();
  res.redirect(link.url);
});

// Serve static frontend (prefer Vite build if present)
const webRoot = path.join(__dirname, '..', 'frontend');
const webDirDist = path.join(webRoot, 'dist');
const webDir = fs.existsSync(webDirDist) ? webDirDist : webRoot;
app.use(express.static(webDir));

// Auth routes
app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  const parse = z.object({ email: emailSchema, password: passwordSchema }).safeParse({ email, password });
  if (!parse.success) return res.status(400).json({ error: parse.error.errors[0].message });
  const existing = await User.findOne({ email: parse.data.email });
  if (existing) return res.status(409).json({ error: 'Email already in use' });
  const passwordHash = await bcrypt.hash(parse.data.password, 10);
  const user = await User.create({ email: parse.data.email, passwordHash });
  const token = signToken(user);
  res.status(201).json({ token, user: { id: user._id, email: user.email } });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  const parse = z.object({ email: emailSchema, password: z.string() }).safeParse({ email, password });
  if (!parse.success) return res.status(400).json({ error: parse.error.errors[0].message });
  const user = await User.findOne({ email: parse.data.email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(parse.data.password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = signToken(user);
  res.json({ token, user: { id: user._id, email: user.email } });
});

app.get('/api/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json({ id: user._id, email: user.email });
});

// Fallback to index.html for SPA behavior (except API routes)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(webDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`URL Shortener server running on http://localhost:${PORT}`);
});