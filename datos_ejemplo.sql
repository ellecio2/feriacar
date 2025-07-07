-- Script de datos de ejemplo para el sistema de Feria de Vehículos
-- Versión corregida con UUIDs válidos
-- Autor: Sistema de Gestión de Ferias
-- Fecha: 2025-01-07

-- Primero, limpiemos cualquier dato anterior que pueda haber quedado
DELETE FROM vehicle_activities;
DELETE FROM notifications;
DELETE FROM whatsapp_messages;
DELETE FROM gps_orders;
DELETE FROM sales;
DELETE FROM appraisals;
DELETE FROM references;
DELETE FROM co_debtors;
DELETE FROM finance_applications;
DELETE FROM insurance_quotes;
DELETE FROM documents;
DELETE FROM vehicle_images;
DELETE FROM vehicles;
DELETE FROM gps_providers;
DELETE FROM appraisers;
DELETE FROM finance_companies;
DELETE FROM insurance_companies;
DELETE FROM clients;
DELETE FROM dealers;
DELETE FROM users;

-- =====================================
-- USUARIOS Y DEALERS (Concesionarios)
-- =====================================

-- Usuario Admin del Sistema
INSERT INTO users (id, email, password, role, first_name, last_name, phone, is_active)
VALUES 
(gen_random_uuid(), 'admin@feriadevehiculos.com', '$2b$10$YourHashedPasswordHere', 'admin', 'Carlos', 'Administrador', '809-555-0001', true);

-- Usuarios Dealers (guardamos los IDs para referencias posteriores)
WITH dealer_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('ventas@autosmodernos.com', '$2b$10$YourHashedPasswordHere', 'dealer', 'Juan', 'Pérez', '809-555-1001', true),
    ('gerencia@motorescaribeños.com', '$2b$10$YourHashedPasswordHere', 'dealer', 'María', 'Rodríguez', '809-555-2001', true),
    ('ventas@santodomingomotors.com', '$2b$10$YourHashedPasswordHere', 'dealer', 'Pedro', 'González', '809-555-3001', true),
    ('info@autoselite.com', '$2b$10$YourHashedPasswordHere', 'dealer', 'Ana', 'Martínez', '809-555-4001', true),
    ('ventas@vehiculosdelnorte.com', '$2b$10$YourHashedPasswordHere', 'dealer', 'Luis', 'Fernández', '809-555-5001', true)
    RETURNING id, email
)
-- Información de Dealers
INSERT INTO dealers (user_id, company_name, rnc, address, commission_rate)
SELECT 
    u.id,
    CASE u.email
        WHEN 'ventas@autosmodernos.com' THEN 'Autos Modernos SRL'
        WHEN 'gerencia@motorescaribeños.com' THEN 'Motores Caribeños SA'
        WHEN 'ventas@santodomingomotors.com' THEN 'Santo Domingo Motors'
        WHEN 'info@autoselite.com' THEN 'Autos Elite Dominicana'
        WHEN 'ventas@vehiculosdelnorte.com' THEN 'Vehículos del Norte'
    END,
    CASE u.email
        WHEN 'ventas@autosmodernos.com' THEN '130123456'
        WHEN 'gerencia@motorescaribeños.com' THEN '130234567'
        WHEN 'ventas@santodomingomotors.com' THEN '130345678'
        WHEN 'info@autoselite.com' THEN '130456789'
        WHEN 'ventas@vehiculosdelnorte.com' THEN '130567890'
    END,
    CASE u.email
        WHEN 'ventas@autosmodernos.com' THEN 'Av. Winston Churchill #123, Santo Domingo'
        WHEN 'gerencia@motorescaribeños.com' THEN 'Av. 27 de Febrero #456, Santiago'
        WHEN 'ventas@santodomingomotors.com' THEN 'Av. John F. Kennedy #789, Santo Domingo'
        WHEN 'info@autoselite.com' THEN 'Autopista Duarte Km 12, Santo Domingo'
        WHEN 'ventas@vehiculosdelnorte.com' THEN 'Av. Hermanas Mirabal #321, Santiago'
    END,
    CASE u.email
        WHEN 'ventas@autosmodernos.com' THEN 3.50
        WHEN 'gerencia@motorescaribeños.com' THEN 3.00
        WHEN 'ventas@santodomingomotors.com' THEN 3.75
        WHEN 'info@autoselite.com' THEN 4.00
        WHEN 'ventas@vehiculosdelnorte.com' THEN 3.25
    END
