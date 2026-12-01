ALTER TABLE vendedor ADD COLUMN motivo_bloqueio VARCHAR(300) NULL;

CREATE TABLE pedido_desbloqueio (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vendedor_id BIGINT NOT NULL,
    mensagem VARCHAR(1000) NOT NULL,
    estado ENUM('PENDENTE','RESOLVIDO') NOT NULL DEFAULT 'PENDENTE',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolvido_em TIMESTAMP NULL,
    CONSTRAINT fk_desbloqueio_vendedor FOREIGN KEY (vendedor_id) REFERENCES vendedor(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;