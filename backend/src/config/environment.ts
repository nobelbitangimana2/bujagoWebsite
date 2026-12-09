import Joi from 'joi';

export const environmentSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(10000),
  SUPABASE_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  SUPABASE_SERVICE_ROLE_KEY: Joi.string().min(1).required(),
  IMAGEKIT_PUBLIC_KEY: Joi.string().min(1).required(),
  IMAGEKIT_PRIVATE_KEY: Joi.string().min(1).required(),
  IMAGEKIT_URL_ENDPOINT: Joi.string().uri({ scheme: ['https'] }).required(),
  CORS_ORIGINS: Joi.string().min(1).required(),
  FRONTEND_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  REVALIDATE_SECRET: Joi.string().min(32).required(),
});
