const API_URL = "http://localhost:8080";
let currentUser = null;
let currentCart = [];
let isRegisterMode = false;
let allLoadedProducts = []; 
let currentFontSize = 100; 
let activeModalPratoId = null; 


const CATEGORIA_MAPA = {
    1: { nome: "Entrada", emoji: "🍟" },
    2: { nome: "Prato Principal", emoji: "🍝" },
    3: { nome: "Bebida", emoji: "🥤" },
    4: { nome: "Sobremesa", emoji: "🍰" }
};


const authScreen = document.getElementById("auth-screen");
const appScreen = document.getElementById("app-screen");
const authForm = document.getElementById("auth-form");
const nameGroup = document.getElementById("name-group");
const authTitle = document.getElementById("auth-title");
const btnAuthAction = document.getElementById("btn-auth-action");
const toggleAuth = document.getElementById("toggle-auth");

const btnToggleCart = document.getElementById("btn-toggle-cart");
const btnToggleOrders = document.getElementById("btn-toggle-orders");
const dropdownCart = document.getElementById("dropdown-cart");
const dropdownOrders = document.getElementById("dropdown-orders");
const cartCountBadge = document.getElementById("cart-count-badge");


if (btnToggleCart && dropdownCart) {
    btnToggleCart.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdownCart.classList.toggle("hidden");
        if (dropdownOrders) dropdownOrders.classList.add("hidden");
    });
}

if (btnToggleOrders && dropdownOrders) {
    btnToggleOrders.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdownOrders.classList.toggle("hidden");
        if (dropdownCart) dropdownCart.classList.add("hidden");
    });
}


document.addEventListener("click", () => {
    if (dropdownCart) dropdownCart.classList.add("hidden");
    if (dropdownOrders) dropdownOrders.classList.add("hidden");
});

if (dropdownCart) dropdownCart.addEventListener("click", (e) => e.stopPropagation());
if (dropdownOrders) dropdownOrders.addEventListener("click", (e) => e.stopPropagation());


function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    
    const toast = document.createElement("div");
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.color = "white";
    toast.style.fontWeight = "600";
    toast.style.fontSize = "0.9rem";
    toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
    toast.style.transition = "all 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    
    if (type === "success") {
        toast.style.backgroundColor = "#008b94";
    } else if (type === "error") {
        toast.style.backgroundColor = "#e74c3c";
    } else {
        toast.style.backgroundColor = "#ffb020";
    }
    
    toast.innerText = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateX(0)";
    }, 10);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(50px)";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

if (toggleAuth) {
    toggleAuth.addEventListener("click", () => {
        isRegisterMode = !isRegisterMode;
        if (nameGroup) {
            nameGroup.classList.toggle("hidden", !isRegisterMode);
            const nameInput = document.getElementById("user-name");
            if (nameInput) nameInput.required = isRegisterMode;
        }
        if (authTitle) authTitle.innerText = isRegisterMode ? "Crie sua Conta" : "Entre na sua Conta";
        if (btnAuthAction) btnAuthAction.innerText = isRegisterMode ? "Cadastrar" : "Entrar";
        toggleAuth.innerText = isRegisterMode ? "Conecte-se" : "Cadastre-se";
    });
}

