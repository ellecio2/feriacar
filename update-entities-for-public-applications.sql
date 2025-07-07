-- Hacer el campo user_id nullable en la tabla clients
ALTER TABLE clients 
ALTER COLUMN user_id DROP NOT NULL;

-- Agregar campo metadata a finance_applications si no existe
ALTER TABLE finance_applications 
ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Verificar los cambios
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'clients' AND column_name = 'user_id';

SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'finance_applications' AND column_name = 'metadata';
