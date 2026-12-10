/* 
   script.js
   =========
   Lógica interativa do site da MF Freios.
   - Detecção do Sistema Operacional.
   - Carregamento assíncrono dos informativos do catálogo.json.
   - Navegação por abas do guia de instalação.
*/

document.addEventListener('DOMContentLoaded', () => {
  // URLs de Referência
  const CONFIG = {
    pwaUrl: './ios.html',
    winUrl: './windows.html',
    pdfUrl: './catalogo_mf_2026.pdf',
    // URL do JSON hospedado no repositório PWA do GitHub Pages
    jsonUrl: 'https://raw.githubusercontent.com/rldonadon/catalogo-mf/main/public/catalogo.json',
    apkUrl: 'https://play.google.com/store/apps/details?id=com.mfsistemas.catalogo'
  };

  initOsDetection();
  initTabNavigation();
  loadBulletins();
  initNavigation();
  injectFloatingWhatsApp();

  /**
   * 1. Detecção Inteligente do Sistema Operacional
   */
  function initOsDetection() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const downloadContainer = document.getElementById('smart-download-container');
    
    let detectedOs = 'windows'; // Fallback padrão
    let btnHtml = '';

    // Detecção
    if (/android/i.test(userAgent)) {
      detectedOs = 'android';
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
      detectedOs = 'ios';
    } else if (/Macintosh|MacIntel|MacPPC|Mac68K/.test(userAgent)) {
      detectedOs = 'mac';
    } else if (/Linux/.test(userAgent)) {
      detectedOs = 'linux';
    }

    // Configuração do botão de acordo com o SO
    switch (detectedOs) {
      case 'android':
        btnHtml = `
          <a href="${CONFIG.apkUrl}" target="_blank" class="btn btn-primary btn-icon">
            <span>🤖 Baixar na Google Play Store</span>
          </a>
        `;
        highlightPlatformCard('card-android');
        activateTab('guide-android');
        break;
      case 'ios':
        btnHtml = `
          <a href="${CONFIG.pwaUrl}" class="btn btn-accent btn-icon">
            <span>🍏 Como instalar no iPhone (iOS)</span>
          </a>
        `;
        highlightPlatformCard('card-ios');
        activateTab('guide-ios');
        break;
      case 'windows':
      default:
        btnHtml = `
          <a href="${CONFIG.winUrl}" class="btn btn-primary btn-icon">
            <span>💻 Instalar no Windows (Desktop)</span>
          </a>
        `;
        highlightPlatformCard('card-windows');
        activateTab('guide-windows');
        break;
    }

    if (downloadContainer) {
      downloadContainer.innerHTML = btnHtml;
    }
  }

  // Destaca o card de plataforma recomendado
  function highlightPlatformCard(cardId) {
    const card = document.getElementById(cardId);
    if (card) {
      card.classList.add('highlight');
    }
  }

  /**
   * 2. Navegação por Abas no Guia de Instalação
   */
  function initTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTabId = btn.getAttribute('data-tab');
        activateTab(targetTabId);
      });
    });
  }

  function activateTab(tabId) {
    // Desativa botões e abas ativos atuais
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    // Ativa botão correspondente
    const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    if (btn) btn.classList.add('active');

    // Ativa painel correspondente
    const pane = document.getElementById(tabId);
    if (pane) pane.classList.add('active');
  }

  /**
   * 3. Busca e Carrega Informativos Técnicos do JSON
   */
  async function loadBulletins() {
    const loadingEl = document.getElementById('bulletins-loading');
    const containerEl = document.getElementById('bulletins-container');
    const errorEl = document.getElementById('bulletins-error');

    try {
      // Faz a requisição ao JSON central do catálogo
      const response = await fetch(CONFIG.jsonUrl);
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      const data = await response.json();
      
      // Verifica se o array 'informativos' existe e tem dados
      if (data && data.informativos && data.informativos.length > 0) {
        renderBulletins(data.informativos, containerEl);
        
        // Exibe o container e oculta o loading
        if (loadingEl) loadingEl.style.display = 'none';
        if (containerEl) containerEl.style.display = 'grid';
      } else {
        // Sem informativos
        showErrorState();
      }
    } catch (error) {
      console.error('Erro ao carregar informativos técnicos:', error);
      showErrorState();
    }

    function showErrorState() {
      if (loadingEl) loadingEl.style.display = 'none';
      if (errorEl) errorEl.style.display = 'block';
    }
  }

  // Renderiza a lista de cards de informativos
  function renderBulletins(bulletinsList, container) {
    container.innerHTML = '';
    
    // Limita a exibição dos informativos aos últimos 4 mais recentes
    const limit = 4;
    const itemsToRender = bulletinsList.slice(0, limit);

    itemsToRender.forEach(bulletin => {
      // Criação dos elementos
      const card = document.createElement('div');
      card.className = 'card bulletin-card';

      // Tratamento de dados ausentes ou vazios
      const number = bulletin.numero || 'S/N';
      const dateStr = bulletin.data || 'Recente';
      const title = bulletin.titulo || 'Boletim Informativo Técnico';
      const content = bulletin.texto || '';

      // Monta estrutura interna do card
      card.innerHTML = `
        <div class="bulletin-meta">
          <span class="bulletin-badge">Informativo Nº ${number}</span>
          <span class="bulletin-date">📅 ${dateStr}</span>
        </div>
        <h3 class="bulletin-title">${title}</h3>
        <p class="bulletin-body">${content}</p>
      `;

      container.appendChild(card);
    });
  }

  /**
   * 4. Lógica do Carrossel de Banners
   */
  initBannersCarousel();

  function initBannersCarousel() {
    const container = document.getElementById('carousel-container');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const indicators = document.querySelectorAll('.carousel-indicators .indicator');
    
    if (!container) return;
    
    const slides = container.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    let currentIndex = 0;
    const slideCount = slides.length;
    let autoPlayTimer;
    
    // Configura o slide inicial ativo
    slides[0].classList.add('active');
    
    function updateCarousel(index) {
      // Ajusta o índice circularmente
      if (index >= slideCount) currentIndex = 0;
      else if (index < 0) currentIndex = slideCount - 1;
      else currentIndex = index;
      
      // Desloca o contêiner
      container.style.transform = `translateX(-${currentIndex * 100}%)`;
      
      // Atualiza os indicadores e classes
      slides.forEach((slide, i) => {
        if (i === currentIndex) slide.classList.add('active');
        else slide.classList.remove('active');
      });
      
      indicators.forEach((ind, i) => {
        if (i === currentIndex) ind.classList.add('active');
        else ind.classList.remove('active');
      });

      // Anima a barra de progresso do carrossel
      const fill = document.getElementById('carousel-progress-fill');
      if (fill) {
        fill.classList.remove('animating');
        void fill.offsetWidth; // Força reflow
        fill.classList.add('animating');
      }
    }
    
    function nextSlide() {
      updateCarousel(currentIndex + 1);
    }
    
    function prevSlide() {
      updateCarousel(currentIndex - 1);
    }
    
    // Controles
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
      });
    }
    
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
      });
    }
    
    // Indicadores clicáveis
    indicators.forEach((ind, i) => {
      ind.addEventListener('click', () => {
        updateCarousel(i);
        resetAutoPlay();
      });
    });
    
    // AutoPlay com reset ao interagir
    function startAutoPlay() {
      autoPlayTimer = setInterval(nextSlide, 5000);
    }
    
    function resetAutoPlay() {
      clearInterval(autoPlayTimer);
      startAutoPlay();
    }
    
    startAutoPlay();
  }

  /**
   * 5. Lógica de Navegação Responsiva (Hambúrguer e Dropdowns Mobile)
   */
  function initNavigation() {
    const hamburgerBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    // Criar e injetar o menu-overlay se ele não existir
    let overlay = document.querySelector('.menu-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'menu-overlay';
      document.body.appendChild(overlay);
    }
    
    if (hamburgerBtn && navMenu && overlay) {
      // Toggle Menu Lateral
      hamburgerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hamburgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        overlay.classList.toggle('active');
        
        // Impede scroll do body com menu aberto
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
      });
      
      // Fechar ao clicar no overlay
      overlay.addEventListener('click', () => {
        closeMenu();
      });
      
      // Fechar ao clicar em links comuns (que não abrem dropdown)
      const commonLinks = document.querySelectorAll('.nav-link:not(.dropdown-toggle), .dropdown-menu a');
      commonLinks.forEach(link => {
        link.addEventListener('click', () => {
          closeMenu();
        });
      });
    }
    
    function closeMenu() {
      if (hamburgerBtn) hamburgerBtn.classList.remove('active');
      if (navMenu) navMenu.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
    
    // Lógica para Dropdowns no Mobile
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        // Apenas aplica comportamento accordion em dispositivos móveis
        if (window.innerWidth <= 992) {
          e.preventDefault(); // Impede navegar diretamente no clique principal no celular
          const parent = toggle.parentElement;
          
          // Se já está ativo, desativa
          if (parent.classList.contains('active')) {
            parent.classList.remove('active');
          } else {
            // Desativa outros dropdowns abertos antes
            document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('active'));
            parent.classList.add('active');
          }
        }
      });
    });
  }

  /**
   * 6. Injeção Dinâmica do Botão do WhatsApp Flutuante com Dica (Tooltip)
   */
  function injectFloatingWhatsApp() {
    const waWrapper = document.createElement('div');
    waWrapper.className = 'whatsapp-float-wrapper';
    
    waWrapper.innerHTML = `
      <div class="whatsapp-tooltip">Olá! Fale conosco no WhatsApp 💬</div>
      <a href="https://wa.me/5516997310205" target="_blank" class="whatsapp-btn" aria-label="Fale conosco no WhatsApp">
        <svg viewBox="0 0 24 24" class="whatsapp-icon-svg" fill="#fff" xmlns="http://www.w3.org/2000/svg">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.59 1.98 14.117.95 11.5.95c-5.439 0-9.863 4.371-9.867 9.802 0 1.63.454 3.21 1.316 4.621L1.97 21.06l6.096-1.597-.107-.106zM17.91 14.5c-.326-.163-1.93-.953-2.229-1.062-.299-.11-.517-.163-.734.163-.217.327-.842 1.062-1.032 1.28-.19.218-.38.245-.706.082-1.127-.564-2.203-1.344-3.08-2.227-.775-.777-1.45-1.745-1.92-2.812-.326-.544-.035-.838.236-1.11.245-.245.543-.635.815-.953.109-.136.217-.272.326-.408.109-.136.217-.272.326-.408.163-.326.082-.6-.041-.817-.122-.218-.734-1.769-.979-2.367-.24-.578-.48-.5-.734-.513-.218-.01-.462-.01-.706-.01-.245 0-.643.092-.979.467-1.127 1.226-1.769 2.97-1.769 5.093 0 3.326 2.42 6.381 2.756 6.843.336.463 4.763 7.27 11.538 10.187 1.61.693 2.871 1.107 3.856 1.42 1.616.513 3.087.441 4.249.268 1.294-.194 3.0-.693 3.424-1.905.424-1.212.424-2.253.299-2.47-.125-.218-.462-.326-.788-.49z"/>
        </svg>
      </a>
    `;
    
    document.body.appendChild(waWrapper);
    
    // Mostra o balão após 4 segundos e oculta após 12 segundos
    setTimeout(() => {
      waWrapper.classList.add('show-tooltip');
    }, 4000);
    
    setTimeout(() => {
      waWrapper.classList.remove('show-tooltip');
    }, 12000);
    
    const btn = waWrapper.querySelector('.whatsapp-btn');
    
    // Eventos hover para exibir/ocultar balão
    btn.addEventListener('mouseenter', () => {
      waWrapper.classList.add('show-tooltip');
    });
    
    btn.addEventListener('mouseleave', () => {
      waWrapper.classList.remove('show-tooltip');
    });
  }
});
