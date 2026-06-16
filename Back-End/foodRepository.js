export class FoodRepository {
    constructor(database) {
        this.database = database;
    }

    async getAllCategorias() {
        const sql = "select * from categorias";
        const result = await this.database.query(sql);
        return result.rows;
    }

    async getPratos(categoriaId) {
        let sql = "select * from pratos";
        const params = [];

        if (categoriaId && categoriaId !== "todos") {
            sql += " where categoria_id = $1";
            params.push(categoriaId);
        }

        const result = await this.database.query(sql, params);
        return result.rows;
    }

    async insertUsuario(data) {
        try {
            const sql = "insert into usuarios (nome, email, senha) values ($1, $2, $3) returning id, nome, email";
            const result = await this.database.query(sql, [data.nome, data.email, data.senha]);
            return result.rows[0];
        } catch (error) {
            return { error: error.message };
        }
    }

    async getUsuarioByEmail(email) {
        const sql = "select * from usuarios where email = $1";
        const result = await this.database.query(sql, [email]);
        return result.rows[0]; 
    }

    async insertPedido(data) {
        try {
            const sql = "insert into pedidos (usuario_id, total, forma_pagamento) values ($1, $2, $3) returning id, status, total, criado_em, forma_pagamento";
            const result = await this.database.query(sql, [data.usuarioId, data.total, data.formaPagamento]);
            return result.rows[0]; 
        } catch (error) {
            return { error: error.message };
        }
    }

    async insertItemPedido(data) {
        try {
            const sql = "insert into itens_pedido (pedido_id, prato_id, quantidade, preco_unitario) values ($1, $2, $3, $4)";
            await this.database.query(sql, [
                data.pedidoId,
                data.pratoId,
                data.quantidade,
                data.precoUnitario
            ]);
            return { success: true };
        } catch (error) {
            return { error: error.message };
        }
    }

    async getOrdersByUsuario(usuarioId) {
        const sql = `
            select 
                p.id as pedido_id, p.status, p.total, p.criado_em, p.forma_pagamento,
                ip.quantidade, ip.preco_unitario,
                pr.nome as prato_nome
            from pedidos p
            join itens_pedido ip ON p.id = ip.pedido_id
            join pratos pr ON ip.prato_id = pr.id
            where p.usuario_id = $1
            order by p.criado_em desc
        `;
        const result = await this.database.query(sql, [usuarioId]);
        return result.rows;
    }

    async getAvaliacoesByPrato(pratoId) {
        const sql = `
            select 
                a.id, a.nota, a.comentario, a.criado_em, a.usuario_id,
                u.nome as usuario_nome
            from avaliacoes a
            join usuarios u on a.usuario_id = u.id
            where a.prato_id = $1
            order by a.criado_em desc
        `;
        const result = await this.database.query(sql, [pratoId]);
        return result.rows;
    }

    async insertAvaliacao(data) {
        try {
            const sql = `
                insert into avaliacoes (usuario_id, prato_id, nota, comentario) 
                values ($1, $2, $3, $4) 
                returning id, nota, comentario
            `;
            const result = await this.database.query(sql, [data.usuarioId, data.pratoId, data.nota, data.comentario]);
            return result.rows[0]; 
        } catch (error) {
            return { error: error.message };
        }
    }

    async updatePedidoStatus(pedidoId, status) {
        try {
            const sql = "update pedidos set status = $1 where id = $2 returning id, status";
            const result = await this.database.query(sql, [status, pedidoId]);
            return result.rows[0];
        } catch (error) {
            return { error: error.message };
        }
    }

    async deleteAvaliacao(avaliacaoId) {
        try {
            const sql = "delete from avaliacoes where id = $1";
            await this.database.query(sql, [avaliacaoId]);
            return { success: true };
        } catch (error) {
            return { error: error.message };
        }
    }
}
