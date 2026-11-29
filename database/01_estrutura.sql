-- ServiçosJá: estrutura MySQL 8 (sem usuários, senhas ou dados pessoais).
-- Pode ser executado em banco novo. Não apaga tabelas ou registros existentes.
-- IF NOT EXISTS não atualiza tabelas antigas: alterações futuras exigem migrações.
CREATE DATABASE IF NOT EXISTS servicoja
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE servicoja;
SET NAMES utf8mb4;
SET @SERVICOJA_OLD_FK_CHECKS = @@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `avaliacoes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `comentario` varchar(500) DEFAULT NULL,
  `data` datetime(6) NOT NULL,
  `nota` int NOT NULL,
  `avaliado_id` bigint NOT NULL,
  `avaliador_id` bigint NOT NULL,
  `pedido_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK485y6debnupa0v4qsv9urqyv` (`pedido_id`,`avaliador_id`),
  KEY `FKth9f5yxmmpkss90qvmq89ugv7` (`avaliado_id`),
  KEY `FK6opw0vl5u7yn3lss11bb72v3x` (`avaliador_id`),
  CONSTRAINT `FK6opw0vl5u7yn3lss11bb72v3x` FOREIGN KEY (`avaliador_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `FKd9gtdan2246hlmefmjx77pbd8` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`),
  CONSTRAINT `FKth9f5yxmmpkss90qvmq89ugv7` FOREIGN KEY (`avaliado_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `categorias` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK9qte5svl2i6n82lpdyyheoi1h` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `convites_pedido` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `enviado_em` datetime(6) NOT NULL,
  `respondido_em` datetime(6) DEFAULT NULL,
  `status` enum('ACEITO','ENVIADO','EXPIRADO','RECUSADO') NOT NULL,
  `pedido_id` bigint NOT NULL,
  `prestador_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKbfa1ebv1okm0o152chjrqqcgj` (`pedido_id`),
  KEY `FKaaalr4e8oef3gm59l78bsp8xs` (`prestador_id`),
  CONSTRAINT `FKaaalr4e8oef3gm59l78bsp8xs` FOREIGN KEY (`prestador_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `FKbfa1ebv1okm0o152chjrqqcgj` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `disponibilidades` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dia_semana` enum('DOMINGO','QUARTA','QUINTA','SABADO','SEGUNDA','SEXTA','TERCA') NOT NULL,
  `hora_fim` time(6) NOT NULL,
  `hora_inicio` time(6) NOT NULL,
  `prestador_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK732hf079h4xxkwcqhk9l64fh0` (`prestador_id`),
  CONSTRAINT `FK732hf079h4xxkwcqhk9l64fh0` FOREIGN KEY (`prestador_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `enderecos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `cep` varchar(8) DEFAULT NULL,
  `cidade` varchar(255) NOT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  `numero` varchar(255) DEFAULT NULL,
  `rua` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `fotos_pedido` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `url` varchar(500) NOT NULL,
  `pedido_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK2nglv3phrmx4vy6o24u1p3m40` (`pedido_id`),
  CONSTRAINT `FK2nglv3phrmx4vy6o24u1p3m40` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `mensagens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `enviada_em` datetime(6) NOT NULL,
  `texto` varchar(1000) NOT NULL,
  `autor_id` bigint NOT NULL,
  `pedido_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mensagem_pedido` (`pedido_id`,`id`),
  KEY `FKt5m12ws7n9ukylispn5pc69a3` (`autor_id`),
  CONSTRAINT `FKrvf11ecwyuhvnxm9sgtct0m6k` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`),
  CONSTRAINT `FKt5m12ws7n9ukylispn5pc69a3` FOREIGN KEY (`autor_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `pagamentos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `comissao_plataforma` decimal(10,2) DEFAULT NULL,
  `forma` enum('CARTAO_CREDITO','CARTAO_DEBITO','DINHEIRO','PIX') NOT NULL,
  `id_transacao_externo` varchar(255) DEFAULT NULL,
  `status` enum('ESTORNADO','FALHOU','PAGO','PENDENTE') NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `pedido_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK3b1xn222eyxyj30wjieb6eiuk` (`pedido_id`),
  CONSTRAINT `FKb0dh6865y8h4irwdrl4ici3kl` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `pedidos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `criado_em` datetime(6) NOT NULL,
  `data_hora_servico` datetime(6) DEFAULT NULL,
  `descricao` varchar(1000) DEFAULT NULL,
  `modalidade` enum('AGENDADO','ESTA_SEMANA','HOJE') NOT NULL,
  `status` enum('ABERTO','ACEITO','CANCELADO','CONCLUIDO','EM_ANDAMENTO') NOT NULL,
  `urgente` bit(1) NOT NULL,
  `valor_final` decimal(10,2) DEFAULT NULL,
  `valor_proposto` decimal(10,2) DEFAULT NULL,
  `cliente_id` bigint NOT NULL,
  `endereco_id` bigint NOT NULL,
  `prestador_id` bigint DEFAULT NULL,
  `servico_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK6dtctern9votxnaydg7g2uifb` (`cliente_id`),
  KEY `FKekuochlfkprh1dyhpi3nanalj` (`endereco_id`),
  KEY `FKdut2nfbqd162iwsfkjt9s0b7f` (`prestador_id`),
  KEY `FKfk9dxsne08kcn82lvcxey3gb` (`servico_id`),
  CONSTRAINT `FK6dtctern9votxnaydg7g2uifb` FOREIGN KEY (`cliente_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `FKdut2nfbqd162iwsfkjt9s0b7f` FOREIGN KEY (`prestador_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `FKekuochlfkprh1dyhpi3nanalj` FOREIGN KEY (`endereco_id`) REFERENCES `enderecos` (`id`),
  CONSTRAINT `FKfk9dxsne08kcn82lvcxey3gb` FOREIGN KEY (`servico_id`) REFERENCES `servicos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `prestador_servicos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ativo` bit(1) NOT NULL,
  `preco_base` decimal(10,2) DEFAULT NULL,
  `prestador_id` bigint NOT NULL,
  `servico_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKcfsyw65m2q0gdvhq8qlcpjai6` (`prestador_id`,`servico_id`),
  KEY `FKjscvevbkwktnkn1ffa5ywf7ey` (`servico_id`),
  CONSTRAINT `FK9puaenc34xkp5nxy1ncpy8t0q` FOREIGN KEY (`prestador_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `FKjscvevbkwktnkn1ffa5ywf7ey` FOREIGN KEY (`servico_id`) REFERENCES `servicos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `servicos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `descricao` varchar(500) DEFAULT NULL,
  `nome` varchar(255) NOT NULL,
  `categoria_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKjekep8dy296dto42jr0cj5am1` (`categoria_id`),
  CONSTRAINT `FKjekep8dy296dto42jr0cj5am1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `usuarios` (
  `tipo` varchar(20) NOT NULL,
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ativo` bit(1) NOT NULL,
  `cpf` varchar(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `nome` varchar(255) NOT NULL,
  `perfil` enum('ADMIN','CLIENTE','PRESTADOR') NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `telefone` varchar(255) DEFAULT NULL,
  `nota_media` double DEFAULT NULL,
  `raio_atuacao_km` double DEFAULT NULL,
  `endereco_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK2et2smpfrtsohr7w9fe1v8a5e` (`cpf`),
  UNIQUE KEY `UKkfsp0s1tflm1cwlj8idhqsad0` (`email`),
  UNIQUE KEY `UKc7kjs7w63s5xc3icc3yc8f8y1` (`endereco_id`),
  CONSTRAINT `FK6xhgjg1rqryw943qnwe5nujpc` FOREIGN KEY (`endereco_id`) REFERENCES `enderecos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS = @SERVICOJA_OLD_FK_CHECKS;
