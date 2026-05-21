import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default('Prompt Library'),
});

type EnvConfig = z.infer<typeof envSchema>;

function parseEnv(): EnvConfig {
  return envSchema.parse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  });
}

export const env = parseEnv();
