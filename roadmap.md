# Cadastro Safety Vision
- [x] Diagnosticar cadastro e conferir permissões de leitura/gravação.
- [x] Finalizar cadastro inicial sem confirmação e Administrador seguro com código privado.
- [x] Testar cadastro protegido, permissões e gravação/leitura reais com contas temporárias removidas.
- [x] Bloquear e testar páginas e ações administrativas para contas sem Administrador.- [x] 2FA obrigatório para Administrador e nova verificação em exclusões e alterações de usuários.
- [x] Corrigir falha de login (conta antiga sem confirmação bloqueava o cadastro do Administrador).
- [x] Códigos de recuperação de uso único para 2FA.
- [x] Conectar somente o Dashboard público aos alertas externos, preservar acessos protegidos e remover a seção de IA.
- [x] Testar leitura real, contadores, acesso público e assinatura de atualizações externas (projeto externo rejeita postgres_changes; atualização periódica ativa).
- [ ] Atualizações instantâneas: depende de habilitar Realtime para public.alertas no projeto externo; a chave pública não permite alterar essa configuração.
