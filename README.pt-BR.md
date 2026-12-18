<div align="center">

<img src="assets/banner.pt-BR.svg" alt="hardened-node-server: servidor HTTP em Node.js puro que barra requisições ruins antes do seu código. Um log de requisições mostra um GET atendido com 200 depois de seis camadas, uma rajada recusada com 429 e um cliente lento cortado com 408." width="100%">

<br>

[![Licença](https://img.shields.io/github/license/ADSLustosa/hardened-node-server?style=for-the-badge&label=licen%C3%A7a)](LICENSE)
[![Versão](https://img.shields.io/github/package-json/v/ADSLustosa/hardened-node-server?style=for-the-badge&label=vers%C3%A3o)](package.json)
![Node](https://img.shields.io/badge/node-%3E%3D26%20%3C27-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7%20nativo-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Dependências em produção](https://img.shields.io/badge/depend%C3%AAncias-0-3fb950?style=for-the-badge)
![Commits assinados](https://img.shields.io/badge/commits-assinados-6f42c1?style=for-the-badge&logo=git&logoColor=white)
[![CI](https://img.shields.io/github/actions/workflow/status/ADSLustosa/hardened-node-server/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/ADSLustosa/hardened-node-server/actions/workflows/ci.yml)
![Status](https://img.shields.io/badge/status-est%C3%A1vel-3fb950?style=for-the-badge)

[English](README.md) · **Português**

[Em linguagem simples](#-em-linguagem-simples) ·
[Visão geral](#-visão-geral) ·
[Arquitetura](#-arquitetura) ·
[Modelo de segurança](#-modelo-de-segurança) ·
[Roadmap](#-roadmap) ·
[Como começar](#-como-começar) ·
[Changelog](CHANGELOG.md)

</div>

> [!NOTE]
> **A v1.0.1 é a versão atual.** A v1.0.0 concluiu o roadmap de dez etapas, construído em público: cada etapa com merge por pull request e testes como evidência, e cada ✅ abaixo leva à mudança que o comprova. A v1.0.1 deu ao README os visuais gerados por código e conferidos no CI. Veja o [changelog](CHANGELOG.md) (em inglês) e a [release mais recente](https://github.com/ADSLustosa/hardened-node-server/releases/latest).

---

## 💡 Em linguagem simples

> Para recrutadores, gestores e qualquer pessoa sem formação técnica. A parte técnica começa em [Visão geral](#-visão-geral).

### O que é?

Todo site e todo aplicativo dependem de um **servidor**: o programa que recebe os pedidos ("mostre minhas notas", "faça meu login") e devolve as respostas. Este projeto constrói esse servidor **do zero**, usando só o que já vem com o Node.js, e com a segurança como ponto de partida, não como remendo no final.

### Uma analogia

Pense no servidor como a **portaria de um prédio**. A maioria dos projetos contrata uma empresa de segurança pronta (um *framework*) e confia que ela faz tudo certo. Este projeto treina a equipe da portaria desde o início, então cada regra é conhecida e documentada:

| Na portaria | No servidor |
|---|---|
| Encaminhar cada visitante ao andar certo | **Roteador** |
| Recusar encomendas grandes demais | **Limite de tamanho do corpo** |
| Pulseiras de acesso impossíveis de copiar | **Cookies protegidos** |
| Um número máximo de visitas por minuto | **Rate limiter** |
| Não deixar ninguém travar a porta para sempre | **Timeouts** |
| Regras da casa afixadas na entrada | **Cabeçalhos de segurança** |

### Por que isso importa?

Muitos vazamentos de dados não vêm de hackers geniais, e sim de **configurações padrão que ninguém entendeu**. Um desenvolvedor que sabe o que acontece *por baixo* do framework consegue configurá-lo com segurança, identificar código arriscado em revisões e explicar as decisões de segurança para o time.

### Antes e depois

| Um servidor típico de tutorial | Este projeto | |
|---|---|:--:|
| Qualquer pessoa envia código direto para produção | Commits assinados, branch principal protegida, mudanças só por pull request revisado | ✅ |
| Senhas e chaves podem vazar no histórico do código | Varredura automática de segredos antes de cada commit | ✅ |
| Dezenas de pacotes de terceiros em quem confiar | Zero dependências em produção | ✅ |
| Responde "OK" para qualquer endereço e qualquer ação | `404` para endereços inexistentes, `405` + `Allow` para ações não suportadas | ✅ |
| Não dá ao navegador nenhuma instrução de segurança | Seis cabeçalhos de segurança em toda resposta, inclusive nos erros | ✅ |
| Aceita envios de qualquer tamanho | Limite de 16 KiB e códigos de erro claros (`413`, `415`, `400`) | ✅ |
| Nenhuma proteção contra tentativas de senha ou abuso | Token bucket por cliente: rajadas de 60, depois 10 requisições por segundo | ✅ |
| Cookies de sessão legíveis por scripts maliciosos | Cookie `__Host-` com `HttpOnly`, `Secure` e `SameSite=Strict` | ✅ |
| Trava quando clientes enviam dados bem devagar | Clientes lentos cortados com `408`, cabeçalhos gigantes recusados, conexões limitadas | ✅ |
| Erros mostram detalhes internos, ou nada de útil | `500` genérico com um id da requisição; os detalhes ficam só no log JSON do servidor | ✅ |
| Reiniciar o servidor corta usuários no meio do pedido | Desligamento controlado: as requisições em andamento terminam antes de o servidor parar | ✅ |
| "Na minha máquina funciona" | Todo pull request passa por verificação de tipos, testes e varredura de segredos no CI; o merge fica bloqueado até tudo passar | ✅ |
| Roda como um administrador todo-poderoso dentro do contêiner | Imagem mínima, sem shell, com um usuário sem privilégios que não consegue alterar o próprio código | ✅ |

### O que o projeto mostra sobre o desenvolvedor

| Competência | Evidência | |
|---|---|:--:|
| Fluxo de desenvolvimento seguro | Commits assinados, proteção da branch, mudanças só por PR ([#2](https://github.com/ADSLustosa/hardened-node-server/pull/2)) | ✅ |
| Prevenção de vazamento de segredos | gitleaks e detecção de chave privada no pre-commit | ✅ |
| Atenção à cadeia de suprimentos | Nenhum pacote em produção, ferramentas fixadas em commits exatos | ✅ |
| Código com tipos seguros | `tsc` rigoroso com `erasableSyntaxOnly`, sobre TypeScript nativo ([#6](https://github.com/ADSLustosa/hardened-node-server/pull/6)) | ✅ |
| Testes automatizados | Suíte com `node:test`, prova vermelha e teste de regressão de segurança ([#6](https://github.com/ADSLustosa/hardened-node-server/pull/6)) | ✅ |
| Fundamentos de HTTP | Roteador com `404`, `405` + `Allow` e `HEAD` conforme a RFC 9110, testes escritos antes ([#8](https://github.com/ADSLustosa/hardened-node-server/pull/8)) | ✅ |
| Tratamento de entrada | Limites do corpo checados antes e durante a leitura, lista de campos permitidos, ids impossíveis de adivinhar ([#10](https://github.com/ADSLustosa/hardened-node-server/pull/10)) | ✅ |
| Cabeçalhos de segurança | CSP, nosniff, no-referrer, CORP, no-store e HSTS em toda resposta, verificados por testes orientados a tabela ([#11](https://github.com/ADSLustosa/hardened-node-server/pull/11)) | ✅ |
| Gestão de sessões | Sessões opacas de 256 bits no servidor, rotação do id, encerramento no servidor, cookie `__Host-` ([#15](https://github.com/ADSLustosa/hardened-node-server/pull/15)) | ✅ |
| Proteção contra abuso | Token bucket por cliente com memória limitada e relógio injetável ([#17](https://github.com/ADSLustosa/hardened-node-server/pull/17)) | ✅ |
| Robustez operacional | Timeouts anti-Slowloris, teto de conexões e desligamento controlado, testados contra um processo real do servidor ([#19](https://github.com/ADSLustosa/hardened-node-server/pull/19)) | ✅ |
| Observabilidade | Logs JSON de uma linha, ids de requisição que ligam um `500` à sua entrada no log, sem query string nos logs ([#19](https://github.com/ADSLustosa/hardened-node-server/pull/19)) | ✅ |
| Segurança de CI/CD | Actions fixadas por SHA de commit, permissões só de leitura por job, varredura de segredos no histórico inteiro, status checks obrigatórios ([#21](https://github.com/ADSLustosa/hardened-node-server/pull/21)) | ✅ |
| Endurecimento de contêiner | Imagem distroless fixada por digest, usuário sem root, sistema de arquivos somente leitura e sem capabilities, verificados por um smoke test no CI ([#21](https://github.com/ADSLustosa/hardened-node-server/pull/21)) | ✅ |

<details>
<summary><b>📖 Minidicionário</b></summary>

<br>

| Termo | Significado |
|---|---|
| **Servidor** | Programa que responde aos pedidos de navegadores e aplicativos |
| **Framework** | Kit pronto que esconde os detalhes de como o servidor funciona |
| **Dependência** | Código escrito por terceiros do qual o projeto depende |
| **Cabeçalho HTTP** | Instruções extras enviadas com cada resposta, como "não exiba esta página dentro de outro site" |
| **Cookie** | Pequeno dado que o navegador guarda para lembrar que você está logado |
| **Rate limiting** | Limitar quantos pedidos um cliente pode fazer em um período |
| **Slowloris** | Ataque que abre conexões e envia dados bem devagar para esgotar o servidor |
| **Timeout** | Tempo máximo que o servidor espera antes de desistir de um cliente |
| **Log estruturado** | Registro do que aconteceu, escrito como dados (JSON) para que ferramentas possam buscar e filtrar |
| **Desligamento controlado** | Parar o servidor sem cortar as requisições que ainda estão sendo respondidas |
| **Commit assinado** | Alteração de código com assinatura digital, que prova quem a escreveu |
| **CI (integração contínua)** | Robô que confere automaticamente cada mudança proposta antes que ela possa ser aceita |
| **Contêiner** | Pacote fechado com o programa e tudo de que ele precisa para rodar, igual em qualquer máquina |
| **Distroless** | Contêiner só com o necessário para o programa rodar: sem shell e sem ferramentas que um atacante pudesse usar |

</details>

---

## 🧭 Visão geral

O `hardened-node-server` é um servidor HTTP pensado para produção, construído sobre o módulo nativo [`node:http`](https://nodejs.org/api/http.html) do Node, **sem frameworks** e com **zero dependências em produção**. Uma pequena API de notas serve de domínio, para que o foco fique nas camadas de HTTP e segurança: roteamento, leitura do corpo, cabeçalhos de segurança, cookies, rate limiting e robustez operacional.

### Princípios de projeto

- **Zero dependências em produção.** Só módulos `node:` nativos: nada para auditar em `node_modules` e menor superfície de ataque.
- **Seguro por padrão.** As proteções ficam ligadas, a menos que sejam desligadas de forma explícita.
- **Na dúvida, recusar.** Quando uma requisição é ambígua ou grande demais, ela é rejeitada com o código de status correto.
- **Explícito em vez de mágico.** Todo comportamento está visível no código, sem middleware escondido.
- **Provar, depois documentar.** Um recurso só aparece aqui depois do merge, com testes ou evidência.

## 🧱 Arquitetura

<div align="center">
<img src="assets/how-it-works.pt-BR.svg" alt="Como funciona: a requisição atravessa os timeouts, o rate limiter, o roteador e os limites do corpo. A primeira camada que a recusa responde com o código de status certo: 429 para uma rajada, 408 para um cliente lento. Uma requisição que passa pelas seis camadas é atendida com 200 e seis cabeçalhos de segurança. Toda resposta vira uma linha de log em JSON." width="100%">
</div>

Cada requisição atravessa as camadas em ordem, e cada camada pode interrompê-la cedo com o código de status adequado. O diagrama mostra os três desfechos em sequência e para na requisição atendida. Todas as camadas estão entregues e cobertas por testes.

Os dois visuais do README são gerados por [`tools/brand/build.ts`](tools/brand/build.ts) com `npm run brand`, e o CI falha se os SVGs commitados forem diferentes do que o gerador produz.

## 🔐 Modelo de segurança

| Ameaça | Controle | Etapa | |
|---|---|:--:|:--:|
| Segredos vazados no histórico do git | gitleaks + detecção de chave privada em todo commit | 1 | ✅ |
| Histórico adulterado ou mudanças sem revisão | Commits assinados, `main` protegida, só PR, sem force push | 1 | ✅ |
| Ataques à cadeia de suprimentos | Zero dependências em produção, hooks fixados por SHA, versões exatas, scripts de instalação bloqueados, Dependabot com espera de 7 dias | 1 · 2 | ✅ |
| Exposição acidental na rede | Escuta em `127.0.0.1`, a menos que `HOST` seja definido de forma explícita | 2 | ✅ |
| Identificação da tecnologia do servidor | Sem o cabeçalho `X-Powered-By`, protegido por teste de regressão | 2 | ✅ |
| Caminhos ambíguos e métodos inesperados | Comparação exata do caminho cortado no `?` (sem interpretar host com `new URL()`); métodos não registrados recusados com `405` | 3 | ✅ |
| Esgotamento de memória com corpos enormes | Limite de 16 KiB no `Content-Length` declarado e durante a leitura → `413` + `Connection: close` | 4 | ✅ |
| Confusão de content-type e entrada malformada | `415` se o media type não for `application/json`; `400` sem detalhes do parser | 4 | ✅ |
| Mass assignment e prototype pollution | Lista de campos permitidos (`title`, `content`); chaves desconhecidas, inclusive `__proto__`, → `400` | 4 | ✅ |
| Ids adivinháveis (IDOR por contagem) | Ids gerados com `crypto.randomUUID()` | 4 | ✅ |
| Clickjacking, MIME sniffing, impacto de XSS | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'` e `X-Content-Type-Options: nosniff` | 5 | ✅ |
| Vazamento de endereços para outros sites | `Referrer-Policy: no-referrer` | 5 | ✅ |
| Respostas embutidas por outros sites | `Cross-Origin-Resource-Policy: same-origin` | 5 | ✅ |
| Dados da API guardados em cache do navegador ou de proxies | `Cache-Control: no-store` | 5 | ✅ |
| Rebaixamento para HTTP sem criptografia | `Strict-Transport-Security` por 1 ano, com subdomínios (ignorado em HTTP puro, vale atrás de um proxy TLS) | 5 | ✅ |
| Roubo de sessão (XSS / CSRF) | Cookie `__Host-sid` com `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` e sem `Domain` | 6 | ✅ |
| Session fixation | Um id novo a cada `POST /session`; o anterior é destruído | 6 | ✅ |
| Ids de sessão adivinháveis | 256 bits de `crypto.randomBytes`, formato conferido antes de qualquer busca | 6 | ✅ |
| Cookie roubado ainda válido depois de sair | `DELETE /session` invalida no servidor, não só no navegador | 6 | ✅ |
| Cabeçalhos `Cookie` hostis | Cabeçalhos acima de 4 KiB ignorados, pares malformados descartados, nunca um `500` | 6 | ✅ |
| Força bruta e abuso | Token bucket por cliente (rajada de 60, 10/s) aplicado antes do roteador → `429` + `Retry-After` | 7 | ✅ |
| Fugir do limite forjando a identidade do cliente | A chave do cliente é o endereço do socket; `X-Forwarded-For` não é confiável | 7 | ✅ |
| Esgotar a memória pelo próprio limitador | Baldes ociosos removidos primeiro, número de clientes rastreados limitado | 7 | ✅ |
| Slowloris (cabeçalhos enviados byte a byte) | `headersTimeout` de 10 s, conferido a cada segundo → `408` e a conexão é fechada | 8 | ✅ |
| Ataques de corpo lento (R.U.D.Y.) | `requestTimeout` de 30 s → `408`; a requisição abortada vai para o log como info, nunca como erro | 8 | ✅ |
| Cabeçalhos gigantes | Limite de 8 KiB para os cabeçalhos → `431` | 8 | ✅ |
| Esgotamento de conexões | No máximo 1 000 conexões abertas; as excedentes são derrubadas sem resposta | 8 | ✅ |
| Vazamento de informação por erros | `500` genérico com um `requestId` aleatório; mensagem e stack só no log do servidor | 8 | ✅ |
| Segredos e dados pessoais nos logs | O caminho é registrado sem a query string; os campos do log aceitam só textos, números e booleanos | 8 | ✅ |
| Linhas de log forjadas (CWE-117) | Um objeto JSON por linha; os campos não sobrescrevem `time`, `level` nem `msg` | 8 | ✅ |
| Requisições cortadas por um deploy | Desligamento controlado no `SIGTERM` / `SIGINT`: para de aceitar, termina as requisições em andamento, força o fechamento após 10 s | 8 | ✅ |
| Configuração errada em silêncio | `HOST` e `PORT` validados na inicialização; um valor inválido impede o servidor de subir, com código de saída 1 | 8 | ✅ |
| Mudanças quebradas ou não verificadas chegando à `main` | O CI roda verificação de tipos, testes, varredura de segredos e smoke test do contêiner em todo PR; os três jobs são status checks obrigatórios | 9 | ✅ |
| GitHub Actions comprometidas ou com a tag movida | Toda action fixada por SHA de commit; o Dependabot propõe atualizações após 7 dias de espera | 9 | ✅ |
| Token do CI abusado por um passo malicioso | `permissions: {}` por padrão, permissões só de leitura por job, token não gravado pelo checkout, só `pull_request` (nunca `pull_request_target`) | 9 | ✅ |
| Imagem base adulterada ou trocada em silêncio | `gcr.io/distroless/nodejs26-debian13:nonroot` fixada por digest; o Dependabot acompanha | 9 | ✅ |
| Impacto de fuga do contêiner | Imagem distroless sem shell nem gerenciador de pacotes; roda como `65532:65532`; código pertence ao root e o processo não consegue alterá-lo | 9 | ✅ |
| Segredos vazando para dentro da imagem | `.dockerignore` em lista de permitidos: só `package.json` e `src/` entram no build | 9 | ✅ |

## 🧰 Decisões técnicas

| Decisão | Por quê |
|---|---|
| `node:http` em vez de Express ou Fastify | Aprender e controlar o que os frameworks abstraem |
| TypeScript pelo type stripping nativo do Node | Sem etapa de build; o `tsc` só verifica tipos (`erasableSyntaxOnly`) |
| `node:test` como executor de testes | Já vem no Node e mantém as dependências de desenvolvimento mínimas |
| Contêiner distroless sem root | Imagem menor, sem shell, raio de impacto limitado |
| pre-commit + gitleaks | Problemas são barrados antes de entrar no histórico |
| Logs JSON no stdout | Qualquer plataforma de logs filtra por campo; onde os logs são guardados é tarefa da plataforma, não do app |

## 📍 Roadmap

| # | Etapa | Status |
|:--:|---|:--:|
| 1 | Configuração e higiene do repositório | ✅ [#2](https://github.com/ADSLustosa/hardened-node-server/pull/2) |
| 2 | Servidor mínimo (TypeScript com type stripping nativo) | ✅ [#6](https://github.com/ADSLustosa/hardened-node-server/pull/6) |
| 3 | Roteador: 404/405 com `Allow` | ✅ [#8](https://github.com/ADSLustosa/hardened-node-server/pull/8) |
| 4 | Corpo da requisição: limites e validação (413/415/400) | ✅ [#10](https://github.com/ADSLustosa/hardened-node-server/pull/10) |
| 5 | Cabeçalhos de segurança | ✅ [#11](https://github.com/ADSLustosa/hardened-node-server/pull/11) |
| 6 | Cookies protegidos (`HttpOnly`, `Secure`, `SameSite`, `__Host-`) | ✅ [#15](https://github.com/ADSLustosa/hardened-node-server/pull/15) |
| 7 | Rate limiter: token bucket, 429 + `Retry-After` | ✅ [#17](https://github.com/ADSLustosa/hardened-node-server/pull/17) |
| 8 | Robustez: erros, logs JSON, timeouts anti-Slowloris, desligamento controlado | ✅ [#19](https://github.com/ADSLustosa/hardened-node-server/pull/19) |
| 9 | Testes, CI e imagem Docker distroless sem root | ✅ [#21](https://github.com/ADSLustosa/hardened-node-server/pull/21) |
| 10 | Documentação final e release v1.0.0 | ✅ [#23](https://github.com/ADSLustosa/hardened-node-server/pull/23) · [v1.0.0](https://github.com/ADSLustosa/hardened-node-server/releases/tag/v1.0.0) |

As dez etapas foram acompanhadas na [milestone `v1.0.0`](https://github.com/ADSLustosa/hardened-node-server/milestones?state=closed). O histórico de versões está no [changelog](CHANGELOG.md).

## ✅ Padrões do repositório

Já aplicados hoje:

- **Fim de linha e codificação** definidos pelo repositório (`.gitattributes`, `.editorconfig`), e não por cada máquina
- **Node 26 obrigatório** (`.nvmrc`, `engines`, `engine-strict`)
- **Versões exatas de dependências** (`save-exact`) e **scripts de instalação bloqueados** (`ignore-scripts`)
- **Verificação rigorosa de tipos** com `tsc` (`noEmit`, `erasableSyntaxOnly`, `verbatimModuleSyntax`)
- **Testes automatizados** com o executor nativo `node:test`
- **Dependabot** semanal, com espera de 7 dias e atualizações major em PRs separados
- **Barreiras no pre-commit:** varredura de segredos (gitleaks), detecção de chave privada, validação de JSON/YAML, todas fixadas por SHA de commit
- **`main` protegida:** commits assinados, só pull requests, sem force push e sem exclusão
- **Checks de CI obrigatórios:** *Typecheck and tests*, *Secret scan* e *Container smoke test* precisam passar antes do merge
- **Visuais do README reproduzíveis:** o CI gera os SVGs de novo e falha se forem diferentes dos commitados

## 🚀 Como começar

> [!IMPORTANT]
> As notas ficam em memória: somem quando o servidor reinicia. Persistência está fora do escopo deste projeto.

Requisitos: [Node.js 26](https://nodejs.org/) (via [nvm](https://github.com/nvm-sh/nvm)), [pre-commit](https://pre-commit.com/), Git com assinatura de commits.

```bash
git clone git@github.com:ADSLustosa/hardened-node-server.git
cd hardened-node-server
nvm use            # lê o .nvmrc e troca para o Node 26
npm ci             # instala as versões exatas do package-lock.json
pre-commit install # ativa as barreiras em todo commit

npm test           # roda a suíte de testes
npm run typecheck  # verificação rigorosa de tipos com o tsc
npm start          # http://127.0.0.1:3000, registra uma linha JSON por evento
npm run brand      # gera de novo os visuais do README em assets/
```

```console
$ curl -i http://127.0.0.1:3000/health
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Cross-Origin-Resource-Policy: same-origin
Cache-Control: no-store
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Type: application/json; charset=utf-8
Content-Length: 15

{"status":"ok"}

$ curl -s -X POST -H 'content-type: application/json' \
    -d '{"title":"Primeira","content":"Olá"}' http://127.0.0.1:3000/notes
{"id":"504287c2-5fc4-42df-ae93-64152e29df2b","title":"Primeira","content":"Olá"}
```

O TypeScript roda direto no Node 26 (sem etapa de build): o `tsc` só verifica os tipos.

### Rodar em contêiner

```bash
docker build --tag hardened-node-server .
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges \
  --publish 127.0.0.1:3000:3000 hardened-node-server

./scripts/container-smoke.sh   # monta a imagem e confere como ela roda
```

A imagem é distroless (sem shell) e roda com o usuário `65532`. Dentro do contêiner, o `HOST` padrão é `0.0.0.0`; o `--publish 127.0.0.1:…` deixa a porta acessível só nesta máquina. O `docker stop` dispara o desligamento controlado e sai com código 0.

### Configuração

| Variável | Padrão | Valores aceitos |
|---|---|---|
| `HOST` | `127.0.0.1` | Um nome de host ou um endereço IP (`0.0.0.0`, `::1`, `localhost`) |
| `PORT` | `3000` | Só dígitos, de `0` a `65535` (`0` escolhe uma porta livre) |

Valores como `PORT=3000abc`, `PORT=1e3` ou um `PORT=` vazio impedem o servidor de subir, em vez de serem adivinhados:

```console
$ PORT=3000abc node src/server.ts
{"error":"Invalid PORT: expected an integer from 0 to 65535","time":"…","level":"error","msg":"invalid_config"}
```

### Logs e desligamento

Cada evento é uma linha JSON no stdout. `Ctrl+C` (`SIGINT`) ou `SIGTERM` deixam as requisições em andamento terminarem antes de o processo sair:

```console
{"host":"127.0.0.1","port":3000,"time":"…","level":"info","msg":"server_listening"}
{"method":"GET","path":"/health","status":200,"durationMs":1,"time":"…","level":"info","msg":"request"}
{"signal":"SIGINT","time":"…","level":"info","msg":"shutdown_started"}
{"forced":false,"time":"…","level":"info","msg":"shutdown_complete"}
```

### Endpoints

| Método | Caminho | Resposta |
|---|---|---|
| `GET` | `/health` | `200` `{"status":"ok"}` |
| `HEAD` | `/health` | `200`, os mesmos cabeçalhos do `GET`, sem corpo |
| qualquer outro | `/health` | `405` `{"error":"Method Not Allowed"}` + `Allow: GET, HEAD` |
| `GET` | `/notes` | `200` lista de notas |
| `POST` | `/notes` | `201` a nota criada (`id`, `title`, `content`) |
| `POST` | `/notes`, media type errado | `415` `{"error":"Unsupported Media Type"}` |
| `POST` | `/notes`, corpo acima de 16 KiB | `413` `{"error":"Payload Too Large"}` |
| `POST` | `/notes`, JSON malformado | `400` `{"error":"Invalid JSON"}` |
| `POST` | `/notes`, campos inválidos ou extras | `400` `{"error":"Invalid note"}` |
| qualquer outro | `/notes` | `405` + `Allow: GET, POST, HEAD` |
| `POST` | `/session` | `201` `{"active":true}` + `Set-Cookie: __Host-sid=…; Path=/; Max-Age=1800; HttpOnly; Secure; SameSite=Strict` |
| `GET` | `/session` | `200` `{"active":true}` ou `{"active":false}` |
| `DELETE` | `/session` | `204`, sessão destruída no servidor, cookie apagado com `Max-Age=0` |
| qualquer outro | `/session` | `405` + `Allow: GET, POST, DELETE, HEAD` |
| qualquer | caminho inexistente | `404` `{"error":"Not Found"}` |
| qualquer | qualquer caminho, cliente acima do limite | `429` `{"error":"Too Many Requests"}` + `Retry-After` (segundos) |
| qualquer | qualquer caminho, erro inesperado do servidor | `500` `{"error":"Internal Server Error","requestId":"…"}` |
| qualquer | cabeçalhos acima de 8 KiB | `431`, conexão fechada |
| qualquer | cabeçalhos não concluídos em 10 s, ou requisição não concluída em 30 s | `408`, conexão fechada |

Uma nota precisa de `title` (de 1 a 100 caracteres) e pode ter `content` (até 10 000 caracteres). Nenhum outro campo é aceito.

Toda resposta, inclusive as de erro, leva os seis cabeçalhos de segurança mostrados acima.

### Estrutura do projeto

```text
src/app.ts      registra as rotas e monta o servidor com seus limites
src/router.ts   busca caminho -> método -> handler (404, 405 + Allow, HEAD)
src/security.ts cabeçalhos de segurança aplicados a toda resposta
src/cookies.ts  leitura defensiva do Cookie e Set-Cookie endurecido
src/sessions.ts armazenamento de sessões no servidor, com expiração
src/rate-limit.ts rate limiter token bucket por cliente
src/http.ts     sendJson, e sendError com id da requisição para erros inesperados
src/body.ts     readJsonBody: checagens de media type, tamanho e JSON
src/errors.ts   HttpError: um status e uma mensagem segura para exibir
src/notes.ts    contratos da nota, validação e armazenamento em memória
src/logger.ts   logger JSON de uma linha, com saída e relógio injetáveis
src/config.ts   leitura rigorosa de HOST/PORT
src/shutdown.ts fechamento controlado com prazo máximo
src/server.ts   ponto de entrada: configuração, escuta, SIGTERM/SIGINT
test/           suítes do node:test e o ajudante startTestServer
scripts/        container-smoke.sh: monta a imagem e confere como ela roda
Dockerfile      imagem distroless, sem root, fixada por digest
.dockerignore   lista de permitidos do que entra no build da imagem
.github/        workflow de CI e configuração do Dependabot
tools/brand/    gerador dos visuais do README (TypeScript) e as fontes embutidas
assets/         visuais gerados do README: edite o gerador, nunca os SVGs
```

## 🔁 Fluxo de desenvolvimento

1. Uma branch por tarefa (`tipo/descricao`)
2. [Conventional Commits](https://www.conventionalcommits.org/pt-br/), assinados com SSH
3. Pull request com resumo, mudanças e como foi testado
4. Merge commit na `main`, que fecha a issue relacionada

## 📄 Licença

[MIT](LICENSE) © 2026 João Pedro Lustosa
