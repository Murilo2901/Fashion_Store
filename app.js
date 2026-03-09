const API_URL = 'https://api.escuelajs.co/api/v1';

// Função para alternar o tema entre claro e escuro
function toggleTheme() {
    let temaAtual = document.documentElement.getAttribute('data-theme');
    
    // Se o tema atual for dark, muda pra light. Se não, muda pra dark.
    let novoTema = 'dark';
    if (temaAtual === 'dark') {
        novoTema = 'light';
    }
    
    // Aplica no HTML e salva no localStorage pro usuário não perder a configuração
    document.documentElement.setAttribute('data-theme', novoTema);
    localStorage.setItem('theme', novoTema);
}


// Formata o preço com 2 casas decimais e o "R$"
function formatPrice(price) {
    return 'R$ ' + price.toFixed(2).replace('.', ',');
}

// ==========================================
// PÁGINA INICIAL (INDEX.HTML)
// ==========================================

// Carrega os 3 produtos em destaque na tela inicial
async function loadFeaturedProducts() {
    // Pega o elemento container onde vamos colocar os cards
    const lista = document.querySelector('#featured-list');
    
    // Se não achou a lista, a gente não tá na index.html, então para a execução (early return)
    if (!lista) return;

    try {
        // Bate na API já pedindo só os 3 primeiros produtos
        const response = await fetch(API_URL + '/products?offset=0&limit=3');
        const produtos = await response.json();
        
        // Limpa o HTML (tira aquele aviso falso de "Carregando..." que já tava escrito)
        lista.innerHTML = '';
        
        // Faz um loop básico em cada produto da lista que a API devolveu
        produtos.forEach(function(produto) {
            
            // Pega a primeira imagem do produto direto da API
            let imagem = '';
            if (produto.images && produto.images.length > 0) {
                imagem = produto.images[0];
            }
            
            // Pega o nome da categoria usando if pra não quebrar se vier vazio
            let categoria = 'Sem Categoria';
            if (produto.category && produto.category.name) {
                categoria = produto.category.name;
            }
            
            // Adiciona (concatena) o HTML do card preenchido direto na lista
            lista.innerHTML += `
                <article class="card">
                    <div class="card-img-wrapper">
                        <img src="${imagem}" alt="${produto.title}" class="card-img">
                    </div>
                    <div class="card-content">
                        <span class="card-category">${categoria}</span>
                        <h3 class="card-title">${produto.title}</h3>
                        <div class="card-footer">
                            <span class="card-price">${formatPrice(produto.price)}</span>
                            <!-- Link com o ID na URL para a próxima página ler depois -->
                            <a href="detail.html?id=${produto.id}" class="btn-primary btn-small">Ver Detalhes</a>
                        </div>
                    </div>
                </article>
            `;
        });
        
        } catch (erro) {
        console.log('Oops, deu erro ao buscar os produtos da home:', erro);
        lista.innerHTML = '<p>Oops! Tivemos um erro ao carregar os itens em destaque.</p>';
    }
}

// ==========================================
// CATÁLOGO E FILTRO (MENU.HTML)
// ==========================================

// Preenche a caixinha de seleção (select/dropdown) com as categorias da API
async function loadCategories() {
    // Pega o select lá do HTML onde as opções vão entrar
    const filtro = document.querySelector('#category-filter');
    
    // Se não achou na tela (porque não estamos na página do catálogo), cancela
    if (!filtro) return;

    try {
        const response = await fetch(API_URL + '/categories');
        const categorias = await response.json();
        
        // Pega só as primeiras 5 opções do array pra não ficar uma lista gigante na tela
        let limite = 5;
        
        // Loop clássico para adicionar as tags <option> dentro do HTML
        for (let i = 0; i < limite; i++) {
            if (categorias[i]) {
                // Adiciona lá dentro do filtro a nova opção
                filtro.innerHTML += `<option value="${categorias[i].id}">${categorias[i].name}</option>`;
            }
        }
    } catch (erro) {
        console.log('Eita, deu ruim ao carregar as categorias do menu:', erro);
    }
}

