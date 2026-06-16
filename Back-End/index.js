import express from "express";
import cors from "cors";
import { 
    getAllCategorias, 
    getPratos, 
    register, 
    login, 
    checkout, 
    getOrderHistory,
    getAvaliacoesPrato,
    postAvaliacaoPrato,
    cancelOrder,       
    deleteComment      
} from "./controller.js";

const server = express();
const PORT = 8080;


server.use(cors());
server.use(express.json());


server.get("/categorias", getAllCategorias);
server.get("/pratos", getPratos);
server.get("/pedidos/:usuarioId", getOrderHistory);
server.get("/pratos/:pratoId/avaliacoes", getAvaliacoesPrato);


server.post("/cadastro", register);
server.post("/login", login);
server.post("/pedidos", checkout);
server.post("/pratos/:pratoId/avaliacoes", postAvaliacaoPrato);

server.put("/pedidos/:pedidoId/cancelar", cancelOrder); 
server.delete("/avaliacoes/:avaliacaoId", deleteComment); 

server.listen(PORT, () => console.log("SERVER ON!"));

