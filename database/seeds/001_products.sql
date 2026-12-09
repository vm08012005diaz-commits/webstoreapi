INSERT INTO categories (name, description)
VALUES ('Tecnología', 'Accesorios y artículos tecnológicos')
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (category_id, name, description, price, stock)
SELECT id, 'Audífonos inalámbricos', 'Sonido estéreo y estuche de carga.', 899.00, 20
FROM categories WHERE name = 'Tecnología'
AND NOT EXISTS (SELECT 1 FROM products WHERE name = 'Audífonos inalámbricos');

INSERT INTO products (category_id, name, description, price, stock)
SELECT id, 'Teclado compacto', 'Teclado cómodo para estudio y trabajo.', 725.00, 14
FROM categories WHERE name = 'Tecnología'
AND NOT EXISTS (SELECT 1 FROM products WHERE name = 'Teclado compacto');

INSERT INTO products (category_id, name, description, price, stock)
SELECT id, 'Mouse óptico', 'Diseño ergonómico y conexión USB.', 350.00, 30
FROM categories WHERE name = 'Tecnología'
AND NOT EXISTS (SELECT 1 FROM products WHERE name = 'Mouse óptico');
