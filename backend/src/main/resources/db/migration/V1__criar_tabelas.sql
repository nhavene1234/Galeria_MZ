CREATE TABLE utilizador (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    perfil ENUM('ADMIN','VENDEDOR') NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vendedor (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    utilizador_id BIGINT NOT NULL UNIQUE,
    tipo ENUM('ARTISTA','EMPRESA') NOT NULL,
    nome_publico VARCHAR(150) NOT NULL,
    biografia TEXT,
    cidade VARCHAR(100),
    pais VARCHAR(100) NOT NULL DEFAULT 'Moçambique',
    whatsapp VARCHAR(30) NOT NULL,
    foto_caminho VARCHAR(255),
    estado ENUM('PENDENTE','APROVADO','SUSPENSO') NOT NULL DEFAULT 'PENDENTE',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vendedor_utilizador FOREIGN KEY (utilizador_id) REFERENCES utilizador(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quadro (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vendedor_id BIGINT NOT NULL,
    categoria_id BIGINT,
    titulo VARCHAR(160) NOT NULL,
    descricao TEXT,
    historia TEXT,
    preco DECIMAL(12,2) NOT NULL,
    moeda CHAR(3) NOT NULL DEFAULT 'MZN',
    largura_cm DECIMAL(7,2),
    altura_cm DECIMAL(7,2),
    profundidade_cm DECIMAL(7,2),
    peso_kg DECIMAL(7,2),
    materiais VARCHAR(255),
    tecnica VARCHAR(120),
    ano_criacao SMALLINT,
    video_url VARCHAR(300),
    quantidade_disponivel INT NOT NULL DEFAULT 1,
    estado ENUM('RASCUNHO','PENDENTE','PUBLICADO','ESGOTADO','OCULTO') NOT NULL DEFAULT 'PENDENTE',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_quadro_vendedor FOREIGN KEY (vendedor_id) REFERENCES vendedor(id),
    CONSTRAINT fk_quadro_categoria FOREIGN KEY (categoria_id) REFERENCES categoria(id),
    CONSTRAINT ck_quadro_quantidade CHECK (quantidade_disponivel >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quadro_imagem (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quadro_id BIGINT NOT NULL,
    caminho VARCHAR(255) NOT NULL,
    ordem INT NOT NULL DEFAULT 0,
    principal BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_imagem_quadro FOREIGN KEY (quadro_id) REFERENCES quadro(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pedido (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quadro_id BIGINT NOT NULL,
    quantidade INT NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(12,2) NOT NULL,
    moeda CHAR(3) NOT NULL,
    nome_cliente VARCHAR(150),
    contacto_cliente VARCHAR(100),
    pais_cliente VARCHAR(100),
    estado ENUM('AGUARDA_PAGAMENTO','PAGO','ENVIADO','ENTREGUE','CANCELADO') NOT NULL DEFAULT 'AGUARDA_PAGAMENTO',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pedido_quadro FOREIGN KEY (quadro_id) REFERENCES quadro(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;