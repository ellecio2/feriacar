-- Agregar campos faltantes a la tabla whatsapp_messages
ALTER TABLE whatsapp_messages 
ADD COLUMN IF NOT EXISTS message_type VARCHAR(50);

ALTER TABLE whatsapp_messages 
ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Verificar que los campos se agregaron
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'whatsapp_messages' 
AND column_name IN ('message_type', 'metadata');
