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
    githubImageBaseUrl: 'https://raw.githubusercontent.com/rldonadon/catalogo-mf/main/public/images/produtos/',
    apkUrl: 'https://play.google.com/store/apps/details?id=com.mfsistemas.catalogo'
  };

  initThemeToggle();
  initOsDetection();
  initTabNavigation();
  loadBulletins();
  initBannersCarousel();
  initNavigation();
  injectFloatingWhatsApp();
  initProductSearchAndFilter();
  initProductModalAndQuote();
  initFormValidationAndToast();
  initFileDropzone();
  initRepresentativeUfFilter();
  initFaqAccordion();
  loadBlogPosts();
  initInstitucionalPage();
  initWindowsReleaseFetcher();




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
    const tabButtons = document.querySelectorAll('.tab-btn, .guide-tab-btn');
    
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTabId = btn.getAttribute('data-tab');
        activateTab(targetTabId);
      });
    });
  }

  function activateTab(tabId) {
    if (!tabId) return;
    // Desativa botões e abas ativos atuais
    document.querySelectorAll('.tab-btn, .guide-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane, .guide-content-pane').forEach(p => p.classList.remove('active'));

    // Ativa botão correspondente
    const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"], .guide-tab-btn[data-tab="${tabId}"]`);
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
    if (!container) return;
    container.innerHTML = '';
    
    // Limita a exibição dos informativos aos 6 mais recentes
    const limit = 6;
    const itemsToRender = bulletinsList.slice(0, limit);

    itemsToRender.forEach(bulletin => {
      // Criação dos elementos
      const card = document.createElement('div');
      card.className = 'card bulletin-card';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';

      // Tratamento de dados ausentes ou vazios
      const number = bulletin.numero || 'S/N';
      const dateStr = bulletin.data || 'Recente';
      const title = bulletin.titulo || 'Boletim Informativo Técnico';
      const content = bulletin.texto || bulletin.descricao || '';

      // Constrói a URL do PDF (Raw do GitHub ou URL relativa/abs)
      let pdfUrl = '#';
      if (bulletin.arquivo) {
        if (bulletin.arquivo.startsWith('http')) {
          pdfUrl = bulletin.arquivo;
        } else {
          pdfUrl = `https://raw.githubusercontent.com/rldonadon/catalogo-mf/main/public/${bulletin.arquivo}`;
        }
      }

      const buttonHtml = bulletin.arquivo ? `
        <div style="margin-top: auto; padding-top: 16px;">
          <a href="${pdfUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary btn-block" style="gap: 8px;">
            <span>📄 Baixar / Visualizar PDF (Nº ${number})</span>
          </a>
        </div>
      ` : `
        <div style="margin-top: auto; padding-top: 16px;">
          <a href="./catalogo_mf_2026.pdf" target="_blank" class="btn btn-sm btn-outline btn-block">
            <span>📄 Consultar Catálogo Completo</span>
          </a>
        </div>
      `;

      // Monta estrutura interna do card
      card.innerHTML = `
        <div class="bulletin-meta">
          <span class="bulletin-badge">Informativo Nº ${number}</span>
          <span class="bulletin-date">📅 ${dateStr}</span>
        </div>
        <h3 class="bulletin-title" style="margin-bottom: 8px;">${title}</h3>
        ${content ? `<p class="bulletin-body" style="font-size: 13.5px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px;">${content}</p>` : ''}
        ${buttonHtml}
      `;

      container.appendChild(card);
    });
  }

  /**
   * 4. Lógica do Carrossel de Banners
   */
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
      
      // Deslocamento vertical (De Cima para Baixo)
      container.style.transform = `translateY(-${currentIndex * 100}%)`;
      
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
    
    // AutoPlay com pausa ao passar o mouse (hover)
    const wrapper = container.closest('.carousel-wrapper');
    
    function startAutoPlay() {
      if (!autoPlayTimer) {
        autoPlayTimer = setInterval(nextSlide, 5000);
      }
    }
    
    function pauseAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }
    
    function resetAutoPlay() {
      pauseAutoPlay();
      startAutoPlay();
    }

    if (wrapper) {
      wrapper.addEventListener('mouseenter', pauseAutoPlay);
      wrapper.addEventListener('mouseleave', startAutoPlay);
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

  /**
   * 7. Alternador de Tema (Light / Dark Mode)
   */
  function initThemeToggle() {
    const savedTheme = localStorage.getItem('mf_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    if (!toggleBtns.length) return;

    function updateBtnVisual(theme) {
      toggleBtns.forEach(btn => {
        const iconSpan = btn.querySelector('.theme-icon');
        const iconText = theme === 'dark' ? '☀️' : '🌙';
        const labelText = theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro';

        if (iconSpan) {
          iconSpan.textContent = iconText;
        } else {
          btn.textContent = iconText;
        }

        btn.setAttribute('aria-label', labelText);
        btn.setAttribute('title', labelText);
      });
    }

    updateBtnVisual(savedTheme);

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('mf_theme', newTheme);

        updateBtnVisual(newTheme);
        showToast(newTheme === 'dark' ? 'Modo Escuro ativado 🌙' : 'Modo Claro ativado ☀️', 'info');
      });
    });
  }

  /**
   * 8. Sistema Global de Toast Notifications
   */
  function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 50);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  /**
   * 9. Busca em Tempo Real, Filtros e Carregamento Paginado do Catálogo Arca Style
   */
  async function initProductSearchAndFilter() {
    const searchInput = document.getElementById('product-search-input');
    const filterMontadora = document.getElementById('filter-montadora');
    const filterSistema = document.getElementById('filter-sistema');
    const filterLinha = document.getElementById('filter-linha');
    const segmentCards = document.querySelectorAll('.arca-segment-card, .cat-card-item');
    const productsGrid = document.getElementById('products-list');
    const countEl = document.getElementById('products-count');
    const emptyState = document.getElementById('products-empty');
    const paginationEl = document.getElementById('arca-pagination');

    if (!productsGrid) return;

    let allProducts = [];
    let filteredProducts = [];
    let currentPage = 1;
    const pageSize = 24;
    let selectedSegment = 'todos';

    // Carrega a base catalogo.json
    try {
      const response = await fetch(CONFIG.jsonUrl);
      if (response.ok) {
        const data = await response.json();
        if (data && data.produtos && data.produtos.length > 0) {
          allProducts = data.produtos;
          applyFilters();
        }
      }
    } catch (err) {
      console.warn('Usando catálogo estático fallback:', err);
    }

    function applyFilters() {
      const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const selectedMontadora = filterMontadora ? filterMontadora.value.toLowerCase() : 'todos';
      const selectedSistema = filterSistema ? filterSistema.value.toLowerCase() : 'todos';
      const selectedLinha = filterLinha ? filterLinha.value.toLowerCase() : 'todos';

      filteredProducts = allProducts.filter(prod => {
        const code = (prod.codigo || '').toLowerCase();
        const title = (prod.nome || prod.descricao || '').toLowerCase();
        const desc = (prod.descricao || '').toLowerCase();
        const grupo = (prod.grupo || '').toLowerCase();
        const subgrupo = (prod.subgrupo || '').toLowerCase();
        const appStr = (prod.aplicacao || '').toLowerCase();
        const refStr = (prod.referencia || prod.referencias_busca || '').toLowerCase();
        const searchAttr = `${code} ${title} ${desc} ${appStr} ${refStr} ${grupo} ${subgrupo}`;

        const matchesSearch = !searchTerm || searchAttr.includes(searchTerm);
        const matchesMontadora = selectedMontadora === 'todos' || searchAttr.includes(selectedMontadora);
        const matchesSistema = selectedSistema === 'todos' || searchAttr.includes(selectedSistema) || subgrupo.includes(selectedSistema);
        const matchesLinha = selectedLinha === 'todos' || grupo.includes(selectedLinha) || searchAttr.includes(selectedLinha);
        const matchesSegment = selectedSegment === 'todos' || searchAttr.includes(selectedSegment);

        return matchesSearch && matchesMontadora && matchesSistema && matchesLinha && matchesSegment;
      });

      currentPage = 1;
      renderCurrentPage();
    }

    function renderCurrentPage() {
      productsGrid.innerHTML = '';
      const totalCount = filteredProducts.length;

      if (countEl) {
        countEl.textContent = `Exibindo ${totalCount} produto(s) encontrado(s)`;
      }

      if (emptyState) {
        emptyState.style.display = totalCount === 0 ? 'block' : 'none';
      }

      if (totalCount === 0) {
        if (paginationEl) paginationEl.innerHTML = '';
        return;
      }

      const totalPages = Math.ceil(totalCount / pageSize);
      const startIdx = (currentPage - 1) * pageSize;
      const endIdx = Math.min(startIdx + pageSize, totalCount);
      const pageItems = filteredProducts.slice(startIdx, endIdx);

      pageItems.forEach(prod => {
        const code = prod.codigo || 'MF-0000';
        const title = prod.nome || prod.descricao || 'Componente MF Freios';
        const desc = prod.descricao || 'Componente pneumático automotivo para linha pesada.';
        const grupo = (prod.grupo || 'MF FREIOS').toUpperCase();
        const subgrupo = (prod.subgrupo || '').toUpperCase();
        const appStr = prod.aplicacao || 'Linha Pesada';
        const refStr = prod.referencia || prod.referencias_busca || '';

        const card = document.createElement('div');
        card.className = 'prod-card';

        const codeLower = code.toLowerCase().trim();
        const codeNoHyphen = codeLower.replace(/[^a-z0-9]/g, '');
        
        // Lista de códigos de produtos que possuem fotos locais salvas
        const knownLocalImages = ['mf-1500', 'mf-2013', 'mf-2015', 'mf-2106', 'mf-4167', 'mf-5101'];
        const hasPhoto = knownLocalImages.includes(codeLower) || knownLocalImages.includes(codeNoHyphen) || prod.imagem || prod.foto;

        const imgHtml = hasPhoto ? `
          <div class="prod-img-container">
            <img src="images/produtos/${codeLower}.jpg" alt="${title}" class="prod-card-img" onerror="this.parentNode.innerHTML='<div class=\\'prod-no-img\\'><span class=\\'no-img-icon\\'>⚙️</span><span class=\\'no-img-text\\'>MF FREIOS</span></div>';">
          </div>
        ` : `
          <div class="prod-img-container">
            <div class="prod-no-img">
              <span class="no-img-icon">⚙️</span>
              <span class="no-img-text">MF FREIOS</span>
            </div>
          </div>
        `;

        card.innerHTML = `
          <span class="prod-tag">${grupo}${subgrupo ? ' • ' + subgrupo : ''}</span>
          ${imgHtml}
          <div class="prod-code">Cód. ${code}</div>
          <h3 class="prod-title">${title}</h3>
          ${refStr ? `<div class="prod-ref-badge">Ref. Cruzada: ${refStr.substring(0, 40)}...</div>` : ''}
          <p class="prod-desc">${desc}</p>
          <div class="prod-application">
            <strong>Aplicação:</strong> ${appStr}
          </div>
          <div style="margin-top: auto; padding-top: 14px;">
            <button class="btn btn-sm btn-primary btn-view-product btn-block" data-code="${code}">📄 Ver Ficha Técnica</button>
          </div>
        `;

        productsGrid.appendChild(card);
      });

      renderPaginationControls(totalPages);
      initProductModalAndQuoteWithData(pageItems);
    }

    function renderPaginationControls(totalPages) {
      if (!paginationEl) return;
      if (totalPages <= 1) {
        paginationEl.innerHTML = '';
        return;
      }

      let html = `<button class="arca-page-btn" id="arca-prev-page" ${currentPage === 1 ? 'disabled' : ''}>❮ Anterior</button>`;
      
      const maxButtons = 5;
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, startPage + maxButtons - 1);
      
      if (endPage - startPage < maxButtons - 1) {
        startPage = Math.max(1, endPage - maxButtons + 1);
      }

      for (let p = startPage; p <= endPage; p++) {
        html += `<button class="arca-page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
      }

      html += `<button class="arca-page-btn" id="arca-next-page" ${currentPage === totalPages ? 'disabled' : ''}>Próxima ❯</button>`;
      paginationEl.innerHTML = html;

      paginationEl.querySelectorAll('.arca-page-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentPage = parseInt(btn.dataset.page);
          renderCurrentPage();
          productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      const prevBtn = document.getElementById('arca-prev-page');
      const nextBtn = document.getElementById('arca-next-page');

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (currentPage > 1) {
            currentPage--;
            renderCurrentPage();
            productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (currentPage < totalPages) {
            currentPage++;
            renderCurrentPage();
            productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterMontadora) filterMontadora.addEventListener('change', applyFilters);
    if (filterSistema) filterSistema.addEventListener('change', applyFilters);
    if (filterLinha) filterLinha.addEventListener('change', applyFilters);

    segmentCards.forEach(card => {
      card.addEventListener('click', () => {
        segmentCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        selectedSegment = (card.dataset.segment || 'todos').toLowerCase();
        applyFilters();
      });
    });

    const resetBtn = document.getElementById('reset-search-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (filterMontadora) filterMontadora.value = 'todos';
        if (filterSistema) filterSistema.value = 'todos';
        if (filterLinha) filterLinha.value = 'todos';
        selectedSegment = 'todos';
        segmentCards.forEach(c => c.classList.remove('active'));
        const allCard = document.querySelector('[data-segment="todos"]');
        if (allCard) allCard.classList.add('active');
        applyFilters();
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam && searchInput) {
      searchInput.value = searchParam;
    }
  }

  function initProductModalAndQuoteWithData(pageItems) {
    document.querySelectorAll('.btn-view-product').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const code = btn.dataset.code;
        const item = pageItems.find(p => p.codigo === code);
        if (item) {
          openDetailedModal(item);
        }
      });
    });
  }

  function openDetailedModal(prod) {
    const modal = document.getElementById('product-modal');
    if (!modal) return;

    const modalTitle = document.getElementById('modal-product-title');
    const modalCode = document.getElementById('modal-product-code');
    const modalImg = document.getElementById('modal-product-img');
    const modalDesc = document.getElementById('modal-product-desc');
    const modalWaBtn = document.getElementById('modal-wa-quote-btn');

    const code = prod.codigo || 'MF-0000';
    const title = prod.nome || prod.descricao || 'Produto MF Freios';
    const desc = prod.descricao || 'Componente pneumático automotivo para linha pesada.';
    const appStr = prod.aplicacao || 'Linha Pesada';
    const refStr = prod.referencia || prod.referencias_busca || 'Especificação Sob Consulta';
    const ncm = prod.ncm || '8481.90.90';
    const ean = prod.codigo_barras || 'N/A';

    if (modalTitle) modalTitle.textContent = title;
    if (modalCode) modalCode.textContent = `Código MF: ${code}`;
    if (modalImg) {
      const codeClean = code.toLowerCase().replace(/[^a-z0-9]/g, '');
      modalImg.src = `images/produtos/${codeClean}.jpg`;
      modalImg.onerror = () => { modalImg.src = 'images/logo.png'; };
    }
    if (modalDesc) {
      modalDesc.innerHTML = `
        <p style="margin-bottom: 12px;">${desc}</p>
        <div style="background: var(--bg-secondary); padding: 12px; border-radius: 6px; text-align: left; font-size: 13px; line-height: 1.6; margin-bottom: 16px;">
          <div><strong>🚚 Aplicação:</strong> ${appStr}</div>
          <div><strong>🔄 Conversão Original:</strong> ${refStr}</div>
          <div><strong>📦 NCM:</strong> ${ncm} | <strong>EAN Barcode:</strong> ${ean}</div>
        </div>
      `;
    }

    if (modalWaBtn) {
      const message = encodeURIComponent(`Olá! Gostaria de solicitar cotação para a peça: *${code}* - ${title} (Aplicação: ${appStr})`);
      modalWaBtn.href = `https://wa.me/5516997310205?text=${message}`;
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.site-modal-close');
    const backdrop = modal.querySelector('.site-modal-backdrop');

    function closeModal() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.onclick = closeModal;
    if (backdrop) backdrop.onclick = closeModal;
  }


  /**
   * 10. Modal de Detalhes do Produto e Orçamento
   */
  function initProductModalAndQuote() {
    const modal = document.getElementById('product-modal');
    if (!modal) return;

    const modalBackdrop = modal.querySelector('.site-modal-backdrop');
    const modalClose = modal.querySelector('.site-modal-close');
    const modalTitle = document.getElementById('modal-product-title');
    const modalCode = document.getElementById('modal-product-code');
    const modalImg = document.getElementById('modal-product-img');
    const modalDesc = document.getElementById('modal-product-desc');
    const modalWaBtn = document.getElementById('modal-wa-quote-btn');

    function openModal(card) {
      const title = card.querySelector('.prod-title')?.textContent || 'Produto MF Freios';
      const code = card.querySelector('.prod-code')?.textContent || '';
      const imgSrc = card.querySelector('.prod-card-img')?.src || 'images/logo.png';
      const desc = card.querySelector('.prod-desc')?.textContent || 'Componente técnico de alta precisão para sistemas pneumáticos de freios.';

      if (modalTitle) modalTitle.textContent = title;
      if (modalCode) modalCode.textContent = code ? `Código: ${code}` : '';
      if (modalImg) modalImg.src = imgSrc;
      if (modalDesc) modalDesc.textContent = desc;

      if (modalWaBtn) {
        const message = encodeURIComponent(`Olá! Gostaria de solicitar um orçamento para o produto: ${title} (${code})`);
        modalWaBtn.href = `https://wa.me/5516997310205?text=${message}`;
      }

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.btn-view-product').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = btn.closest('.prod-card');
        if (card) openModal(card);
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  }

  /**
   * 11. Validação de Formulários com Toast
   */
  function initFormValidationAndToast() {
    const forms = document.querySelectorAll('form.js-validate-form');

    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        const requiredInputs = form.querySelectorAll('[required]');

        requiredInputs.forEach(input => {
          if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = '#ef4444';
          } else {
            input.style.borderColor = '';
          }
        });

        if (!isValid) {
          showToast('Por favor, preencha todos os campos obrigatórios.', 'error');
          return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          const originalText = submitBtn.innerHTML;
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Enviando...';

          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            form.reset();
            const previewInfo = form.querySelector('.file-preview-info');
            if (previewInfo) previewInfo.textContent = '';
            showToast('Mensagem/Solicitação enviada com sucesso! Entraremos em contato.', 'success');
            
            const modal = form.closest('.site-modal');
            if (modal) {
              modal.classList.remove('active');
              document.body.style.overflow = '';
            }
          }, 1200);
        }
      });
    });
  }

  /**
   * 12. Upload de Arquivos via Drag & Drop (Trabalhe Conosco)
   */
  function initFileDropzone() {
    const dropzone = document.getElementById('curriculo-dropzone');
    const fileInput = document.getElementById('curriculo-input');
    const previewInfo = document.getElementById('curriculo-preview');

    if (!dropzone || !fileInput) return;

    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        updatePreview(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) {
        updatePreview(fileInput.files[0]);
      }
    });

    function updatePreview(file) {
      if (previewInfo) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        previewInfo.textContent = `📄 Arquivo selecionado: ${file.name} (${sizeMb} MB)`;
        showToast(`Arquivo ${file.name} anexado com sucesso!`, 'success');
      }
    }
  }



  /**
   * 14. Filtro de Representantes Comerciais por Estado (UF)
   */
  function initRepresentativeUfFilter() {
    const ufSelect = document.getElementById('state-selector') || document.getElementById('uf-select-filter');
    const repCards = document.querySelectorAll('.rep-card, .rep-card-new');
    const mapPins = document.querySelectorAll('.map-pin');
    const factoryCard = document.getElementById('factory-card');

    if (!ufSelect && !repCards.length) return;

    function applyUfFilter() {
      const selectedUf = ufSelect ? ufSelect.value.toLowerCase() : 'todos';

      mapPins.forEach(pin => {
        const pinState = (pin.getAttribute('data-state') || '').toLowerCase();
        if (pinState === selectedUf) pin.classList.add('active');
        else pin.classList.remove('active');
      });

      let count = 0;
      repCards.forEach(card => {
        const cardUf = (card.dataset.uf || card.dataset.state || '').toLowerCase();
        const cardText = card.textContent.toLowerCase();

        if (selectedUf === 'todos' || !selectedUf || cardUf.includes(selectedUf) || cardText.includes(`(${selectedUf})`) || cardText.includes(` ${selectedUf} `)) {
          card.style.display = '';
          count++;
        } else {
          card.style.display = 'none';
        }
      });

      if (factoryCard) {
        factoryCard.style.display = (selectedUf === 'outros' || (count === 0 && selectedUf !== 'todos')) ? 'block' : 'none';
      }
    }

    if (ufSelect) ufSelect.addEventListener('change', applyUfFilter);

    mapPins.forEach(pin => {
      pin.addEventListener('click', () => {
        const selectedState = pin.getAttribute('data-state');
        if (ufSelect) ufSelect.value = selectedState;
        applyUfFilter();
      });
    });

    const btnShowAll = document.getElementById('btn-show-all');
    if (btnShowAll) {
      btnShowAll.addEventListener('click', () => {
        if (ufSelect) ufSelect.value = 'todos';
        applyUfFilter();
      });
    }
  }

  /**
   * 15. FAQ Accordion System (Perguntas Frequentes)
   */
  function initFaqAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(q => {
      q.addEventListener('click', () => {
        const parent = q.closest('.faq-item');
        if (parent) {
          parent.classList.toggle('active');
        }
      });
    });
  }

  /**
   * 16. Leitor Dinâmico de Artigos do Blog Técnico (blog_posts.json)
   */
  async function loadBlogPosts() {
    const container = document.querySelector('.articles-list');
    if (!container) return;

    try {
      const response = await fetch('blog_posts.json');
      if (response.ok) {
        const posts = await response.json();
        if (posts && posts.length > 0) {
          renderBlogArticles(posts, container);
        }
      }
    } catch (err) {
      console.warn('Usando artigos estáticos no blog:', err);
    }
  }

  function renderBlogArticles(posts, container) {
    container.innerHTML = '';

    posts.forEach(post => {
      const article = document.createElement('article');
      article.className = 'article-post-card';

      article.innerHTML = `
        <div class="article-image-wrapper">
          <img src="images/logo.png" alt="${post.titulo}" class="article-img" style="object-fit: contain; padding: 20px;">
        </div>
        <div class="article-content">
          <div class="article-meta">
            <span>📅 ${formatarDataBR(post.data)}</span>
            <span>🏷️ ${post.categoria}</span>
            <span>👤 ${post.autor || 'MF Freios'}</span>
          </div>
          <h3 class="article-title">${post.titulo}</h3>
          <p class="article-excerpt">${post.resumo}</p>
          <button class="btn btn-sm btn-outline btn-read-post" data-id="${post.id}">Ler Artigo Técnico Completo ➔</button>
        </div>
      `;

      container.appendChild(article);
    });

    document.querySelectorAll('.btn-read-post').forEach(btn => {
      btn.addEventListener('click', () => {
        const postId = parseInt(btn.dataset.id);
        const post = posts.find(p => p.id === postId);
        if (post) {
          showArticleModal(post);
        }
      });
    });
  }

  function showArticleModal(post) {
    let modal = document.getElementById('blog-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'site-modal';
      modal.id = 'blog-modal';
      modal.innerHTML = `
        <div class="site-modal-backdrop"></div>
        <div class="site-modal-dialog" style="max-width: 680px;">
          <div class="site-modal-header">
            <div>
              <span class="badge-new" id="blog-modal-cat" style="font-size: 11px;">Categoria</span>
              <h3 id="blog-modal-title" style="font-size: 18px; margin-top: 4px;">Título do Artigo</h3>
            </div>
            <button class="site-modal-close" id="blog-modal-close">&times;</button>
          </div>
          <div class="site-modal-body" style="line-height: 1.8; color: var(--text-secondary); font-size: 15px;">
            <p id="blog-modal-body"></p>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    document.getElementById('blog-modal-cat').textContent = `${post.categoria} • ${formatarDataBR(post.data)}`;
    document.getElementById('blog-modal-title').textContent = post.titulo;
    document.getElementById('blog-modal-body').textContent = post.conteudo;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('blog-modal-close');
    const backdrop = modal.querySelector('.site-modal-backdrop');

    function closeModal() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.onclick = closeModal;
    if (backdrop) backdrop.onclick = closeModal;
  }

  /**
   * 15. Lógica da Página Institucional (Âncoras e Form de Ética)
   */
  function initInstitucionalPage() {
    const navLinks = document.querySelectorAll('.inst-nav-link');
    const sections = document.querySelectorAll('.inst-section');
    if (!navLinks.length || !sections.length) return;

    const observerOptions = { root: null, rootMargin: '-10% 0px -70% 0px', threshold: 0 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) link.classList.add('active');
            else link.classList.remove('active');
          });
        }
      });
    }, observerOptions);

    sections.forEach(sec => observer.observe(sec));

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
          window.scrollTo({ top: targetSection.offsetTop - 85, behavior: 'smooth' });
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    });

    const ethicsForm = document.getElementById('ethics-report-form');
    if (ethicsForm) {
      ethicsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Relato confidencial enviado com sucesso!', 'success');
      });
    }
  }

  // Converte 2026-07-29 em 29/07/2026 (datas que já vierem em outro formato ficam como estão)
  function formatarDataBR(d) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || '');
  }

  /**
   * 16. Lógica de Consulta à API de Releases do GitHub (Windows)
   */
  async function initWindowsReleaseFetcher() {
    const btnWin = document.getElementById('btn-win-direct');
    const fileInfo = document.getElementById('file-info-area');
    if (!btnWin) return;

    const repo = 'rldonadon/Catalogo_MF_Sistemas';
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
      if (response.ok) {
        const release = await response.json();
        const exeAsset = release.assets ? release.assets.find(a => a.name.endsWith('.exe')) : null;
        if (exeAsset) {
          btnWin.href = exeAsset.browser_download_url;
          if (fileInfo) {
            const sizeMb = (exeAsset.size / (1024 * 1024)).toFixed(1);
            fileInfo.innerHTML = `Versão Oficial: <strong>${release.tag_name}</strong> | Tamanho: <strong>${sizeMb} MB</strong> | Executável Windows .EXE`;
          }
        }
      }
    } catch (err) {
      console.warn('Uso de fallback de release Windows:', err);
    }
  }
});