if (authForm) {
    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById("user-email");
        const senhaInput = document.getElementById("user-password");
        const nameInput = document.getElementById("user-name");

        if (!emailInput || !senhaInput) return;

        const email = emailInput.value;
        const senha = senhaInput.value;

        try {
            if (isRegisterMode) {
                const nome = nameInput ? nameInput.value : "";
                
                const res = await fetch(`${API_URL}/cadastro`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nome, email, senha })
                });
                
                if (res.ok) {
                    showToast("Cadastro realizado com sucesso! Faça login.");
                    authForm.reset(); 
                    toggleAuth.click(); 
                } else {
                    const erro = await res.json().catch(() => ({ error: "Erro no cadastro" }));
                    showToast(erro.error || erro.message || "Erro no cadastro", "error");
                }
            } else {
                const res = await fetch(`${API_URL}/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, senha })
                });
                
                if (res.ok) {
                    currentUser = await res.json();
                    const headerName = document.getElementById("header-user-name");
                    if (headerName) {
                        headerName.innerHTML = `Olá, <strong>${currentUser.nome}</strong>`;
                    }
                    if (authScreen) authScreen.classList.add("hidden");
                    if (appScreen) appScreen.classList.remove("hidden");
                    initApp();
                } else {
                    const erro = await res.json().catch(() => ({ error: "E-mail ou senha incorretos." }));
                    showToast(erro.error || erro.message || "E-mail ou senha incorretos.", "error");
                }
            }
        } catch (err) {
            console.error(err);
            showToast("Erro ao se conectar ao servidor.", "error");
        }
    });
}


const btnLogout = document.getElementById("btn-logout");
if (btnLogout) {
    btnLogout.addEventListener("click", () => {
        currentUser = null;
        currentCart = [];
        updateCartUI();
        if (appScreen) appScreen.classList.add("hidden");
        if (authScreen) authScreen.classList.remove("hidden");
        if (authForm) authForm.reset();
    });
}

const btnTheme = document.getElementById("btn-theme-toggle");
if (btnTheme) {
    btnTheme.addEventListener("click", () => {
        document.body.classList.toggle("dark-theme");
        const icon = document.querySelector("#btn-theme-toggle i");
        if (icon) {
            icon.classList.toggle("fa-moon");
            icon.classList.toggle("fa-sun");
        }
    });
}

const btnInc = document.getElementById("btn-font-increase");
if (btnInc) {
    btnInc.addEventListener("click", () => {
        if (currentFontSize < 140) {
            currentFontSize += 10;
            document.body.style.fontSize = `${currentFontSize}%`;
        }
    });
}

const btnDec = document.getElementById("btn-font-decrease");
if (btnDec) {
    btnDec.addEventListener("click", () => {
        if (currentFontSize > 80) {
            currentFontSize -= 10;
            document.body.style.fontSize = `${currentFontSize}%`;
        }
    });
}

const supportSection = document.getElementById("support-section");
const btnSupport = document.getElementById("btn-toggle-support");
if (btnSupport) {
    btnSupport.addEventListener("click", () => {
        if (supportSection) supportSection.classList.toggle("hidden");
    });
}

const btnCloseSup = document.getElementById("btn-close-support");
if (btnCloseSup) {
    btnCloseSup.addEventListener("click", () => {
        if (supportSection) supportSection.classList.add("hidden");
    });
}

async function initApp() {
    await loadCategories();
    await loadProducts("todos");
    await loadRecommendations();
    await loadOrderHistory();
}

async function loadCategories() {
    try {
        const res = await fetch(`${API_URL}/categorias`);
        const categories = await res.json();
        const container = document.getElementById("categories-list");
        
        container.innerHTML = `<button class="category-card active" data-category="todos">
            <span class="category-icon">🍽️</span><span class="category-name">Todos</span>
        </button>`;

        categories.forEach(cat => {
            const detalhe = CATEGORIA_MAPA[cat.id] || { emoji: "🍲", nome: cat.nome };
            const btn = document.createElement("button");
            btn.className = "category-card";
            btn.dataset.category = cat.id;
            btn.innerHTML = `<span class="category-icon">${detalhe.emoji}</span>
                             <span class="category-name">${cat.nome}</span>`;
            container.appendChild(btn);
        });

        document.querySelectorAll(".category-card").forEach(card => {
            card.addEventListener("click", function() {
                document.querySelectorAll(".category-card").forEach(c => c.classList.remove("active"));
                this.classList.add("active");
                const catId = this.dataset.category;
                document.getElementById("category-selected").innerText = this.querySelector(".category-name").innerText;
                loadProducts(catId);
            });
        });
    } catch (err) {
        console.error("Erro ao carregar categorias:", err);
    }
}

function formatPrice(priceValue) {
    if (priceValue === undefined || priceValue === null) return "0,00";
    const parsed = parseFloat(priceValue);
    return isNaN(parsed) ? "0,00" : parsed.toFixed(2).replace('.', ',');
}

async function loadProducts(categoryFilter) {
    try {
        const res = await fetch(`${API_URL}/pratos`);
        const pratosRecebidos = await res.json(); 
        allLoadedProducts = pratosRecebidos; 
        
        document.getElementById("search-food").value = ""; 

        const shelfEntrada = document.getElementById("products-list-entrada");
        const shelfPrato = document.getElementById("products-list-prato");
        const shelfBebida = document.getElementById("products-list-bebida");
        const shelfSobremesa = document.getElementById("products-list-sobremesa");

        const wrapEntrada = document.getElementById("section-entrada-wrapper");
        const wrapPrato = document.getElementById("section-prato-wrapper");
        const wrapBebida = document.getElementById("section-bebida-wrapper");
        const wrapSobremesa = document.getElementById("section-sobremesa-wrapper");

        const filtroNormalizado = categoryFilter === "todos" ? "todos" : String(categoryFilter).trim();

        if (filtroNormalizado === "todos") {
            wrapEntrada.classList.remove("hidden");
            wrapPrato.classList.remove("hidden");
            wrapBebida.classList.remove("hidden");
            wrapSobremesa.classList.remove("hidden");

            if(shelfEntrada) shelfEntrada.className = "products-horizontal-shelf";
            if(shelfPrato) shelfPrato.className = "products-horizontal-shelf";
            if(shelfBebida) shelfBebida.className = "products-horizontal-shelf";
            if(shelfSobremesa) shelfSobremesa.className = "products-horizontal-shelf";

            const entradas = pratosRecebidos.filter(p => Number(p.categoria_id) === 1).slice(0, 9);
            const pratos = pratosRecebidos.filter(p => Number(p.categoria_id) === 2).slice(0, 9);
            const bebidas = pratosRecebidos.filter(p => Number(p.categoria_id) === 3).slice(0, 9);
            const sobremesas = pratosRecebidos.filter(p => Number(p.categoria_id) === 4).slice(0, 9);

            renderProductsGrid(entradas, "products-list-entrada");
            renderProductsGrid(pratos, "products-list-prato");
            renderProductsGrid(bebidas, "products-list-bebida");
            renderProductsGrid(sobremesas, "products-list-sobremesa");
        } else {
            wrapEntrada.classList.toggle("hidden", filtroNormalizado !== "1");
            wrapPrato.classList.toggle("hidden", filtroNormalizado !== "2");
            wrapBebida.classList.toggle("hidden", filtroNormalizado !== "3");
            wrapSobremesa.classList.toggle("hidden", filtroNormalizado !== "4");

            if (filtroNormalizado === "1" && shelfEntrada) shelfEntrada.className = "products-grid-shelf";
            if (filtroNormalizado === "2" && shelfPrato) shelfPrato.className = "products-grid-shelf";
            if (filtroNormalizado === "3" && shelfBebida) shelfBebida.className = "products-grid-shelf";
            if (filtroNormalizado === "4" && shelfSobremesa) shelfSobremesa.className = "products-grid-shelf";

            const filtrados = pratosRecebidos.filter(p => String(p.categoria_id) === filtroNormalizado);

            if (filtroNormalizado === "1") renderProductsGrid(filtrados, "products-list-entrada");
            if (filtroNormalizado === "2") renderProductsGrid(filtrados, "products-list-prato");
            if (filtroNormalizado === "3") renderProductsGrid(filtrados, "products-list-bebida");
            if (filtroNormalizado === "4") renderProductsGrid(filtrados, "products-list-sobremesa");
        }
    } catch (err) {
        console.error("Erro ao carregar pratos categorizados:", err);
    }
}

async function loadRecommendations() {
    try {
        const res = await fetch(`${API_URL}/pratos`);
        const todosPratos = await res.json();
        if (todosPratos.length > 0) {
            const militar = todosPratos.sort(() => 0.5 - Math.random());
            const selecionados = militar.slice(0, 5);
            
            const recList = document.getElementById("recommendations-list");
            if(recList) recList.className = "products-horizontal-shelf";
            
            renderProductsGrid(selecionados, "recommendations-list");
        }
    } catch (err) {
        console.error("Erro nas recomendações:", err);
    }
}
function renderProductsGrid(productsList, targetContainerId) {
    const container = document.getElementById(targetContainerId);
    if (!container) return;
    container.innerHTML = "";

    if (!productsList || productsList.length === 0) {
        container.innerHTML = `<p class="empty-cart" style="padding: 20px; min-width: 250px;">Nenhum item encontrado.</p>`;
        return;
    }

    productsList.forEach(prato => {
        const urlImagem = (!prato.imagem_url || prato.imagem_url === 'https://unsplash.com') 
            ? 'https://unsplash.com' 
            : prato.imagem_url;

        const categoriaInfo = CATEGORIA_MAPA[prato.categoria_id] || { nome: "Prato", emoji: "🍲" };

        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-image"><img src="${urlImagem}" alt="${prato.nome}"></div>
            <div class="product-info">
                <span class="product-category-tag">${categoriaInfo.emoji} ${categoriaInfo.nome}</span>
                <h3>${prato.nome}</h3>
                <span class="price">R$ ${formatPrice(prato.preco)}</span>
            </div>`;

        card.addEventListener("click", () => openProductDetailsModal(prato));
        container.appendChild(card);
    });
}