FROM dealer_users u;

-- =====================================
-- COMPAÑÍAS DE SEGUROS
-- =====================================

WITH insurance_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('cotizaciones@segurospatria.com', '$2b$10$YourHashedPasswordHere', 'aseguradora', 'Carmen', 'Jiménez', '809-555-6001', true),
    ('ventas@universalseguros.com', '$2b$10$YourHashedPasswordHere', 'aseguradora', 'Roberto', 'Díaz', '809-555-6002', true),
    ('autos@segurosbanreservas.com', '$2b$10$YourHashedPasswordHere', 'aseguradora', 'Laura', 'Castillo', '809-555-6003', true),
    ('vehiculos@humano.com.do', '$2b$10$YourHashedPasswordHere', 'aseguradora', 'Miguel', 'Santos', '809-555-6004', true),
    ('cotizaciones@segurospepin.com', '$2b$10$YourHashedPasswordHere', 'aseguradora', 'Patricia', 'Reyes', '809-555-6005', true)
    RETURNING id, email, first_name, last_name
)
INSERT INTO insurance_companies (user_id, company_name, rnc, contact_person)
SELECT 
    u.id,
    CASE u.email
        WHEN 'cotizaciones@segurospatria.com' THEN 'Seguros Patria SA'
        WHEN 'ventas@universalseguros.com' THEN 'Seguros Universal SA'
        WHEN 'autos@segurosbanreservas.com' THEN 'Seguros Banreservas SA'
        WHEN 'vehiculos@humano.com.do' THEN 'Humano Seguros SA'
        WHEN 'cotizaciones@segurospepin.com' THEN 'Seguros Pepín SA'
    END,
    CASE u.email
        WHEN 'cotizaciones@segurospatria.com' THEN '101123456'
        WHEN 'ventas@universalseguros.com' THEN '101234567'
        WHEN 'autos@segurosbanreservas.com' THEN '101345678'
        WHEN 'vehiculos@humano.com.do' THEN '101456789'
        WHEN 'cotizaciones@segurospepin.com' THEN '101567890'
    END,
    u.first_name || ' ' || u.last_name
FROM insurance_users u;

-- =====================================
-- COMPAÑÍAS FINANCIERAS
-- =====================================

