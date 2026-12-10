import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router=Router();
router.use(requireAuth);
const schemas={
 profile:z.object({name:z.string().trim().min(1).max(60),goal:z.string().trim().max(100)}),
 workout:z.object({title:z.string().trim().min(1).max(100),minutes:z.number().int().min(1).max(600),notes:z.string().max(2000).optional().default(''),date:z.string().datetime().optional()}),
 assessment:z.object({weight:z.number().positive().max(500).nullable().optional(),waist:z.number().positive().max(300).nullable().optional(),fat:z.number().min(0).max(70).nullable().optional(),muscle:z.number().positive().max(300).nullable().optional(),notes:z.string().max(2000).optional().default(''),date:z.string().datetime().optional()})
};
router.get('/sync',async(req,res,next)=>{
 try{
  const [p,w,a,x]=await Promise.all([
   query('SELECT name,goal FROM profiles WHERE user_id=$1',[req.user.sub]),
   query('SELECT id,title,minutes,notes,date,xp FROM workouts WHERE user_id=$1 ORDER BY date DESC',[req.user.sub]),
   query('SELECT id,weight,waist,fat,muscle,notes,date FROM assessments WHERE user_id=$1 ORDER BY date DESC',[req.user.sub]),
   query('SELECT id,quest_key,reason,points,date FROM xp_events WHERE user_id=$1 ORDER BY date DESC',[req.user.sub])
  ]);
  res.json({profile:p.rows[0]||{name:'ATLETA 4.0',goal:'Recomposição corporal'},workouts:w.rows,assessments:a.rows,xp:x.rows});
 }catch(e){next(e);}
});
router.put('/profile',async(req,res,next)=>{
 try{const v=schemas.profile.safeParse(req.body);if(!v.success)return res.status(400).json({error:'Perfil inválido.'});
 const r=await query('INSERT INTO profiles(user_id,name,goal) VALUES($1,$2,$3) ON CONFLICT(user_id) DO UPDATE SET name=EXCLUDED.name,goal=EXCLUDED.goal,updated_at=NOW() RETURNING name,goal',[req.user.sub,v.data.name,v.data.goal]);res.json(r.rows[0]);}catch(e){next(e);}
});
router.post('/workouts',async(req,res,next)=>{
 try{const v=schemas.workout.safeParse(req.body);if(!v.success)return res.status(400).json({error:'Dados de treino inválidos.'});
 const d=v.data, xp=Math.min(120,50+Math.floor(d.minutes/2));
 const r=await query('INSERT INTO workouts(user_id,title,minutes,notes,date,xp) VALUES($1,$2,$3,$4,COALESCE($5::timestamptz,NOW()),$6) RETURNING *',[req.user.sub,d.title,d.minutes,d.notes,d.date||null,xp]);
 res.status(201).json(r.rows[0]);}catch(e){next(e);}
});
router.post('/assessments',async(req,res,next)=>{
 try{const v=schemas.assessment.safeParse(req.body);if(!v.success)return res.status(400).json({error:'Avaliação inválida.'});
 const d=v.data;if(![d.weight,d.waist,d.fat,d.muscle].some(x=>x!=null))return res.status(400).json({error:'Informe ao menos uma medida.'});
 const r=await query('INSERT INTO assessments(user_id,weight,waist,fat,muscle,notes,date) VALUES($1,$2,$3,$4,$5,$6,COALESCE($7::timestamptz,NOW())) RETURNING *',[req.user.sub,d.weight??null,d.waist??null,d.fat??null,d.muscle??null,d.notes,d.date||null]);
 await query('INSERT INTO xp_events(user_id,quest_key,reason,points) VALUES($1,$2,$3,50) ON CONFLICT(user_id,quest_key) DO NOTHING',[req.user.sub,'assessment:'+r.rows[0].id,'Avaliação corporal registrada']);
 res.status(201).json(r.rows[0]);}catch(e){next(e);}
});
router.post('/xp',async(req,res,next)=>{
 try{const s=z.object({questKey:z.string().min(1).max(100),reason:z.string().min(1).max(160),points:z.number().int().min(1).max(1000)}).safeParse(req.body);
 if(!s.success)return res.status(400).json({error:'Evento de XP inválido.'});
 const d=s.data;const r=await query('INSERT INTO xp_events(user_id,quest_key,reason,points) VALUES($1,$2,$3,$4) ON CONFLICT(user_id,quest_key) DO NOTHING RETURNING *',[req.user.sub,d.questKey,d.reason,d.points]);res.status(r.rowCount?201:200).json({created:!!r.rowCount,event:r.rows[0]||null});}catch(e){next(e);}
});
export default router;