document.getElementById("search-food").addEventListener("input", function(e) {
    const term = e.target.value.toLowerCase().trim();
    
    const wrapEntrada = document.getElementById("section-entrada-wrapper");
    const wrapPrato = document.getElementById("section-prato-wrapper");
    const wrapBebida = document.getElementById("section-bebida-wrapper");
    const wrapSobremesa = document.getElementById("section-sobremesa-wrapper");

    if (term === "") {
        const activeCard = document.querySelector(".category-card.active");
        const currentCat = activeCard ? activeCard.dataset.category : "todos";
        loadProducts(currentCat);
        return;
    }

    wrapEntrada.classList.remove("hidden");
    wrapPrato.classList.remove("hidden");
    wrapBebida.classList.remove("hidden");
    wrapSobremesa.classList.remove("hidden");

    const filtrados = allLoadedProducts.filter(p => 
        p.nome.toLowerCase().includes(term) || (p.descricao && p.descricao.toLowerCase().includes(term))
    );

    renderProductsGrid(filtrados.filter(p => String(p.categoria_id) === "1"), "products-list-entrada");
    renderProductsGrid(filtrados.filter(p => String(p.categoria_id) === "2"), "products-list-prato");
    renderProductsGrid(filtrados.filter(p => String(p.categoria_id) === "3"), "products-list-bebida");
    renderProductsGrid(filtrados.filter(p => String(p.categoria_id) === "4"), "products-list-sobremesa");
});