WITH finance_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('prestamos@bancopular.com.do', '$2b$10$YourHashedPasswordHere', 'financiera', 'José', 'Méndez', '809-555-7001', true),
    ('vehiculos@bhd.com.do', '$2b$10$YourHashedPasswordHere', 'financiera', 'Sandra', 'López', '809-555-7002', true),
    ('prestamos@banreservas.com', '$2b$10$YourHashedPasswordHere', 'financiera', 'Fernando', 'García', '809-555-7003', true),
    ('creditos@scotiabank.com.do', '$2b$10$YourHashedPasswordHere', 'financiera', 'Isabel', 'Vargas', '809-555-7004', true),
    ('vehiculos@asociacioncibao.com', '$2b$10$YourHashedPasswordHere', 'financiera', 'Ricardo', 'Morales', '809-555-7005', true)
    RETURNING id, email
)
INSERT INTO finance_companies (user_id, company_name, rnc, interest_rate, max_finance_months)
SELECT 
    u.id,
    CASE u.email
        WHEN 'prestamos@bancopular.com.do' THEN 'Banco Popular Dominicano'
        WHEN 'vehiculos@bhd.com.do' THEN 'Banco BHD'
        WHEN 'prestamos@banreservas.com' THEN 'Banreservas'
        WHEN 'creditos@scotiabank.com.do' THEN 'Scotiabank RD'
        WHEN 'vehiculos@asociacioncibao.com' THEN 'Asociación Cibao de Ahorros y Préstamos'
    END,
    CASE u.email
        WHEN 'prestamos@bancopular.com.do' THEN '401123456'
        WHEN 'vehiculos@bhd.com.do' THEN '401234567'
        WHEN 'prestamos@banreservas.com' THEN '401345678'
        WHEN 'creditos@scotiabank.com.do' THEN '401456789'
        WHEN 'vehiculos@asociacioncibao.com' THEN '401567890'
    END,
    CASE u.email
        WHEN 'prestamos@bancopular.com.do' THEN 12.50
        WHEN 'vehiculos@bhd.com.do' THEN 11.75
        WHEN 'prestamos@banreservas.com' THEN 10.95
        WHEN 'creditos@scotiabank.com.do' THEN 13.25
        WHEN 'vehiculos@asociacioncibao.com' THEN 11.00
    END,
    CASE u.email
        WHEN 'prestamos@bancopular.com.do' THEN 84
        WHEN 'vehiculos@bhd.com.do' THEN 72
        WHEN 'prestamos@banreservas.com' THEN 84
        WHEN 'creditos@scotiabank.com.do' THEN 60
        WHEN 'vehiculos@asociacioncibao.com' THEN 72
    END
FROM finance_users u;

-- =====================================
-- TASADORES
-- =====================================

WITH appraiser_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('tasador1@bancopular.com.do', '$2b$10$YourHashedPasswordHere', 'tasador', 'Ramón', 'Herrera', '809-555-8001', true),
    ('tasador1@bhd.com.do', '$2b$10$YourHashedPasswordHere', 'tasador', 'Elena', 'Cruz', '809-555-8002', true),
    ('tasador1@banreservas.com', '$2b$10$YourHashedPasswordHere', 'tasador', 'Carlos', 'Peña', '809-555-8003', true),
    ('tasadorindependiente1@gmail.com', '$2b$10$YourHashedPasswordHere', 'tasador', 'Mónica', 'Suárez', '809-555-8004', true),
    ('tasadorindependiente2@gmail.com', '$2b$10$YourHashedPasswordHere', 'tasador', 'David', 'Ramos', '809-555-8005', true)
    RETURNING id, email
)
INSERT INTO appraisers (user_id, finance_company_id, license_number)
SELECT 
    au.id,
    CASE 
        WHEN au.email = 'tasador1@bancopular.com.do' THEN (SELECT id FROM finance_companies WHERE company_name = 'Banco Popular Dominicano' LIMIT 1)
        WHEN au.email = 'tasador1@bhd.com.do' THEN (SELECT id FROM finance_companies WHERE company_name = 'Banco BHD' LIMIT 1)
        WHEN au.email = 'tasador1@banreservas.com' THEN (SELECT id FROM finance_companies WHERE company_name = 'Banreservas' LIMIT 1)
        ELSE NULL
    END,
    CASE au.email
        WHEN 'tasador1@bancopular.com.do' THEN 'TAS-2020-001'
        WHEN 'tasador1@bhd.com.do' THEN 'TAS-2020-002'
        WHEN 'tasador1@banreservas.com' THEN 'TAS-2019-003'
        WHEN 'tasadorindependiente1@gmail.com' THEN 'TAS-2021-004'
        WHEN 'tasadorindependiente2@gmail.com' THEN 'TAS-2022-005'
    END
FROM appraiser_users au;

-- =====================================
-- PROVEEDORES GPS
-- =====================================

