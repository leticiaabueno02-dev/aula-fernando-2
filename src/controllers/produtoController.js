const CategoriaModel = require('../models/categoriaModel');
const produtoModel = require('../models/produtoModel');

const produtoController = {
    criarProduto: async (req, res) => {
        try {
            const { codigo, nome, quantidade, preco } = req.body;

            if (!codigo || !nome || quantidade === undefined || preco === undefined) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Todos os campos (codigo, nome, quantidade, preco) são obrigatórios"
                });
            }

            const nomeMaiusculo = String(nome).toUpperCase();
            const qtde = Number(quantidade);
            const valorPreco = Number(preco);
            const valorTotal = qtde * valorPreco;

            const novoProduto = await produtoModel.create({
                data: {
                    codigo,
                    nome: nomeMaiusculo,
                    quantidade: qtde,
                    preco: valorPreco,
                    total: valorTotal,
                }
            });

            return res.status(201).json({
                sucesso: true,
                mensagem: "Produto cadastrado com sucesso!",
                produto: novoProduto
            });
        } catch (error) {
            return res.status(500).json({ sucesso: false, erro: error.message });
        }
    },

    listarProduto: async (req, res) => {
        try {
            const produtos = await produtoModel.findMany();
            return res.json({
                sucesso: true,
                total: produtos.length,
                produtos
            });
        } catch (error) {
            return res.status(500).json({ sucesso: false, erro: error.message });
        }
    },

    listarPorCodigo async (req,res) => {
            try {
                const {codigo} = req.params
                const produto = await produtoModel.findUnique(
                    where: {codigo: Number(codigo)},
                    include: { categoria: true}
                )
            }
            if (!produto){
                return res.status(404).json({
                    sucesso: false,
                    mensagem: "Produto não encontrado"
                })
            }
            catch (error){
                return res.status(500).json({ sucesso: false, erro: error.message})
            }
    },

    listarPorCategoria async (req, res) => {

    },

    listarPorNome async (req,res) => {

    }

    atualizar: async (req, res) => {
        try {
            const codigo = Number(req.params.codigo);
            const { nome, quantidade, preco } = req.body;

            const existente = await produtoModel.findUnique({ where: { codigo } });
            if (!existente) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: `Produto com código ${codigo} não encontrado.`
                });
            }

            const qtde = quantidade !== undefined ? Number(quantidade) : existente.quantidade;
            const valorPreco = preco !== undefined ? Number(preco) : Number(existente.preco);

            if (Number.isNaN(qtde) || Number.isNaN(valorPreco) || qtde < 0 || valorPreco < 0) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: "Quantidade e preço devem ser números maiores ou iguais a zero."
                });
            }

            const nomeFinal = nome !== undefined ? String(nome).toUpperCase() : existente.nome;

            const produtoAtualizado = await produtoModel.update({
                where: { codigo },
                data: {
                    nome: nomeFinal,
                    quantidade: qtde,
                    preco: valorPreco,
                    total: qtde * valorPreco
                }
            });

            return res.status(200).json({
                sucesso: true,
                mensagem: "Produto atualizado com sucesso!",
                produto: produtoAtualizado
            });
        } catch (error) {
            return res.status(500).json({ sucesso: false, error: error.message });
        }
    },

    deletarProduto: async (req, res) => {
        try {
            const codigo = Number(req.params.codigo);

            const existente = await produtoModel.findUnique({ where: { codigo } });
            if (!existente) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: `Produto com código ${codigo} não encontrado.`
                });
            }

            await produtoModel.delete({ where: { codigo } });

            return res.status(200).json({
                sucesso: true,
                mensagem: "Produto excluído com sucesso!",
                produto: existente
            });
        } catch (error) {
            return res.status(500).json({ sucesso: false, error: error.message });
        }
    }
};

module.exports = produtoController;