# StayFit60+

Aplicativo web de assinatura de aulas online de treino funcional para pessoas com
mais de 60 anos — todo em português, com letra grande, botões grandes e alto
contraste.

## O que o app faz

- **Tela de login:** abas Entrar / Criar conta, e-mail e senha (com mostrar/esconder),
  nome, telefone/WhatsApp com DDD, data de nascimento e escolha entre Aluno ou
  Professor. Sessão guardada por 30 dias, saudação "Olá, nome" e botão Sair.
  Todas as mensagens de erro são em português do Brasil.
- **Aluno:** tela inicial com anel de progresso (%), botão "Assistir agora", lista de
  aulas com player de vídeo (YouTube/Vimeo), botão "Terminei esta aula" e progresso
  individual por aluno.
- **Categorias:** Força, Equilíbrio, Flexibilidade e Mobilidade — selos nas aulas,
  filtros com contagem e seção com os 4 tipos de treino na tela inicial.
- **Meta semanal:** 150 minutos por semana (segunda a domingo), com barra de progresso.
- **Programa de treino com calendário:** o professor monta o programa da semana
  (uma aula por dia ou Descanso); o aluno vê a aba Programa com a semana atual,
  o dia de hoje destacado e um calendário do mês com bolinha azul nos dias com aula
  e ✓ nos dias concluídos.
- **Área do professor:** cadastrar, editar, excluir e reordenar aulas (título,
  descrição, duração, nível, categoria e link do vídeo), montar o programa da
  semana e definir os preços dos planos mensal/trimestral e o WhatsApp de contato.
- **Assinatura:** planos mensal e trimestral com botão de WhatsApp para assinar.
- **Acessibilidade:** botão de tema claro/escuro (☀️ Claro / 🌙 Escuro) e botões
  A− / A+ para ajustar o tamanho da letra em 4 níveis — a escolha fica salva.
- **Aviso de segurança:** consultar o médico antes de começar e usar uma cadeira
  firme como apoio — na tela inicial, no login e na página da aula.

## Contas de demonstração

| Conta | Papel | Acesso |
| --- | --- | --- |
| `admin@admin.com` | Administrador | Vê os dois lados: aluno e professor. Use a senha que você criou para essa conta no Muse. O papel de administrador é garantido pelo e-mail, mesmo que a conta seja recriada. |
| `demo@stayfit60.com` / `demo123` | Aluno demonstração | Vê tudo do aluno: Minhas aulas, Programa, meta semanal e planos — sem área do professor. Já vem com 4 aulas de exemplo (uma por categoria), programa de segunda a sexta e 60 minutos de progresso nesta semana. Na tela de login há o botão **Entrar na demonstração**, que entra direto, sem digitar a senha. |
| `treino@treino.com` / `treino123` | Treino | Vê **somente** a tela de treino — sem menu, sem Programa, sem planos e sem área do professor. |

As contas de demonstração são criadas automaticamente na primeira abertura
do app (e em qualquer abertura, se ainda não existirem) — sem duplicar nada
ao abrir de novo.

## Imagens da marca

As imagens do app são recortes da colagem StayFit60+ enviada pelo Carlos,
em `public/marca-*.webp` (casal no fim do login, senhora com halteres na tela
inicial, bloco "Treino Funcional · Aulas Online · Mais Saúde" no fim da aula,
"Seu bem-estar em primeiro lugar" na Assinatura, selo "60+ em movimento" no
Programa e "Movimente-se em qualquer lugar!" quando o programa ainda não foi
montado), e a logo transparente em `public/logo-stayfit60.png` (tema claro) e
`public/logo-stayfit60-dark.png` (tema escuro, marinho em branco) no cabeçalho.
Para trocar uma peça, basta substituir o arquivo correspondente em `public/` —
não é preciso mexer no código. A faixa da senhora com halteres tem no máximo
560px e a imagem da Assinatura, no máximo 420px, para não esticar.

## Como rodar

Pré-requisitos: Node.js 18 ou mais recente instalado.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (geralmente http://localhost:5173).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Importante: banco de dados

**Esta versão do GitHub NÃO usa o mesmo banco de dados da versão hospedada no
Muse, e não é o mesmo código de servidor de lá.** O banco interno do Muse não
pode ser exportado.

Nesta versão, os dados (contas, aulas, progresso, programa e configurações)
ficam salvos no **localStorage do navegador** de quem usa o app. Funciona para
testar, demonstrar e validar com o professor e os alunos, mas:

- os dados ficam só naquele navegador/aparelho;
- se limpar os dados do navegador, as contas e aulas somem;
- não é adequado como banco de produção para muitos alunos.

O próximo passo, quando o app for para produção, é ligar um banco de dados real
— por exemplo, **Supabase** ou **Firebase** — no lugar do localStorage.

## Como subir para o GitHub (Windows)

1. Copie esta pasta inteira para `C:\Projetos\app-60-mais`.
2. Abra o terminal do VS Code nessa pasta.
3. Crie o repositório `stayfit60mais` no site github.com (sem README, sem .gitignore).
4. Rode os comandos abaixo, um de cada vez:

```bash
git init
git add .
git commit -m "Primeira versão StayFit60+"
git remote add origin https://github.com/SEU-USUARIO/stayfit60mais.git
git branch -M main
git push -u origin main
```

Troque `SEU-USUARIO` pelo seu nome de usuário do GitHub. Na hora de enviar,
o GitHub vai pedir login — use seu usuário e um token de acesso (nunca a senha
direto no terminal).

## Tecnologias

Vite + React + TypeScript + CSS puro. Sem dependências pesadas.