WITH gps_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('instalaciones@gpstotal.com.do', '$2b$10$YourHashedPasswordHere', 'gps', 'Alberto', 'Núñez', '809-555-9001', true),
    ('servicio@trackingrd.com', '$2b$10$YourHashedPasswordHere', 'gps', 'Sofía', 'Medina', '809-555-9002', true),
    ('instalaciones@securegps.com.do', '$2b$10$YourHashedPasswordHere', 'gps', 'Manuel', 'Torres', '809-555-9003', true),
    ('soporte@localizaya.com.do', '$2b$10$YourHashedPasswordHere', 'gps', 'Daniela', 'Flores', '809-555-9004', true),
    ('ventas@gpsdominicano.com', '$2b$10$YourHashedPasswordHere', 'gps', 'Jorge', 'Acosta', '809-555-9005', true)
    RETURNING id, email
)
INSERT INTO gps_providers (user_id, company_name, rnc)
SELECT 
    u.id,
    CASE u.email
        WHEN 'instalaciones@gpstotal.com.do' THEN 'GPS Total Dominicana SRL'
        WHEN 'servicio@trackingrd.com' THEN 'Tracking RD SA'
        WHEN 'instalaciones@securegps.com.do' THEN 'Secure GPS Solutions'
        WHEN 'soporte@localizaya.com.do' THEN 'Localiza Ya SRL'
        WHEN 'ventas@gpsdominicano.com' THEN 'GPS Dominicano SA'
    END,
    CASE u.email
        WHEN 'instalaciones@gpstotal.com.do' THEN '131123456'
        WHEN 'servicio@trackingrd.com' THEN '131234567'
        WHEN 'instalaciones@securegps.com.do' THEN '131345678'
        WHEN 'soporte@localizaya.com.do' THEN '131456789'
        WHEN 'ventas@gpsdominicano.com' THEN '131567890'
    END
FROM gps_users u;

-- =====================================
-- CLIENTES DE EJEMPLO
-- =====================================

WITH client_users AS (
    INSERT INTO users (email, password, role, first_name, last_name, phone, is_active)
    VALUES 
    ('cliente1@gmail.com', '$2b$10$YourHashedPasswordHere', 'cliente', 'Rafael', 'Domínguez', '809-555-1111', true),
    ('cliente2@gmail.com', '$2b$10$YourHashedPasswordHere', 'cliente', 'Lucia', 'Taveras', '809-555-2222', true),
    ('cliente3@gmail.com', '$2b$10$YourHashedPasswordHere', 'cliente', 'Antonio', 'Mejía', '809-555-3333', true)
    RETURNING id, email
)
INSERT INTO clients (user_id, cedula, birth_date, address, workplace, monthly_income)
SELECT 
    u.id,
    CASE u.email
        WHEN 'cliente1@gmail.com' THEN '402-1234567-8'
        WHEN 'cliente2@gmail.com' THEN '402-2345678-9'
        WHEN 'cliente3@gmail.com' THEN '402-3456789-0'
    END,
    CASE u.email
        WHEN 'cliente1@gmail.com' THEN '1985-05-15'::DATE
        WHEN 'cliente2@gmail.com' THEN '1990-08-22'::DATE
        WHEN 'cliente3@gmail.com' THEN '1982-12-10'::DATE
    END,
    CASE u.email
        WHEN 'cliente1@gmail.com' THEN 'Calle Principal #123, Santo Domingo'
        WHEN 'cliente2@gmail.com' THEN 'Av. Independencia #456, Santiago'
        WHEN 'cliente3@gmail.com' THEN 'Calle Las Mercedes #789, Santo Domingo'
    END,
    CASE u.email
        WHEN 'cliente1@gmail.com' THEN 'Empresa ABC'
        WHEN 'cliente2@gmail.com' THEN 'Banco XYZ'
        WHEN 'cliente3@gmail.com' THEN 'Clínica Salud Total'
    END,
    CASE u.email
        WHEN 'cliente1@gmail.com' THEN 75000.00
        WHEN 'cliente2@gmail.com' THEN 95000.00
        WHEN 'cliente3@gmail.com' THEN 120000.00
    END
