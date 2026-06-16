import { database } from "./database.js";
import { FoodRepository } from "./foodRepository.js";

const foodRep = new FoodRepository(database);

export async function getAllCategorias(request, response) {
    try {
        const result = await foodRep.getAllCategorias();
        response.json(result);
    } catch (error) {
        response.status(500).json({ error: "Erro ao buscar categorias" });
    }
}

export async function getPratos(request, response) {
    try {
        const categoriaId = request.query.categoriaId; 
        const result = await foodRep.getPratos(categoriaId);
        response.json(result);
    } catch (error) {
        response.status(500).json({ error: "Erro ao buscar pratos" });
    }
}

export async function register(request, response) {
    try {
        const data = request.body;
        
        const userExists = await foodRep.getUsuarioByEmail(data.email);
        if (userExists) {
            return response.status(400).json({ error: "Este e-mail já está cadastrado" });
        }

        const result = await foodRep.insertUsuario(data);

        if (result && result.error) {
            return response.status(500).json({ error: "Não deu certo o cadastro" });
        }

        response.status(201).json({ message: "Insert Successfully" });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no servidor" });
    }
}

export async function login(request, response) {
    try {
        const { email, senha } = request.body;
        const result = await foodRep.getUsuarioByEmail(email);

        if (!result || result.senha !== senha) {
            return response.status(401).json({ error: "E-mail ou senha incorretos" });
        }

        response.status(200).json({
            id: result.id,
            nome: result.nome,
            email: result.email
        });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no servidor" });
    }
}

export async function checkout(request, response) {
    try {
        const { usuarioId, itens, total, formaPagamento } = request.body; 

        if (!usuarioId || !itens || itens.length === 0) {
            return response.status(400).json({ error: "Carrinho vazio ou pedido inválido" });
        }

        const pedidoResult = await foodRep.insertPedido({ usuarioId, total, formaPagamento });
        
        if (pedidoResult && pedidoResult.error) {
            return response.status(500).json({ error: "Erro ao criar o pedido" });
        }

        const novoPedidoId = pedidoResult.id;

        for (const item of itens) {
            await foodRep.insertItemPedido({
                pedidoId: novoPedidoId,
                pratoId: item.pratoId,
                quantidade: item.quantidade,
                precoUnitario: item.precoUnitario
            });
        }

        response.status(201).json({ message: "Pedido realizado com sucesso!" });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no checkout" });
    }
}

export async function getOrderHistory(request, response) {
    try {
        const usuarioId = request.params.usuarioId;
        const rawRows = await foodRep.getOrdersByUsuario(usuarioId);
        const pedidosAgrupados = {};

        rawRows.forEach(row => {
            if (!pedidosAgrupados[row.pedido_id]) {
                pedidosAgrupados[row.pedido_id] = {
                    id: row.pedido_id,
                    status: row.status,
                    total: row.total,
                    criado_em: row.criado_em,
                    forma_pagamento: row.forma_pagamento,
                    itens: []
                };
            }
            pedidosAgrupados[row.pedido_id].itens.push({
                nome: row.prato_nome,
                quantidade: row.quantidade,
                preco_unitario: row.preco_unitario
            });
        });

        response.json(Object.values(pedidosAgrupados));
    } catch (error) {
        response.status(500).json({ error: "Erro ao carregar histórico" });
    }
}

export async function getAvaliacoesPrato(request, response) {
    try {
        const pratoId = request.params.pratoId;
        const avaliacoes = await foodRep.getAvaliacoesByPrato(pratoId);
        
        let media_nota = 0;
        if (avaliacoes.length > 0) {
            const soma = avaliacoes.reduce((acc, curr) => acc + curr.nota, 0);
            media_nota = soma / avaliacoes.length;
        }

        response.json({
            media_nota: media_nota,
            avaliacoes: avaliacoes
        });
    } catch (error) {
        response.status(500).json({ error: "Erro ao buscar avaliações" });
    }
}

export async function postAvaliacaoPrato(request, response) {
    try {
        const pratoId = request.params.pratoId;
        const { usuarioId, nota, comentario } = request.body;

        if (!usuarioId || !nota) {
            return response.status(400).json({ error: "Dados incompletos para avaliação." });
        }

        const result = await foodRep.insertAvaliacao({ pratoId, usuarioId, nota, comentario });
        
        if (result && result.error) {
            return response.status(500).json({ error: "Erro ao salvar no banco." });
        }

        response.status(201).json({ message: "Avaliação registrada com sucesso!" });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no servidor." });
    }
}


export async function cancelOrder(request, response) {
    try {
        const pedidoId = request.params.pedidoId;
        const result = await foodRep.updatePedidoStatus(pedidoId, "Cancelado");
        
        if (result && result.error) {
            return response.status(500).json({ error: "Erro ao atualizar status do pedido" });
        }
        response.json({ message: "Pedido cancelado com sucesso" });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no servidor ao cancelar" });
    }
}


export async function deleteComment(request, response) {
    try {
        const avaliacaoId = request.params.avaliacaoId;
        const result = await foodRep.deleteAvaliacao(avaliacaoId);
        
        if (result && result.error) {
            return response.status(500).json({ error: "Erro ao excluir avaliação do banco" });
        }
        response.json({ message: "Comentário removido com sucesso" });
    } catch (error) {
        response.status(500).json({ error: "Erro interno no servidor ao excluir comentário" });
    }
}
