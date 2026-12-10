# PROJECT 4.0 API

Backend independente para o PWA PROJECT 4.0. Node.js 20+, Express e PostgreSQL.

## Endpoints
- `GET /health` — status da API e conexão com banco.
- `POST /api/auth/register` — cria conta.
- `POST /api/auth/login` — autentica e retorna JWT.
- `GET /api/data/sync` — perfil, treinos, avaliações e XP do usuário autenticado.
- `PUT /api/data/profile` — atualiza perfil.
- `POST /api/data/workouts` — registra treino.
- `POST /api/data/assessments` — registra avaliação corporal.
- `POST /api/data/xp` — registra evento XP idempotente.

## Deploy no Render
1. Criar PostgreSQL e Web Service separados.
2. Executar `migrations/001_init.sql` no banco.
3. Configurar `DATABASE_URL`, `JWT_SECRET` (mínimo 32 caracteres), `CORS_ORIGINS` e `NODE_ENV=production`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Health check path: `/health`

## Segurança
- Senhas com bcrypt (12 rounds).
- JWT com expiração de 7 dias.
- Consultas parametrizadas.
- Validação de payload com Zod.
- Helmet, CORS allowlist e rate limit.
- Nenhum segredo incluído no repositório.

## Estado
Este backend é a base de API. O frontend Wix/PWA ainda precisa receber a camada de autenticação e sincronização com estes endpoints antes de declarar a sincronização em nuvem operacional.