FROM client_users u;

-- =====================================
-- VEHÍCULOS (5 por cada dealer)
-- =====================================

-- Primero creamos una función temporal para insertar vehículos
CREATE OR REPLACE FUNCTION insert_vehicles_for_dealers() RETURNS void AS $$
DECLARE
    dealer_record RECORD;
    vehicle_count INTEGER := 0;
BEGIN
    FOR dealer_record IN (SELECT id, company_name FROM dealers ORDER BY company_name) LOOP
        -- Insertar 5 vehículos por dealer
        CASE dealer_record.company_name
            WHEN 'Autos Modernos SRL' THEN
                INSERT INTO vehicles (dealer_id, brand, model, year, mileage, condition, price, status, qr_code) VALUES
                (dealer_record.id, 'Toyota', 'Corolla', 2023, 15000, 'Usado', 1350000.00, 'disponible', 'QR_AM_001'),
                (dealer_record.id, 'Honda', 'Civic', 2022, 22000, 'Usado', 1450000.00, 'disponible', 'QR_AM_002'),
                (dealer_record.id, 'Nissan', 'Sentra', 2024, 5000, 'Nuevo', 1550000.00, 'disponible', 'QR_AM_003'),
                (dealer_record.id, 'Toyota', 'RAV4', 2023, 18000, 'Usado', 2250000.00, 'disponible', 'QR_AM_004'),
                (dealer_record.id, 'Honda', 'CR-V', 2022, 25000, 'Usado', 2100000.00, 'disponible', 'QR_AM_005');
            
            WHEN 'Motores Caribeños SA' THEN
                INSERT INTO vehicles (dealer_id, brand, model, year, mileage, condition, price, status, qr_code) VALUES
                (dealer_record.id, 'Hyundai', 'Elantra', 2023, 12000, 'Usado', 1280000.00, 'disponible', 'QR_MC_001'),
                (dealer_record.id, 'Kia', 'Forte', 2024, 3000, 'Nuevo', 1420000.00, 'disponible', 'QR_MC_002'),
                (dealer_record.id, 'Mazda', 'CX-5', 2023, 16000, 'Usado', 2350000.00, 'disponible', 'QR_MC_003'),
                (dealer_record.id, 'Hyundai', 'Tucson', 2022, 28000, 'Usado', 1950000.00, 'disponible', 'QR_MC_004'),
                (dealer_record.id, 'Kia', 'Sportage', 2023, 20000, 'Usado', 2100000.00, 'disponible', 'QR_MC_005');
            
            WHEN 'Santo Domingo Motors' THEN
                INSERT INTO vehicles (dealer_id, brand, model, year, mileage, condition, price, status, qr_code) VALUES
                (dealer_record.id, 'Ford', 'Explorer', 2023, 15000, 'Usado', 3200000.00, 'disponible', 'QR_SDM_001'),
                (dealer_record.id, 'Chevrolet', 'Tahoe', 2022, 22000, 'Usado', 3850000.00, 'disponible', 'QR_SDM_002'),
                (dealer_record.id, 'Jeep', 'Grand Cherokee', 2024, 2000, 'Nuevo', 4100000.00, 'disponible', 'QR_SDM_003'),
                (dealer_record.id, 'Ram', '1500', 2023, 18000, 'Usado', 3500000.00, 'disponible', 'QR_SDM_004'),
                (dealer_record.id, 'Ford', 'F-150', 2022, 25000, 'Usado', 3200000.00, 'disponible', 'QR_SDM_005');
            
            WHEN 'Autos Elite Dominicana' THEN
                INSERT INTO vehicles (dealer_id, brand, model, year, mileage, condition, price, status, qr_code) VALUES
                (dealer_record.id, 'Mercedes-Benz', 'C-Class', 2023, 8000, 'Usado', 4500000.00, 'disponible', 'QR_AE_001'),
                (dealer_record.id, 'BMW', '330i', 2022, 15000, 'Usado', 4200000.00, 'disponible', 'QR_AE_002'),
                (dealer_record.id, 'Audi', 'A4', 2024, 1000, 'Nuevo', 4800000.00, 'disponible', 'QR_AE_003'),
                (dealer_record.id, 'Lexus', 'RX 350', 2023, 12000, 'Usado', 5200000.00, 'disponible', 'QR_AE_004'),
                (dealer_record.id, 'Porsche', 'Cayenne', 2022, 18000, 'Usado', 6500000.00, 'disponible', 'QR_AE_005');
            
            WHEN 'Vehículos del Norte' THEN
                INSERT INTO vehicles (dealer_id, brand, model, year, mileage, condition, price, status, qr_code) VALUES
                (dealer_record.id, 'Mitsubishi', 'Outlander', 2023, 14000, 'Usado', 1850000.00, 'disponible', 'QR_VN_001'),
                (dealer_record.id, 'Suzuki', 'Vitara', 2022, 20000, 'Usado', 1450000.00, 'disponible', 'QR_VN_002'),
                (dealer_record.id, 'Volkswagen', 'Tiguan', 2024, 500, 'Nuevo', 2200000.00, 'disponible', 'QR_VN_003'),
                (dealer_record.id, 'Nissan', 'Kicks', 2023, 16000, 'Usado', 1680000.00, 'disponible', 'QR_VN_004'),
                (dealer_record.id, 'Toyota', 'Hilux', 2022, 30000, 'Usado', 2800000.00, 'disponible', 'QR_VN_005');
        END CASE;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Ejecutar la función
