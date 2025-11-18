CREATE TABLE IF NOT EXISTS vendas (
    id SERIAL PRIMARY KEY,
    data_venda TIMESTAMP NOT NULL DEFAULT NOW(),
    categoria VARCHAR(50) NOT NULL,
    valor NUMERIC(10,2) NOT NULL,
    ativa BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO vendas (categoria, valor, ativa) VALUES
('Alimentos', 120.50, true),
('Alimentos', 80.00, true),
('Eletrônicos', 950.99, true),
('Eletrônicos', 450.00, true),
('Vestuário', 75.20, true),
('Vestuário', 150.00, true),
('Esportes', 300.00, true),
('Esportes', 220.00, false),
('Livros', 45.90, true),
('Livros', 60.00, true),
('Alimentos', 200.00, false),
('Eletrônicos', 1500.00, true),
('Vestuário', 95.00, true),
('Escritório', 40.00, true),
('Escritório', 90.00, true),
('Livros', 39.90, false),
('Esportes', 600.00, true),
('Alimentos', 50.00, true),
('Eletrônicos', 250.00, false),
('Vestuário', 180.00, true),
('Esportes', 100.00, true),
('Livros', 89.90, true);
