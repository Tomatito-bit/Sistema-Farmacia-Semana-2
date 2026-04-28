CREATE TABLE inventario (
id SERIAL PRIMARY KEY,
codigo VARCHAR(50),
nombre VARCHAR(100),
precio NUMERIC,
lote VARCHAR(50),
caducidad DATE,
cantidad INTEGER
);