SELECT insert_vehicles_for_dealers();

-- Eliminar la función temporal
DROP FUNCTION insert_vehicles_for_dealers();

-- =====================================
-- IMÁGENES DE VEHÍCULOS
-- =====================================

INSERT INTO vehicle_images (vehicle_id, image_url, is_primary)
SELECT 
    v.id,
    'https://example.com/images/' || LOWER(v.brand) || '-' || LOWER(v.model) || '-' || img.num || '.jpg',
    img.num = 1
FROM vehicles v
CROSS JOIN (SELECT generate_series(1, 3) as num) img
WHERE v.id IN (SELECT id FROM vehicles LIMIT 25);

-- =====================================
-- COTIZACIONES DE SEGURO
-- =====================================

-- Cotizaciones para algunos vehículos (primeros 3 de cada tipo de precio)
INSERT INTO insurance_quotes (vehicle_id, insurance_company_id, coverage_type, annual_premium, monthly_premium, is_active)
SELECT 
    v.id,
    s.id,
    'Full Coverage',
    CASE 
        WHEN v.price < 2000000 THEN 48000.00 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 3000
        WHEN v.price < 4000000 THEN 72000.00 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 4000
        ELSE 95000.00 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 5000
    END,
    CASE 
        WHEN v.price < 2000000 THEN 4000.00 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 250
        WHEN v.price < 4000000 THEN 6000.00 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 333
        ELSE 7916.67 + (ROW_NUMBER() OVER (PARTITION BY v.id) - 1) * 416
    END,
    true
FROM (SELECT id, price FROM vehicles ORDER BY price LIMIT 7) v
CROSS JOIN (SELECT id FROM insurance_companies LIMIT 3) s;

-- =====================================
-- CONFIGURACIÓN DE COMISIONES
-- =====================================

INSERT INTO commission_config (sale_type, commission_percentage, is_active)
VALUES 
('financiamiento', 3.50, true),
('efectivo', 2.00, true),
('transferencia', 2.50, true);

-- =====================================
-- ESTADÍSTICAS Y ACTIVIDADES INICIALES
-- =====================================

