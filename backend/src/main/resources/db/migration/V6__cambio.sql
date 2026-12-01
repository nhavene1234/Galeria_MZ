CREATE TABLE taxa_cambio (
    moeda CHAR(3) NOT NULL PRIMARY KEY,
    taxa DECIMAL(20,8) NOT NULL,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE pedido
    ADD COLUMN moeda_cliente CHAR(3) NULL,
    ADD COLUMN taxa_cambio DECIMAL(20,8) NULL,
    ADD COLUMN fator_comissao DECIMAL(10,6) NULL,
    ADD COLUMN fator_cambio DECIMAL(10,6) NULL,
    ADD COLUMN total_mzn DECIMAL(14,2) NULL,
    ADD COLUMN total_cliente DECIMAL(14,2) NULL;