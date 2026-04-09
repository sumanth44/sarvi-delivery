const jwt = require('jsonwebtoken');
const { z } = require('zod');
const env = require('../config/env');
const User = require('../models/User');

const authSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email(),
  phone: z.string().min(8).optional(),
  password: z.string().min(6)
});

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

async function signup(req, res) {
  const payload = authSchema.extend({
    name: z.string().min(2),
    phone: z.string().min(8)
  }).parse(req.body);

  const existingUser = await User.findOne({ email: payload.email });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const user = await User.create(payload);
  const token = signToken(user);
  return res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    }
  });
}

async function login(req, res) {
  const payload = authSchema.pick({ email: true, password: true }).parse(req.body);
  const user = await User.findOne({ email: payload.email });

  if (!user || !(await user.comparePassword(payload.password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  return res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      favorites: user.favorites
    }
  });
}

async function oauthDemo(req, res) {
  const payload = z.object({
    provider: z.enum(['google', 'apple']),
    email: z.email().optional(),
    name: z.string().min(2).optional()
  }).parse(req.body);

  const fallbackEmail = `${payload.provider}-${Date.now()}@sarvi.demo`;
  const email = payload.email || fallbackEmail;
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: payload.name || `${payload.provider === 'google' ? 'Google' : 'Apple'} Guest`,
      email,
      phone: '0000000000',
      password: 'oauth-demo',
      authProvider: payload.provider,
      providerAccountId: email
    });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      favorites: user.favorites
    },
    mode: 'demo-oauth'
  });
}

async function me(req, res) {
  const user = await User.findById(req.user._id).select('-password').populate('favorites');
  return res.json(user);
}

module.exports = { signup, login, me, oauthDemo };