async function openProductDetailsModal(prato) {
    activeModalPratoId = prato.id; 
    const modal = document.getElementById("product-modal");
    const leftContent = document.getElementById("modal-left-content");
    const actionsContainer = document.getElementById("modal-actions-container");
    const reviewsContainer = document.getElementById("modal-reviews-container");
    
    leftContent.innerHTML = "Carregando dados adicionais...";
    actionsContainer.innerHTML = "";
    reviewsContainer.innerHTML = "";
    modal.classList.remove("hidden");
    
    let reviewsHtml = "";
    let media = "Sem notas";
    
    try {
        const res = await fetch(`${API_URL}/pratos/${prato.id}/avaliacoes`);
        const data = await res.json();
        media = data.media_nota ? parseFloat(data.media_nota).toFixed(1) : "Sem notas";
        
        if (data.avaliacoes && data.avaliacoes.length > 0) {
            data.avaliacoes.forEach(av => {
                const podeDeletar = currentUser && currentUser.id === av.usuario_id;
                const btnDeletar = podeDeletar 
                    ? `<button class="btn-delete-comment" onclick="deleteCommentLogic(${av.id})"><i class="fa-solid fa-trash"></i> Excluir</button>` 
                    : "";

                reviewsHtml += `
                    <div class="review-item" style="border-bottom: 1px solid var(--border-color); padding: 8px 0;"> 
                        <div class="review-user" style="font-size:0.85rem; font-weight:bold; display: flex; justify-content: space-between; align-items: center;">
                            <span>${av.usuario_name || av.usuario_nome} <span style="color:#ffb020;">★ ${av.nota}</span></span>
                            ${btnDeletar}
                        </div> 
                        <div style="color:var(--text-muted); font-style:italic; font-size:0.8rem; margin-top: 2px;">"${av.comentario || 'Sem comentários'}"</div> 
                    </div>`;
            });
        } else {
            reviewsHtml = "<p style='font-size:0.85rem; color:var(--text-muted);'>Nenhuma avaliação feita para este prato.</p>";
        }
    } catch (err) {
        console.error(err);
        reviewsHtml = "<p style='font-size:0.85rem; color:var(--text-muted);'>Erro ao carregar avaliações do servidor.</p>";
    }

    const urlImagem = (!prato.imagem_url || prato.imagem_url === 'https://unsplash.com') 
        ? 'https://unsplash.com' 
        : prato.imagem_url;

    
    leftContent.innerHTML = `
        <div style="text-align: center;">
            <img src="${urlImagem}" alt="${prato.nome}" style="width: 100%; height: 220px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: 12px;">
            <h3 style="font-size: 1.5rem; margin-bottom: 4px; color: var(--text-main); text-align: left;">${prato.nome}</h3> 
            <div style="color:#ffb020; font-weight:bold; margin-bottom:12px; font-size: 1.1rem; text-align: left;">★ ${media}</div>
        </div>
        <div style="margin-top: 12px;">
            <h4 style="margin-bottom: 4px; font-size: 0.95rem; color: var(--text-main);">Descrição do Produto</h4> 
            <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.4;">${prato.descricao || 'Nenhuma descrição fornecida para este item.'}</p> 
        </div>`;

    actionsContainer.innerHTML = `
        <div style="font-weight: bold; color: var(--primary); font-size: 1.6rem; margin-bottom: 16px;">R$ ${formatPrice(prato.preco)}</div>
        
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
            <label for="modal-qty-input" style="font-size: 0.9rem; font-weight: bold;">Quantidade:</label>
            <input type="number" id="modal-qty-input" value="1" min="1" max="20" 
                   style="width: 65px; padding: 6px; border-radius: var(--radius-md); border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); font-weight: bold; text-align: center; outline: none;">
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
            <button id="modal-btn-buy" style="width: 100%; background: #ff4757; color: white; border: none; padding: 12px; border-radius: var(--radius-md); font-weight: bold; font-size: 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                <i class="fa-solid fa-bolt"></i> Comprar Agora
            </button>
            <button id="modal-btn-cart" style="width: 100%; background: var(--primary); color: white; border: none; padding: 12px; border-radius: var(--radius-md); font-weight: bold; font-size: 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                <i class="fa-solid fa-cart-plus"></i> Adicionar ao Carrinho
            </button>
        </div>`;

    reviewsContainer.innerHTML = reviewsHtml;

    
    document.getElementById("modal-btn-cart").addEventListener("click", () => {
        const qtdInput = document.getElementById("modal-qty-input");
        const quantidade = qtdInput ? parseInt(qtdInput.value) || 1 : 1;
        addItemToCartLogic(prato, quantidade);
        showToast(`${quantidade}x ${prato.nome} adicionado ao carrinho!`);
    });

    document.getElementById("modal-btn-buy").addEventListener("click", () => {
        const qtdInput = document.getElementById("modal-qty-input");
        const quantidade = qtdInput ? parseInt(qtdInput.value) || 1 : 1;
        addItemToCartLogic(prato, quantidade); // CORRIGIDO: Vinculada a variável numérica correta
        modal.classList.add("hidden");
        
        if (dropdownCart) dropdownCart.classList.remove("hidden");
        showToast("Itens adicionados! Finalize seu pedido no topo da página.");
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function addItemToCartLogic(prato, quantidade = 1) {
    const pratoId = Number(prato.id);
    const existingItem = currentCart.find(item => item.pratoId === pratoId);
    
    if (existingItem) {
        existingItem.quantidade += quantidade;
    } else {
        currentCart.push({ 
            pratoId, 
            nome: prato.nome, 
            quantidade: quantidade, 
            precoUnitario: parseFloat(prato.preco) 
        });
    }
    updateCartUI();
}


function updateCartUI() {
    const container = document.getElementById("cart-items");
    const summary = document.getElementById("cart-summary");
    const totalSpan = document.getElementById("cart-total");
    

    const totalItens = currentCart.reduce((acc, item) => acc + item.quantidade, 0);
    if (cartCountBadge) {
        cartCountBadge.innerText = totalItens;
        cartCountBadge.classList.toggle("hidden", totalItens === 0);
    }

    if (currentCart.length === 0) {
        container.innerHTML = `<p class="empty-cart">Seu carrinho está vazio.</p>`;
        if (summary) summary.classList.add("hidden");
        return;
    }
    
    container.innerHTML = "";
    let total = 0;
    
    currentCart.forEach(item => {
        const subtotal = item.quantidade * item.precoUnitario;
        total += subtotal;
        const row = document.createElement("div");
        row.className = "cart-item-row";
        row.innerHTML = `<span>${item.quantidade}x ${item.nome}</span> <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>`;
        container.appendChild(row);
    });
    
    if (totalSpan) totalSpan.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
    if (summary) summary.classList.remove("hidden");
}

document.getElementById("btn-finish-order").addEventListener("click", async () => {
    try {
        const total = currentCart.reduce((acc, item) => acc + (item.quantidade * item.precoUnitario), 0);
        const paymentSelect = document.getElementById("payment-method");
        const formaPagamento = paymentSelect ? paymentSelect.value : "Cartão de Crédito";
        
        const itensFormatados = currentCart.map(item => ({
            pratoId: item.pratoId,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario
        }));

        const res = await fetch(`${API_URL}/pedidos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuarioId: currentUser.id,
                itens: itensFormatados, 
                total: total,
                formaPagamento: formaPagamento
            })
        });
        
        if (res.ok) {
            showToast("Pedido enviado com sucesso! Acompanhe no histórico do topo.");
            currentCart = [];
            updateCartUI();
            
           
            await loadOrderHistory();
            if (dropdownOrders) dropdownOrders.classList.remove("hidden");
            if (dropdownCart) dropdownCart.classList.add("hidden");
        } else {
            showToast("Erro ao processar envio do pedido.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Erro na conexão ao finalizar pedido.", "error");
    }
});


async function loadOrderHistory() {
    try {
        const res = await fetch(`${API_URL}/pedidos/${currentUser.id}`);
        const orders = await res.json();
        const container = document.getElementById("orders-list-container");
        if (!container) return;
        
        
        container.innerHTML = "";
        
        if (orders.length === 0) {
            container.innerHTML = `<p class="empty-cart">Nenhum pedido realizado ainda.</p>`;
            return;
        }
        
        orders.forEach(order => {
            const itemBox = document.createElement("div");
            itemBox.className = `order-item ${order.status.toLowerCase() === 'cancelado' ? 'status-cancelado' : ''}`;
            
            let subItensHtml = "";
            if (order.itens && Array.isArray(order.itens)) {
                order.itens.forEach(sub => {
                    subItensHtml += `
                        <div class="sub-item">  
                            <span class="sub-item-qty">${sub.quantidade}x</span>  
                            <span class="sub-item-name">${sub.nome}</span>  
                            <span class="sub-item-price">R$ ${parseFloat(sub.preco_unitario).toFixed(2).replace('.', ',')}</span>  
                        </div>`;
                });
            }

            const dataFormatada = new Date(order.criado_em).toLocaleDateString("pt-BR");
            const fPagto = order.forma_pagamento || "Não informada";
            

            const exibeBotaoCancelar = order.status === "Pendente";
            const btnCancelarHtml = exibeBotaoCancelar 
                ? `<button class="btn-cancel-order" onclick="cancelOrderLogic(${order.id})">Cancelar Compra</button>`
                : "";

            
            itemBox.innerHTML = `
                <div class="order-header">  
                    <span class="order-id">Pedido #&#8203;${order.id}</span>  
                    <span class="order-status ${order.status.toLowerCase() === 'cancelado' ? 'status-cancelado' : ''}">${order.status}</span>  
                </div>  
                <div class="order-items-details">${subItensHtml}</div>  
                <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:8px;">Pagamento: <strong>${fPagto}</strong></div> 
                <div class="order-footer">  
                    <span>${dataFormatada}</span>  
                    <span>Total: <strong>R$ ${parseFloat(order.total).toFixed(2).replace('.', ',')}</strong></span>  
                </div>
                <div style="text-align: right; margin-top: 10px;">${btnCancelarHtml}</div>`;
                
            container.appendChild(itemBox);
        });
    } catch (err) {
        console.error("Erro ao carregar histórico de pedidos:", err);
    }
}


window.cancelOrderLogic = async function(pedidoId) {
    if (!confirm("Tem certeza que deseja cancelar esta compra?")) return;
    try {
        const res = await fetch(`${API_URL}/pedidos/${pedidoId}/cancelar`, {
            method: "PUT"
        });
        if (res.ok) {
            showToast("Pedido cancelado com sucesso!");
            await loadOrderHistory(); 
        } else {
            showToast("Erro ao tentar cancelar o pedido.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Erro de rede ao cancelar pedido.", "error");
    }
};


window.deleteCommentLogic = async function(avaliacaoId) {
    if (!confirm("Deseja mesmo remover sua opinião sobre este prato?")) return;
    try {
        const res = await fetch(`${API_URL}/avaliacoes/${avaliacaoId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            showToast("Avaliação removida!");
            const pratoAtual = allLoadedProducts.find(p => p.id === activeModalPratoId);
            if (pratoAtual) openProductDetailsModal(pratoAtual);
        } else {
            showToast("Não foi possível excluir o comentário.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Erro de rede ao remover comentário.", "error");
    }
};


document.getElementById("review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) {
        showToast("Você precisa estar logado para avaliar.", "error");
        return;
    }
    const nota = document.getElementById("review-rating").value;
    const comentario = document.getElementById("review-comment").value;

    try {
        const res = await fetch(`${API_URL}/pratos/${activeModalPratoId}/avaliacoes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuarioId: currentUser.id,
                nota: Number(nota),
                comentario: comentario
            })
        });

        if (res.ok) {
            showToast("Avaliação enviada com sucesso!");
            document.getElementById("review-comment").value = ""; 
            const pratoAtual = allLoadedProducts.find(p => p.id === activeModalPratoId);
            if (pratoAtual) openProductDetailsModal(pratoAtual);
        } else {
            showToast("Erro ao enviar avaliação.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Erro na conexão ao enviar comentário.", "error");
    }
});

const btnCloseModal = document.getElementById("btn-close-modal");
if (btnCloseModal) {
    btnCloseModal.addEventListener("click", () => {
        const modal = document.getElementById("product-modal");
        if (modal) modal.classList.add("hidden");
        activeModalPratoId = null; 
    });
}

const productModal = document.getElementById("product-modal");
if (productModal) {
    productModal.addEventListener("click", (e) => { 
        if (e.target === productModal) {
            productModal.classList.add("hidden"); 
            activeModalPratoId = null; 
        }
    });
}

document.getElementById("search-food").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        e.preventDefault(); 
        const term = e.target.value.toLowerCase().trim();
        const filtered = allLoadedProducts.filter(p => 
            p.nome.toLowerCase().includes(term) || (p.descricao && p.descricao.toLowerCase().includes(term))
        );
        renderProductsGrid(filtered, "products-list");
    }
});
