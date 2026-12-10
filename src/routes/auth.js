import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../db.js';
const router = Router();
const credentials = z.object({
  email:z.string().email().max(254).transform(v=>v.toLowerCase().trim()),
  password:z.string().min(10).max(128)
});
router.post('/register', async (req,res,next)=>{
  try {
    const parsed=credentials.safeParse(req.body);
    if(!parsed.success) return res.status(400).json({error:'Informe e-mail válido e senha com pelo menos 10 caracteres.'});
    const {email,password}=parsed.data;
    const hash=await bcrypt.hash(password,12);
    const result=await query(
      'INSERT INTO users(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO NOTHING RETURNING id,email,created_at',
      [email,hash]);
    if(!result.rowCount) return res.status(409).json({error:'Este e-mail já possui cadastro.'});
    const user=result.rows[0];
    const token=jwt.sign({sub:user.id,email:user.email},process.env.JWT_SECRET,{expiresIn:'7d',issuer:'project-4.0'});
    res.status(201).json({user,token});
  } catch(e){next(e);}
});
router.post('/login', async (req,res,next)=>{
  try {
    const parsed=credentials.safeParse(req.body);
    if(!parsed.success) return res.status(400).json({error:'Credenciais inválidas.'});
    const {email,password}=parsed.data;
    const result=await query('SELECT id,email,password_hash,created_at FROM users WHERE email=$1',[email]);
    const user=result.rows[0];
    if(!user || !(await bcrypt.compare(password,user.password_hash)))
      return res.status(401).json({error:'E-mail ou senha incorretos.'});
    const token=jwt.sign({sub:user.id,email:user.email},process.env.JWT_SECRET,{expiresIn:'7d',issuer:'project-4.0'});
    res.json({user:{id:user.id,email:user.email,created_at:user.created_at},token});
  } catch(e){next(e);}
});
export default router;