-- Actualizar contadores de vistas para algunos vehículos
UPDATE vehicles SET views_count = 150, scans_count = 25 WHERE id IN (SELECT id FROM vehicles WHERE brand = 'Toyota' LIMIT 1);
UPDATE vehicles SET views_count = 200, scans_count = 35 WHERE id IN (SELECT id FROM vehicles WHERE brand = 'Honda' LIMIT 1);
UPDATE vehicles SET views_count = 175, scans_count = 30 WHERE id IN (SELECT id FROM vehicles WHERE brand = 'Ford' LIMIT 1);
UPDATE vehicles SET views_count = 300, scans_count = 50 WHERE id IN (SELECT id FROM vehicles WHERE brand = 'Mercedes-Benz' LIMIT 1);

-- Registrar algunas actividades de vehículos
INSERT INTO vehicle_activities (vehicle_id, activity_type, user_id, metadata)
SELECT 
    v.id,
    act.activity_type,
    CASE 
        WHEN act.activity_type = 'inquiry' THEN (SELECT id FROM users WHERE role = 'cliente' LIMIT 1)
        ELSE NULL
    END,
    act.metadata::jsonb
FROM (SELECT id FROM vehicles LIMIT 3) v
CROSS JOIN (
    VALUES 
        ('view', '{"source": "qr_scan", "location": "feria"}'),
        ('inquiry', '{"interested_in": "financing"}'),
        ('test_drive', '{"duration": "30 minutes", "feedback": "excellent"}')
) AS act(activity_type, metadata)
LIMIT 9;

-- =====================================
-- NOTIFICACIONES DE BIENVENIDA
-- =====================================

INSERT INTO notifications (user_id, title, message, type, is_read)
SELECT 
    id,
    'Bienvenido a Feria de Vehículos',
    CASE role
        WHEN 'dealer' THEN 'Su cuenta de concesionario ha sido activada exitosamente.'
        WHEN 'aseguradora' THEN 'Su cuenta de aseguradora ha sido activada exitosamente.'
        WHEN 'financiera' THEN 'Su cuenta de financiera ha sido activada exitosamente.'
        WHEN 'tasador' THEN 'Su cuenta de tasador ha sido activada exitosamente.'
        WHEN 'gps' THEN 'Su cuenta de proveedor GPS ha sido activada exitosamente.'
        WHEN 'cliente' THEN 'Bienvenido a Feria de Vehículos. ¡Encuentre su vehículo ideal!'
        ELSE 'Bienvenido a Feria de Vehículos.'
    END,
    'welcome',
    false
FROM users
WHERE role != 'admin'
LIMIT 15;

-- =====================================
-- VERIFICACIÓN DE DATOS INSERTADOS
-- =====================================

-- Consulta para verificar los totales
SELECT 'RESUMEN DE DATOS INSERTADOS:' as info;
SELECT '=============================' as separador;
SELECT 'Usuarios: ' || COUNT(*) as total FROM users;
SELECT 'Dealers: ' || COUNT(*) as total FROM dealers;
SELECT 'Vehículos: ' || COUNT(*) as total FROM vehicles;
SELECT 'Aseguradoras: ' || COUNT(*) as total FROM insurance_companies;
SELECT 'Financieras: ' || COUNT(*) as total FROM finance_companies;
SELECT 'Tasadores: ' || COUNT(*) as total FROM appraisers;
SELECT 'Proveedores GPS: ' || COUNT(*) as total FROM gps_providers;
SELECT 'Clientes: ' || COUNT(*) as total FROM clients;
SELECT 'Cotizaciones Seguro: ' || COUNT(*) as total FROM insurance_quotes;
SELECT 'Imágenes Vehículos: ' || COUNT(*) as total FROM vehicle_images;
SELECT 'Actividades: ' || COUNT(*) as total FROM vehicle_activities;
SELECT 'Notificaciones: ' || COUNT(*) as total FROM notifications;
