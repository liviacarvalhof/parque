// O firebase-config.js deve inicializar o Firebase App e exportar 'db' (Firestore)
// import { db } from './firebase-config.js'; // Assumindo módulo ES6
// Se não estiver usando módulos, 'db' deve ser global após carregar firebase-config.js

// Dicionário para mapear as chaves do Firestore para ícones do Bootstrap e unidades
const DATA_MAPPING = {
    temperatura: { label: "Temperatura Média", unit: "°C", icon: "bi-thermometer-half" },
    umidade: { label: "Umidade do Ar", unit: "%", icon: "bi-cloud-haze" },
    co2: { label: "Nível de CO2", unit: "ppm", icon: "bi-globe" },
    qualidade_ar: { label: "Qualidade do Ar (AQI)", unit: "", icon: "bi-wind" },
    nivel_agua: { label: "Nível de Água", unit: "m", icon: "bi-water" }
    // Adicione mais campos conforme a estrutura do seu banco
};

/**
 * Função para carregar e exibir os dados ambientais.
 */
async function loadEnvironmentalData() {
    const container = document.getElementById('data-cards-container');
    const loadingMessage = document.getElementById('loading-message');
    const updateButton = document.getElementById('update-button');
    
    // Mostra indicador de carregamento
    if (loadingMessage) {
        loadingMessage.textContent = "Carregando dados...";
        loadingMessage.classList.remove('visually-hidden');
    }
    
    // Desabilita botão de atualização
    updateButton.disabled = true;
    updateButton.setAttribute('aria-busy', 'true');
    updateButton.querySelector('.spinner-border').classList.remove('visually-hidden');

    try {
        // Assume-se que 'db' é o objeto Firestore importado ou global
        if (typeof db === 'undefined') {
            throw new Error("Erro: Objeto 'db' do Firebase não encontrado. Verifique firebase-config.js.");
        }

        // Busca o documento mais recente na coleção 'dados_ambientais'
        // É recomendável ter uma estrutura que busque um único documento com os dados agregados
        const docRef = doc(db, "dados", "leitura_recente"); // Adapte o caminho do seu Firestore
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            let htmlContent = '';
            
            // Itera sobre as chaves mapeadas e cria os cards
            for (const key in DATA_MAPPING) {
                if (data.hasOwnProperty(key)) {
                    const info = DATA_MAPPING[key];
                    const value = data[key];
                    
                    htmlContent += `
                        <div class="col">
                            <div class="card h-100 shadow-sm border-success">
                                <div class="card-body">
                                    <h5 class="card-title text-success"><i class="bi ${info.icon}"></i> ${info.label}</h5>
                                    <p class="card-text display-6">${value} ${info.unit}</p>
                                    <p class="card-text"><small class="text-muted">Última leitura: ${new Date().toLocaleTimeString('pt-BR')}</small></p>
                                </div>
                            </div>
                        </div>
                    `;
                }
            }
            
            container.innerHTML = htmlContent;
        } else {
            container.innerHTML = '<p class="text-center w-100 text-danger">Nenhum dado de monitoramento encontrado no Firestore.</p>';
        }

    } catch (error) {
        console.error("Erro ao carregar dados do Firebase:", error);
        container.innerHTML = '<p class="text-center w-100 text-danger">Erro ao carregar dados. Verifique a configuração do Firebase.</p>';
    } finally {
        // Oculta indicador e re-habilita botão
        if (loadingMessage) {
            loadingMessage.classList.add('visually-hidden');
        }
        updateButton.disabled = false;
        updateButton.setAttribute('aria-busy', 'false');
        updateButton.querySelector('.spinner-border').classList.add('visually-hidden');
    }
}

// Inicializa a carga de dados ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    // É necessário importar as funções do Firebase aqui se estiver usando módulos
    // Para simplificar e evitar erros de importação, chame as funções globais do Firebase
    // Se estiver usando o Bootstrap, o evento 'load' ou 'DOMContentLoaded' é o local certo
    
    // Adiciona o listener para o botão de atualização
    const updateButton = document.getElementById('update-button');
    if (updateButton) {
        updateButton.addEventListener('click', loadEnvironmentalData);
        updateButton.classList.remove('disabled'); // Habilita o botão após carregar
    }

    // Chama a função principal de carregamento de dados
    // NOTA: Se o seu firebase-config for lento, considere carregar os dados
    // após a inicialização garantida do Firebase.
    if (typeof firebase !== 'undefined' && typeof db !== 'undefined') {
        loadEnvironmentalData();
    } else {
        // Tenta carregar mesmo sem garantia completa da inicialização do Firebase
        // Se falhar, o bloco 'catch' do loadEnvironmentalData irá gerenciar.
        loadEnvironmentalData();
    }
});