# Documento mestre — SST Pessoal

Versão de escopo 1.0 | 15/12/2026 | Android | pt-BR

## Objetivo e limites
Ferramenta de apoio pessoal ao TST de montagens industriais e metalurgia. Não é sistema de gestão da empresa, não emite autorização de trabalho, não substitui PGR, procedimentos internos, avaliações técnicas, treinamento ou habilitação. Sem IA, calculadoras, matriz automatizada, folha, estoque, gestão de empregados, ASO/PCMSO, multiusuário ou serviços pagos obrigatórios. Não presumir que o perfil de atividades de uma empresa específica foi confirmado. Nenhum dado real corporativo deve entrar no Git.

## Escopo aprovado e critérios de aceite por módulo
1. Assistente de campo: selecionar atividade, consultar perigos, medidas, verificações antes/durante/depois, documentos e referências; iniciar inspeção relacionada; nunca declarar serviço seguro automaticamente.
2. NRs: textos oficiais vigentes, pesquisa por termo e item, resumos identificados como não oficiais, favoritos, versão e fonte. Atualização validada, sem apagar registros.
3. Checklists: modelos por atividade, personalização, conforme/não conforme/não aplicável/não verificado, observação, fotos autorizadas, salvar rascunho e concluir; não conformidade vinculável.
4. Irregularidades: descrição, local, foto opcional, data, comunicação, prazo, estado, acompanhamento e evidência de correção; não confundir registro com autorização.
5. Agenda: criar, editar, concluir, excluir, calendário, lembretes locais com permissão e tratamento de restrições Android; filtros por obra e data.
6. Diário: registros por obra e dia, edição, integração idempotente com inspeções e DDS, relatório PDF.
7. DDS: mais de 200 textos distintos e completos, offline, com abertura, contexto, riscos, prevenção, perguntas, encerramento, duração e referências verificáveis; pesquisa, favoritos, edição pessoal sem alterar original, histórico por obra, seleção diária por regra local, PDF. Prioridade: montagem industrial 30, metalurgia 25, soldagem/corte/lixamento 25, altura 20, içamento 20, máquinas/ferramentas 20, EPIs/EPCs 15, comportamento 15, manutenção 10, saúde/ergonomia 10, emergências 10. Acrescentar pelo menos um tema adicional para superar 200; não contar duplicatas.
8. Guia profissional: atuação prática, abordagem de trabalhadores, comunicação, primeiros dias, acompanhamento, escalonamento e encerramento.
9. Modelos: APR, relatório, formulários e comunicação editáveis, identificados como auxiliares; exportação PDF, sem assinatura/aprovação falsa.
10. Biblioteca pessoal: importar PDFs pelo seletor Android, abrir offline, organizar e excluir, sem acesso amplo ao armazenamento.
11. Estudos: questões com gabarito explicado e fonte, simulados e progresso local.
12. Anotações rápidas: texto, foto e gravação de voz local com consentimento, revisão, edição e busca.
13. Emergências: orientação inicial conservadora, acionar plano de emergência e equipe competente, contatos oficiais verificados; nunca instruir resgate improvisado.
14. Dicionário: siglas e termos pesquisáveis com explicação e fonte quando aplicável.
15. Rotina diária: antes/durante/final, personalizada, progresso persistente por dia e obra, sem marcar automaticamente.
16. Obras: cadastro, seleção, edição, arquivamento, filtros e isolamento de registros; sem cadastro de empregados.
17. Limites de atuação: integrado ao Guia TST, distinguir atribuição, capacitação, autorização e necessidade de profissional competente, com fontes legais verificadas.

## Fluxos e interface
Início: obra ativa, pesquisa global, destaque para Campo, rotina, agenda e pendências; ferramentas organizadas em grupos Campo, Conhecimento e Registros. Navegação inferior: Início, Agenda, Registros, Favoritos, Ajustes. Telas internas com voltar, títulos claros e estados vazios úteis. AMOLED #000000, superfícies #161616, destaque #FFC107, texto #F5F5F5; tema claro #F5F6F8, texto #171717, amarelo com contraste adequado. Suporte a fontes ampliadas, áreas de toque >=48dp, sem depender apenas de cor; layout adaptável a tablet e celular e orientação. Logo escudo com marca gráfica própria. Conteúdo sem aparência de demonstração.