// Inicializa a página de catálogo trazendo os produtos (pode ter categoria ou não)
async function loadAllProducts(idCategoria = '') {
    const listaDeProdutos = document.querySelector('#products-list');
    if (!listaDeProdutos) return;

    try {
        // Começa com a URL que traz 12 produtos no geral
        let url = API_URL + '/products?offset=0&limit=12';
        
        // Mas e se a pessoa escolheu alguma categoria lá no filtro? 
        // A gente ajusta a URL pra pedir pra API trazer só daquela categoria e ignorar o resto
        if (idCategoria !== '') {
            url = API_URL + '/products/?categoryId=' + idCategoria + '&offset=0&limit=12';
        }
        
        const response = await fetch(url);
        const produtos = await response.json();
        
        // Limpa o que já estava na tela antes (pra não misturar com a pesquisa nova)
        listaDeProdutos.innerHTML = '';
        
        // Se a API retornar vazio para essa pesquisa...
        if (produtos.length === 0) {
            listaDeProdutos.innerHTML = '<p style="grid-column: 1 / -1;">Puxa vida, nenhum produto achado para essa categoria!</p>';
            return;
        }

        // Repete aquele mesmo bloco de HTML da index, montando cada um dos 12 cards manuais
        produtos.forEach(function(produto) {
            
            let imagem = '';
            if (produto.images && produto.images.length > 0) {
                imagem = produto.images[0];
            }
            
            let categoria = 'Sem Categoria';
            if (produto.category && produto.category.name) {
                categoria = produto.category.name;
            }
            
            listaDeProdutos.innerHTML += `
                <article class="card">
                    <div class="card-img-wrapper">
                        <img src="${imagem}" alt="${produto.title}" class="card-img">
                    </div>
                    <div class="card-content">
                        <span class="card-category">${categoria}</span>
                        <h3 class="card-title">${produto.title}</h3>
                        <div class="card-footer">
                            <span class="card-price">${formatPrice(produto.price)}</span>
                            <a href="detail.html?id=${produto.id}" class="btn-primary btn-small">Ver Detalhes</a>
                        </div>
                    </div>
                </article>
            `;
        });

    } catch (erro) {
        console.log("Problema severo ao buscar os produtos gerais:", erro);
        listaDeProdutos.innerHTML = '<p style="grid-column: 1 / -1;">Não foi possível carregar o painel da vitrine!</p>';
    }
}

// Essa é a função chamada diretamente pelo <select> no menu.html quando alguém clica
// Exemplo: onchange="filterProducts(this.value)"
function filterProducts(idCategoria) {
    // Basicamente repassamos o recado pro "carregador de tela completo"
    console.log('Filtro alterado para a categoria de ID:', idCategoria);
    loadAllProducts(idCategoria);
}

// ==========================================
// PÁGINA DE DETALHES (DETAIL.HTML)
// ==========================================

// Função que carrega as informações de um único produto na tela detail
async function loadProductDetail() {
    // Pega o espaço no HTML reservado pra colocar as infos do produto
    const container = document.querySelector('#product-detail');
    
    // Se não achou na tela, encerra a função, pois não estamos em "detail.html"
    if (!container) return;
    
    // O pulo do gato: pegar o ID do produto lá da barra de endereço (ex: ?id=15)
    // Usamos um objeto nativo do navegador chamado URLSearchParams pra ler a URL
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const idDoProduto = urlParams.get('id');
    
    // E se o usuário entrou direto em "detail.html" sem passar o id? A gente avisa:
    if (!idDoProduto) {
        container.innerHTML = '<p class="loader">Faltou o ID! Não dá pra buscar o produto sem saber qual é.</p>';
        return;
    }

    try {
        // Agora sim: junta a URL base com "/products/" e o ID que pegamos
        const response = await fetch(API_URL + '/products/' + idDoProduto);
        const produto = await response.json();
        
        // Padrão de segurança: checar os dados que sempre dão BO, tipo array de fotos e categoria
        let imagem = '';
        if (produto.images && produto.images.length > 0) {
            imagem = produto.images[0];
        }
        
        let categoria = 'Sem Categoria';
        if (produto.category && produto.category.name) {
            categoria = produto.category.name;
        }

        // Escreve com uma String multilinhas gigante (Template Literal) jogando as variáveis lá dentro
        container.innerHTML = `
            <img src="${imagem}" alt="${produto.title}" class="detail-img">
            <div class="detail-info">
                <span class="card-category" style="font-size:1rem; margin-bottom:1rem; display:block;">Categoria: ${categoria}</span>
                <h1>${produto.title}</h1>
                <div class="detail-price">${formatPrice(produto.price)}</div>
                <p class="detail-description">${produto.description}</p>
                <!-- Um simples alert já que o carrinho não precisa existir nessa avaliação -->
                <button class="btn-primary" onclick="alert('Na prática, isso salvaria no carrinho, mas nós já avaliamos seu fetch. Parabéns!')">Adicionar ao Carrinho</button>
            </div>
        `;
    } catch (erro) {
        console.log('Puts, erro ao pegar os dados do detalhe:', erro);
        container.innerHTML = '<p class="loader">Nossa, o servidor engasgou ou a peça sumiu do catálogo!</p>';
    }
}
