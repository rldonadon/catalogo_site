# Site MF Freios (MF Sistemas Automotivos — Divisão Freios a Ar)

Site institucional estático (HTML, CSS e JavaScript puros, sem instalação nem build).

## Onde está publicado

- Repositório do site: `https://github.com/rldonadon/catalogo_site` (branch `main`).
- Endereço provisório: `https://rldonadon.github.io/catalogo_site/`.
- Publicação: GitHub Pages, automática pelo arquivo `.github/workflows/static.yml` do repositório do site.
  Cada envio para a branch `main` publica de novo em cerca de 1 minuto.
- O repositório do site é **separado** do ERP. Esta pasta (`catalogo_site/` no repositório do ERP) é a cópia de trabalho.

## Como atualizar o site

1. Altere os arquivos desta pasta e confira abrindo `index.html` no navegador.
2. Copie `*.html`, `style.css`, `script.js`, `blog_posts.json`, `catalogo_mf_2026.pdf`, `robots.txt` e a pasta `images/` para o repositório do site.
3. Envie (commit + push) para a branch `main` do repositório do site. A publicação é automática.

Não coloque senhas, chaves ou dados internos do ERP aqui: o repositório do site é público.

## Páginas

`index`, `institucional`, `produtos`, `lancamentos`, `qualidade`, `representantes`, `blog`, `trabalhe-conosco`, `contato`,
`downloads`, `ios` e `windows`.

## Pontos de atenção

- **Formulários** (`contato.html` e `trabalhe-conosco.html`): não há servidor. O de contato abre o WhatsApp comercial
  com a mensagem pronta; o de currículo abre o e-mail `vendas.mffreios@gmail.com` (o anexo é feito pela pessoa).
- **Catálogo em PDF**: `catalogo_mf_2026.pdf` (cerca de 6 MB, comprimido a partir do original de 180 MB, que o GitHub não aceita). Para trocar o catálogo, mantenha o arquivo abaixo de 100 MB e, de preferência, abaixo de 20 MB.
- **Blog**: os artigos ficam em `blog_posts.json` e são lidos pelo `script.js`. O script `scripts/auto_blog_updater.py` acrescenta artigos a esse arquivo (rodar no computador e depois enviar o arquivo atualizado).
- **Imagens**: mantenha cada imagem com até cerca de 1–2 MB (banners com 1920 px de largura). Imagens grandes deixam o site lento no celular.
- **Links do app** (`script.js`, objeto `CONFIG`): o app para iPhone, os informativos e o Android apontam para
  `rldonadon.github.io/catalogo-mf` e para o Google Play; o instalador do Windows aponta para as Releases do GitHub
  `rldonadon/Catalogo_Digital_MF_Freios`.
- **Endereço definitivo**: quando existir, configurar em Settings → Pages → Custom domain do repositório do site
  e depois acrescentar `sitemap.xml` e o endereço canônico nas páginas.