## Arquitetura
Android nativo Java 17, SDK 35, min 26, pacote br.com.sstpessoal. Escolha inicial de Java/SQLiteOpenHelper sem dependências para facilitar Code on the Go; camadas UI, armazenamento e conteúdo separadas. SQLite com versão de schema e migrações não destrutivas; chaves estáveis, timestamps, transações, referências de obra, índices, exclusão lógica quando aplicável. Base inicial implementa works, entries e routine; acrescentar tabelas específicas para templates, inspeções, fotos, DDS/histórico, favoritos, lembretes, documentos, estudos e versões de conteúdo por migração. Arquivos em área privada; importação/exportação via Storage Access Framework, sem permissões amplas. Conteúdo embutido versionado separadamente dos registros. Não sincronizar registros pessoais com GitHub.

## Segurança
Sem internet para funções essenciais; biometria/credencial Android como bloqueio, validar reentrada e retorno do segundo plano. Implementar backup/restore versionado com criptografia autenticada, validação antes de importar e confirmação explícita. Sem exportação automática nem telemetria. Autorização da empresa para fotos, voz e dados; minimizar dados pessoais. Biometria isoladamente não equivale a criptografia do banco. Política de retenção e exclusão. PDF identifica data, obra, natureza pessoal e origem; compartilhamento somente por ação do usuário.

## Conteúdo e validação
Fontes oficiais: Ministério do Trabalho e Emprego (NRs vigentes), legislação federal de atribuições, Fundacentro quando pertinente. Manter fonte, item, versão, data da consulta e estado de revisão em cada item; revisar coerência e aplicabilidade. Não inventar referências, não reproduzir material privado. Não liberar conteúdo técnico como validado sem conferência e revisão competente. DDS não equivale a treinamento obrigatório. Priorizar montagem de estruturas, prensamento, ferramentas abrasivas, soldagem, altura, içamento, bloqueio de energias, manutenção e atividades simultâneas.

## Etapas e status
- [x] Escopo consolidado.
- [ ] Fundação Android compilada e testada.
- [ ] Banco, migrações, segurança e backup testados.
- [ ] Módulos 1–17 integrados e completos.
- [ ] Conteúdo técnico completo e revisado; mais de 200 DDS.
- [ ] Testes de funcionamento, acessibilidade e compatibilidade.
- [ ] APK assinado e validado, documentação e entrega.

## Critério de liberação
Build limpo e reproduzível; instalação e atualização preservando dados; testes de CRUD, isolamento entre obras, persistência após reinício, rotação, telas pequenas/grandes, ausência de internet, busca, lembretes, exportação, backup/restore e biometria; referências verificadas, sem conteúdo placeholder e sem botão inoperante; nenhum defeito crítico conhecido. Não anunciar como completo antes de cumprir critérios. Assinatura de release protegida fora do Git, manter mesma chave para updates. Relatar resultados reais e limitações.

## Revisão aprovada — SST ONE Industrial Edition
- Evolução do escopo: controle operacional de trabalhadores, ASOs (metadados administrativos, sem dados clínicos), treinamentos e NRs; DDS com tema, data, responsável, fotos, participantes e assinatura manuscrita de presença; inspeções, evidências, relatório PDF e histórico integrado. Isso substitui a exclusão anterior desses controles específicos, mas não inclui gestão médica, estoque, folha, multiusuário ou sistemas empresariais amplos.
- Navegação em cinco áreas: Início, Campo, Gestão, Academia e Mais. Academia independente com aprendizado também vinculado aos checklists e guias. Identidade SST ONE, AMOLED preto e amarelo industrial, ilustrações vetoriais e contraste no tema claro.
- Critérios adicionais: controle de ASO/treinamento com prazo definido pelo documento e responsável, não inferir aptidão ou autorização, não armazenar diagnóstico; registro por obra, fotos em armazenamento privado, assinatura de presença não certificada, exclusão controlada, PDF com conteúdo e evidências; vínculo inspeção/irregularidade, agenda e diário derivados dos registros sem duplicação.
- Antes de utilização real de dados de terceiros: autorização, base legal e validação da política da empresa, proteção de acesso, criptografia e backup seguro. A implementação inicial não deve ser tratada como sistema oficial.
- Status: migração v2, interface, 24 temas iniciais, checklists, registros, assinaturas, fotos selecionadas, vencimentos visíveis e exportação implementados em código. Validação de build/dispositivo, mais de 200 DDS completos revisados, texto oficial integral offline, lembretes, backup protegido, biometria, trilhas completas, áudio, biblioteca PDF e demais requisitos continuam pendentes.
