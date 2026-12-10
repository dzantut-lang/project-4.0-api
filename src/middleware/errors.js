export function notFound(req,res) {
  res.status(404).json({error:'Endpoint não encontrado.'});
}
export function errorHandler(err,req,res,next) {
  console.error(err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Erro interno.' : err.message
  });
}
