# Melhorias profissionais do Safety Vision

## Telas e navegação
- Transformar `/` em uma capa pública com engrenagem, Safety Vision, empresa inicial **Frigo Sol**, edição pelo acesso autorizado e botão **Entrar** para `/dashboard`.
- Manter o Dashboard público em `/dashboard`, agora com **Ajuda**, empresa no topo e alertas reais preservados.
- Criar `/configuracoes` para Administrador alterar o nome da empresa e acessar o login corporativo existente. “Senha opcional” será o acesso por e-mail e senha já existente, sem uma segunda senha ou bloqueio apenas visual.
- Criar `/funcionarios` para cadastro, edição, busca e exclusão de funcionários com foto.

## Funcionários e alertas
- Ler a área real de `evidencia_local` dos alertas externos.
- Criar cadastro de funcionários com nome completo, ID, setor, status e foto em armazenamento privado.
- Permitir que usuários autorizados associem manualmente um funcionário ao alerta; não inventar identificações.
- Mostrar foto, nome, ID e Área de Risco na ficha do alerta somente após login corporativo. Visitantes continuam vendo os indicadores e alertas sem dados pessoais.

## Proteção e persistência
- Criar tabelas para configuração da empresa, funcionários e vínculos com alertas, com permissões por perfil e exigências atuais de 2FA para gravações administrativas.
- Criar armazenamento privado para fotos e endereços temporários de visualização.
- Preservar autenticação, perfis, recuperação 2FA e demais telas.

## Verificação
- Atualizar testes de rotas, contadores e regras de dados.
- Testar capa, Dashboard, ajuda, edição da empresa, cadastro com foto e associação no navegador com uma conta autorizada.
- Confirmar que visitantes não recebem nomes, IDs ou fotos e que erros de build/execução não permanecem.

## Detalhes técnicos
- Manter TanStack Start, `CrudPage` e a camada `src/lib/store.ts`.
- Aplicar uma migração aditiva e políticas RLS; usar o cliente autenticado para dados pessoais.
- Adicionar metadados próprios às novas rotas públicas e protegidas.
