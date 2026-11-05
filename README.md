# Logaritmos — v0.1.14

Pacote estático para colocar os arquivos públicos na raiz de um repositório GitHub. O site usa HTML, CSS e JavaScript e não exige compilação para publicar estes arquivos. A aparência e o conteúdo da versão 0.1.14 foram preservados.

## Organização

| Item na raiz | Conteúdo |
|---|---|
| index.html | Página inicial |
| assets/ | Imagens WebP, estilos CSS e scripts JavaScript |
| privacidade.html | Política de Privacidade |
| cookies.html | Política de Cookies |
| termos.html | Termos de Uso |
| newsletter-confirmada.html | Página de apoio da newsletter |
| version.json | Identificação da edição |
| CREDITOS-IMAGENS.md | Créditos das imagens do Unsplash |
| .nojekyll | Marcador para servir os arquivos estáticos no GitHub Pages |
| README.md | Este guia |

A pasta public_html não faz parte deste pacote. index.html e assets devem ficar lado a lado na raiz. Os arquivos flutter.js, main.dart.js e a pasta canvaskit vistos na referência são de aplicações Flutter; o site da Logaritmos usa os arquivos HTML/CSS/JavaScript incluídos aqui.

## Enviar ao GitHub pelo navegador

1. Extraia o conteúdo do ZIP no computador.
2. Abra o repositório de destino no GitHub.
3. Use Add file → Upload files.
4. Arraste a pasta assets e os arquivos extraídos para o envio, preservando a organização. Se houver uma pasta externa criada pelo descompactador, entre nela antes de selecionar o conteúdo.
5. Confira que index.html ficará na raiz e conclua o commit.

Envie o conteúdo extraído, e não apenas o ZIP. O GitHub permite enviar arquivos ou pastas pelo navegador. Se .nojekyll não aparecer no seletor por estar oculto, ele também pode ser criado diretamente no repositório com esse nome.

## Caso queira publicar no GitHub Pages

Em Settings → Pages → Build and deployment, selecione Deploy from a branch. Selecione a branch que recebeu os arquivos (normalmente main), a pasta /(root) e salve. A disponibilidade do recurso depende do plano e da visibilidade do repositório.

Os caminhos dos assets e das páginas são relativos, compatíveis com a publicação na raiz ou em um caminho de repositório. Nenhum CNAME foi incluído: este pacote não altera a configuração do domínio logaritmos.tech nem os apontamentos previstos para a HostGator.

Guardar os arquivos no GitHub e hospedar o domínio são etapas distintas. A hospedagem definitiva na HostGator pode usar os mesmos arquivos públicos, enviados para a pasta pública do domínio. O envio ao GitHub não publica automaticamente na HostGator.

## Formulários e versão

Os dois endpoints Formspree continuam configurados no site. Teste o recebimento do contato e da solicitação de newsletter após a publicação. Nenhuma mensagem real foi enviada ao preparar este pacote.

A versão exibida permanece v0.1.14. Esta entrega reorganiza a embalagem dos arquivos; não altera o site já aprovado. Mantenha os pacotes anteriores para consultar suas respectivas edições.

## Referências oficiais

- Envio de arquivos e pastas: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- Fonte de publicação no GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
