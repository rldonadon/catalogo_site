# Portal e Central de Downloads - MF Freios

Este diretório contém o código-fonte da landing page e portal de downloads da **MF Freios**. A página é estática, leve e responsiva, projetada especificamente para ser hospedada gratuitamente no **GitHub Pages**.

---

## 🚀 Como colocar o site no ar (Hospedagem Grátis no GitHub Pages)

Você pode publicar este site de duas maneiras utilizando a sua conta do GitHub:

### Opção A: Criando um repositório separado (Recomendado para domínio próprio)
Esta opção é ideal se você deseja configurar um domínio principal (ex: `www.mffreios.com.br`) ou subdomínio exclusivo.

1. Acesse o seu [GitHub](https://github.com/) e crie um novo repositório chamado `mfsistemas-site` (ou outro nome de sua escolha) como **Público**.
2. Copie os arquivos deste diretório (`index.html`, `style.css`, `script.js` e o arquivo de logo/imagens se houver) para a raiz do novo repositório.
3. No painel do repositório no GitHub:
   * Vá em **Settings** (Configurações) ➔ **Pages**.
   * Em **Build and deployment** ➔ **Source**, selecione **Deploy from a branch**.
   * Em **Branch**, selecione `main` (ou `master`) e a pasta `/ (root)`.
   * Clique em **Save**.
4. O GitHub gerará o link do seu site (geralmente `https://seu-usuario.github.io/mfsistemas-site/`).

---

### Opção B: Mesclar no repositório existente `catalogo-mf`
Se você quiser que este portal seja o ponto de entrada principal do endereço atual `https://rldonadon.github.io/catalogo-mf/`:

1. Você pode colocar os arquivos `index.html`, `style.css` e `script.js` diretamente na raiz do repositório `catalogo-mf`.
2. Para que o PWA continue funcionando, você pode mover a build do PWA para uma pasta chamada `/app/` ou `/pwa/`, mudando o link de acesso secundário no site. 
   * *Atenção:* Isso exige reconfigurar a URL base da compilação do Vite no PWA.

---

## 🔧 Personalização e Configurações no `script.js`

No topo do arquivo [script.js](file:///d:/ERP_SERVER/catalogo_site/script.js), há um objeto de configuração onde você pode alterar os links de redirecionamento:

```javascript
const CONFIG = {
  pwaUrl: 'https://rldonadon.github.io/catalogo-mf/', // Link de acesso ao PWA no iOS
  winUrl: 'https://github.com/rldonadon/Catalogo_Digital_MF_Freios/releases/latest', // Link do executável Windows
  jsonUrl: 'https://raw.githubusercontent.com/rldonadon/catalogo-mf/main/public/catalogo.json', // URL de leitura dos informativos
  apkUrl: 'https://github.com/rldonadon/Catalogo_Digital_MF_Freios/releases/latest' // Link do APK de Android
};
```

### Onde hospedar o arquivo APK do Android?
Como o arquivo APK (`catalogo.mf.mobile.apk`) tem cerca de 98 MB, a melhor prática é:
1. Adicionar o arquivo `.apk` como um anexo nas **Releases** do seu repositório GitHub `rldonadon/Catalogo_Digital_MF_Freios` (onde o script de publicação automática já envia o `.exe` do Windows).
2. Substituir a URL `apkUrl` no `script.js` pelo link de download direto do arquivo APK anexado na Release mais recente (ou manter apontando para `/releases/latest` onde o cliente pode escolher o APK).

---

### Onde hospedar o arquivo PDF do catálogo?
Para permitir o download direto do Catálogo em PDF (`catalogo_mf_2026.pdf`):
1. **Opção Recomendada (Local):** Coloque o seu arquivo PDF renomeado como `catalogo_mf_2026.pdf` diretamente na raiz da pasta do site (ao lado do `index.html`). Ao publicar no GitHub Pages, o link relativo `./catalogo_mf_2026.pdf` funcionará de forma imediata e sem qualquer custo adicional de hospedagem.
2. **Opção via Releases do GitHub:** Assim como o instalador do Windows, você pode subir o PDF do catálogo como anexo nas Releases públicas do seu repositório `rldonadon/Catalogo_Digital_MF_Freios` e apontar o link do botão para a URL de download do asset.

---

## 🌐 Configurando Domínio Personalizado

Para usar o seu domínio próprio (ex: `www.mfsistemas.com.br`):
1. No seu gerenciador de domínio (ex: Registro.br, Cloudflare, Hostgator):
   * Crie uma entrada **CNAME** apontando `catalogo` (ou `www`) para `rldonadon.github.io`.
2. Nas configurações do repositório no GitHub Pages (**Settings** ➔ **Pages**):
   * No campo **Custom domain**, digite o seu domínio (ex: `catalogo.mffreios.com.br`) e clique em **Save**.
