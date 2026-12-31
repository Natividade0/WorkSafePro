# SST Campo • Android

Versão piloto da branch `sst-pessoal`. Projeto novo para Android 9 ou superior com WebView atualizado. Instalado em br.com.sstpessoal.campo. O SST ONE antigo continua separado e não há importação dos bancos antigos.

## Compilar

Use a raiz do projeto no Code on the Go, ou JDK 17, SDK 36 e Gradle 8.9 com `gradle :app:assembleDebug :app:lintDebug`. A automação da branch gera o artefato SST-Pessoal-debug. A primeira compilação requer internet. O aplicativo não solicita acesso à internet.

## Primeiro uso

1. Crie uma conta local. Abra Conta, confira a razão social e o endereço com a empresa e configure a obra padrão. A marca enviada e o CNPJ foram pré-preenchidos. Não há vínculo institucional presumido.
2. Ative a biometria em Conta e permita os avisos em Agenda. Qualquer biometria aceita pelo aparelho pode desbloquear uma conta habilitada. Use somente em dispositivo de confiança. Sessões podem ser restauradas por até 12 horas quando Manter conectado está marcado e o Android tem bloqueio de tela. Sair encerra a sessão; a chave local fica protegida pelo Android Keystore.
3. Cadastre obras e colaboradores. Em Equipe abra a ficha para lançar um prazo, integração ou treinamento. Use datas verificadas. As notificações são genéricas, agrupadas por dia e dependem das restrições do Android. Confira a agenda manualmente.
4. Entregue EPI diretamente, sem cadastro de estoque. Se quiser baixar do estoque, selecione essa opção e registre entradas. Saldo por nome e CA. Confira modelo e tamanho manualmente. Para DDS, registre tema, equipe, foto autorizada e assinaturas. Os modelos de inspeção são pontos de partida editáveis, não cobrem toda situação. APR é um registro auxiliar e não libera serviços. A partir da versão 1.7.1, não é possível criar ou editar permissões de trabalho (PT); registros e rascunhos anteriores permanecem disponíveis somente para consulta e exportação.
5. Registros permite pesquisar, exportar em lote, conferir arquivos e criar revisões. O QR guarda código, revisão e resumo do registro. Compare o texto lido por leitor externo com o registro local. O verificador do PDF compara um resumo interno, sem autenticar o emissor. Assinaturas manuscritas, QR e hash não equivalem a certificado digital. Anexos PDF são guardados em separado e podem ser extraídos na ficha.
6. Em Conta exporte um .sst para uma pasta protegida, inclusive via provedor de documentos se disponível. Restaure no login com a senha usada na data da cópia. Se a conta existir, a senha local também é exigida e os dados serão substituídos após confirmação. A cópia diária, quando ativada, ocorre no primeiro acesso ou gravação do dia. Faça outra cópia manual antes de trocar de aparelho ou desinstalar. Não há recuperação remota ou sincronização.

## Limites do piloto

Validar com registros fictícios antes de cadastrar pessoas reais. Obter autorização da empresa para uso, tratamento de dados e imagens, revisar os modelos com os responsáveis e definir guarda e exclusão antes de substituir documentos. O banco criptografado local (WebCrypto, PBKDF2 e AES-GCM) é regravado inteiro. Muitas fotos ou lotes grandes podem esgotar a memória. Backup e teste de restauração são essenciais. Datas de aviso sem identificação ficam nas preferências do sistema. PDFs exportados são arquivos comuns sem senha. Cópias temporárias de exportação compartilhada e câmera podem permanecer no cache privado até limpeza. Não enviar registros ao GitHub.

## Testar

Na raiz com Node 22+ execute `node tests/test.cjs`. Para incluir PDF, use `LOGO=/caminho/logo.jpg node tests/test.cjs` com um JPEG de teste. As verificações com DOM simulado não substituem os testes Android. Validar câmera, rotação, biometria, notificações após reinício, negação de permissões, restauração em outro aparelho e lotes com fotos.

A interface fica em app/src/main/assets. vendor.js.gz contém pdf-lib, dependências e QRCode de Kazuhiko Arase em pacote CommonJS local, servido descomprimido pelo aplicativo. Licenças nos arquivos da raiz.

## Interface 1.2

O botão + abre os atalhos de registro. A inicial abre Conta. A interface é sempre clara. A marca empresarial permanece nos documentos e no cadastro da empresa. A obra padrão é opcional. Gestão dá acesso à central de registros, relatórios e demais ferramentas.

A rotina inclui registros de trabalho com prazo hoje ou, sem prazo, data de hoje. Fichas de colaborador, obras, itens arquivados e não aplicáveis ficam fora da conta. Com prazo, só entra como concluído um registro finalizado na situação Concluído. Sem prazo, basta finalizar. Toque no indicador para consultar a lista. O sino reúne avisos de prazo, estoque, inspeções e backup.

Para inspecionar, identifique o equipamento, abra Iniciar inspeção e responda um item por vez. O retorno à ficha mantém as respostas em memória. Salve o rascunho ou finalize para gravar no aparelho. O editor de modelo continua disponível. O botão de voltar fecha o painel sobreposto antes de sair da ficha.

Para verificar a navegação em Chrome com dados descartáveis execute `python3 tests/ui.py` na raiz. O teste carrega os arquivos da interface em um servidor temporário local e não inclui seus dados de teste no APK.

A agenda marca atividades registradas e prazos. Nos lembretes, a hora da agenda é opcional e independente da hora de cadastro. Avisos do Android continuam agrupados por dia. O ícone de calendário abre as opções de voltar para hoje, consultar todos os prazos e ativar notificações.

O arquivo de prévia do GitHub Actions mostra dados de teste e quatro telas renderizadas no Chrome. O aplicativo usa apenas os registros da conta local.

## Interface 1.3
- Catálogos ilustrados de equipamentos e EPIs, busca, seleção dentro das fichas e fotos próprias para itens cadastrados. As ilustrações são referências visuais, não especificações técnicas.
- Configurações agrupadas de perfil, obra padrão, animações, desfoque, avisos iniciais, acesso, documentos e backups.
- Confirmações internas com vidro e desfoque, com descarte explícito; voltar mantém o rascunho automático. Permissões do Android continuam sendo exibidas pelo sistema.
- Preferências e catálogos são armazenados no backup criptografado da conta; registros antigos não precisam de migração.

## Versão 1.4 • Fluxos e estabilidade
- Cópia automática criptografada por conta, após pausa curta na digitação, também quando a interface sai de primeiro plano. O botão “Continuar rascunho” recupera a última cópia concluída; o salvamento explícito continua gerando um registro. Backups exportados incluem a recuperação. Uma ficha em edição por vez.
- Central de prazos: vencidos, hoje, próximos 30 dias, futuros, sem prazo e concluídos. Antecedência padrão configurável; datas são informadas conforme documentos reais. O job do Android envia aviso genérico no máximo uma vez ao dia e pode ser adiado pelo sistema. Concluir e renovar lembretes preserva o histórico.
- Entrega de vários EPIs com uma assinatura por participante e validação agregada de estoque quando selecionado. Seleção múltipla no DDS; ficha individual organizada.
- Inspeções com desvios geram uma pendência vinculada em rascunho, sem inventar prazo ou ação corretiva; a central mostra o que ainda precisa ser definido.
- Índice para PDFs em lote e relatório diário dos registros finalizados, preservando a identidade documental e a integridade do arquivo.
- SDK 36 de compilação (mantido o target 34 e o AGP existente, conforme teste no Code On The Go). O LogSender injetado pelo IDE não é necessário no app: manifest debug e recurso desativam a inicialização e o serviço, e a configuração pede desligamento quando suportado. A interface Android recupera falhas do renderizador, e os lembretes são tratados defensivamente. O erro específico do aparelho requer confirmação em uso real.

## Versão 1.5 • Biblioteca de DDS
- 93 temas essenciais offline, incluindo 16 de trabalho em altura e 12 campanhas (uma por mês). Os 300 IDs originais seguem acessíveis internamente para histórico. Cada tema tem situação de campo, medidas, perguntas de discussão, contexto, encerramento e referências gerais para consulta.
- 16 desenhos conceituais reutilizados por assunto; não são esquemas técnicos, especificações nem instruções de montagem. Valide materiais e procedimentos com os responsáveis da empresa. O DDS não substitui capacitação obrigatória ou autorização de trabalho.
- Busca sem acentos, filtros de categoria, mês e utilização, favoritos, temas pessoais e histórico por registros finalizados. Escolher um tema preenche uma ficha editável, com as assinaturas e evidências reais coletadas separadamente. A duração sugerida é apenas uma estimativa e deve ser ajustada ao diálogo efetivo.
- Favoritos, temas pessoais e vínculo do registro com o tema integram o backup local já existente. O PDF de DDS apresenta o conteúdo em seção própria, com assinaturas e evidências separadas. Não foram alterados registros anteriores.

## Versão 1.6 • DDS de leitura completa
- Todos os 300 IDs foram conservados. O conteúdo editorial foi ampliado por tema (mecanismo, três sinais de alerta, decisão e três erros específicos), com roteiro estruturado em 11 ou 12 seções e caso prático, perguntas, medidas e referências. O tema introdutório NR-35 usa o modelo integral aprovado. O roteiro usa orientação comum à categoria contextualizada com os dados individuais; não corresponde a 300 pareceres técnicos independentes.
- 75 novas ilustrações conceituais em três atlas, além das imagens de catálogo existentes, com seleção por assunto, fluxograma de discussão individual e desenhos de efeito pendular/distância livre quando pertinentes. Imagens não são fotografias reais do serviço nem instruções de dimensionamento.
- Leitor com tamanho inicial de 19 px, ajustável a 21 ou 23 px; índice de seções, texto armazenado integralmente na ficha e PDF em corpo maior. Ilustrações do tema são separadas da evidência fotográfica e somente exportadas com registro de nova edição sem alteração do texto/título. Rascunhos, registros, favoritos e temas pessoais anteriores não são reescritos.
- A fonte editorial está em scripts/dds-editorial.tsv; para regenerar a extensão estática, execute `node scripts/compile-dds.cjs`. O teste verifica quantidade, palavras por artigo, imagens e cobertura de todos os IDs. Valide tecnicamente a aplicabilidade das medidas à atividade com a organização.


### 1.8.0 — melhoria da rotina pessoal, sem IA
- Sugestões de CA e identificação de equipamento baseadas em registros finalizados locais; não preenchem automaticamente CA de um EPI novo nem respostas de inspeção. Setor sugerido somente quando há unidade padrão correspondente.
- Campos de antecedência, correção, detalhes do EPI e mensagens de validação contextualizados. Avisos de possíveis duplicidades permitem confirmar homônimos ou registros legítimos.
- Desfazer a última remoção de uma evidência, participante, EPI adicional ou item de checklist por nove segundos, enquanto a ficha estiver aberta. Assinaturas invalidadas exigem nova coleta.
- Importação de até dez imagens por vez pela galeria (sujeita ao seletor Android), até 15 MB por arquivo; fotos preservam a proporção com limite de 2048 px e JPEG 90%. Anexos PDF não são recomprimidos.
- Exportação com nome legível, data, código e revisão, sem o nome do colaborador. Prévia nativa permite salvar e compartilhar o mesmo PDF.
- Cópia automática criptografada mais rápida (220 ms; imediata em ações importantes); gravação da ficha e limpeza da recuperação em uma única transação. A cópia manual inclui a última edição disponível. Interrupções abruptas ainda podem afetar alterações que não chegaram ao armazenamento.
- Sem chamadas a serviços de IA, OCR ou voz. Identidade, layout, módulos e registros existentes preservados.


### 1.9.0 — guia e dicas de uso
- Tutorial offline em onze capítulos com exemplos de uso e instruções passo a passo. Aparece no primeiro acesso da conta neste aparelho (inclusive uma vez após a atualização), mantém o capítulo em caso de interrupção e pode ser pulado ou concluído.
- Em Configurações > Ajuda e dicas de uso, é possível rever qualquer capítulo e desligar as dicas de uso independentemente dos avisos de vencimentos.
- Sugestões contextuais não modais, somente com a conta aberta em uma tela pertinente. A primeira sugestão pode aparecer após 24 horas do fechamento do tutorial; no mínimo 48 horas entre sugestões, e cada sugestão automática aparece uma única vez por conta neste aparelho. Fecha automaticamente após 14 segundos ou pelo botão de fechar.
- O guia e as impressões de dicas são guardados localmente por conta; não são notificações push, não usam IA, não enviam dados e não criam novos módulos. Alertas de prazo e campos em edição têm prioridade.

### 2.0.0 — rotina de campo mais rápida
- Entrega compacta de vários EPIs, com CA e quantidade lado a lado; opções secundárias recolhidas. Repetição de itens cria uma entrega independente e exige nova assinatura.
- Início com inspeções em rascunho, registros recentes e acesso direto ao histórico.
- Inspeção com avanço opcional ao marcar Conforme, observação e ação corretiva separadas; desvios continuam requerendo avanço manual.
- DDS em tela cheia, com ilustrações de temas originais distribuídas por seção no PDF.
- Barra de salvamento e finalização acessível durante a edição, maior contraste; sem IA nem serviços externos.

### 2.1.0 — Guia de Campo
- 19 aulas, 18 resumos normativos com referência oficial e versão consultada (30/12/2026), e 27 exercícios com justificativa (8 cenários ilustrados).
- Consulta rápida por equipamento, atividade e NR; favoritos, progresso, histórico, última aula e resultados por conta, no banco local criptografado e no backup.
- Acesso contextual sem abandonar a ficha de inspeção, DDS ou catálogo. Modo claro/escuro independente da identidade branca do app.
- Conteúdos e imagens offline. Endereços oficiais disponíveis para copiar e consultar com conexão quando necessário. Não é treinamento obrigatório nem autorização de serviço; não inclui emissão de PT/PET.
- Corrige a barra de ações da versão 2.0: posicionamento no viewport e sem transformação animada do formulário.

### 2.2.0 — Integração e fluxo de campo

- Minha rotina separa desvios abertos (inclusive sem prazo), prazos vencidos, compromissos de hoje e próximos 30 dias. Registros recentes identificam o colaborador ou equipamento e abrem diretamente a ficha.
- A inspeção gera um desvio vinculado ao documento de origem; o histórico do equipamento utiliza o conjunto unidade, tipo e identificação do patrimônio. Sem unidade informada, o usuário deve conferir se o patrimônio é realmente o mesmo. Não há migração destrutiva nem autorização automática de serviço.
- Desvios percorrem Em aberto → Em correção (ação, responsável, prazo) → Aguardando verificação (correção informada) → Resolvido (descrição da verificação e responsável). É possível retornar para correção; fotos e anexos podem ser acrescentados antes do encerramento. Revisões e evidências originais são preservadas. Estados antigos permanecem legíveis; encerramentos antigos não são convertidos em verificações retroativas.
- A ficha de colaborador mantém prazos, documentos e entregas; a repetição de EPI continua exigindo nova seleção e assinatura. O histórico aceita buscas por informações dos itens de inspeção e entrega. Inspeções com desvios abrem a biblioteca de DDS filtrada por categoria relacionada (regra local).
- Guia de Campo: consulta por atividade, fichas expansíveis, sinais de alerta, exemplos ilustrativos, glossário, recentes e favoritos, biblioteca de NRs, navegação de volta por contexto, posição de leitura por aula e questões visuais com alternativas mais plausíveis. O conteúdo técnico e as fontes da edição 30/12/2026 continuam disponíveis offline; figuras são conceituais. O tema escuro segue isolado no guia.
- Testes: regras de fluxo e revisões, bloqueio de encerramento sem verificação, retorno à correção, identidade do equipamento, prioridade da rotina e recuperação/backup. Automação inclui interação real em Chrome a 340, 390 e 920 px, compilação e lint Android. O teste físico de câmera, biometria e notificações no aparelho permanece necessário.

### 2.3.0 — Atuação pessoal e evidências

- Comunicação e nova cobrança no desvio: pessoa/função, canal, relato, situação (aguardando retorno, comunicação relatada, retorno informado, confirmação documentada), resposta e comprovante opcional. Confirmação documentada exige relato e algum comprovante; o app não autentica seu conteúdo. Não há assinatura ou aprovação obrigatória de terceiros. Anotações são registros DIA finalizados e vinculados à versão de origem, não sobrescrevem o desvio. O Diário reúne registros e revisões com filtros, datas do fato e de lançamento.
- Desvios vencidos entram no resumo inicial e no total de pendências do dia, sem duplicar revisões de um mesmo desvio. As situações do desvio são normalizadas nas fichas, histórico e PDF. A busca por atividade usa aliases e correspondência ponderada de termos, sem IA.
- PDF inclui arquivos PDF anexos como arquivos incorporados, com páginas copiadas ao final quando legíveis; o original incorporado permanece disponível mesmo se não puder ser renderizado. O relatório é identificado como registro profissional pessoal, sem implicar aprovação ou ciência da empresa.
- Pacote ZIP (salvar pelo seletor Android) inclui relatório com revisões vinculadas, anexos, fotos disponíveis, manifesto com identificadores, data, responsável, hashes e referências. Arquivos repetidos são deduplicados por hash. A Central de registros verifica o ZIP próprio do app, incluindo CRC, diretório e manifesto SHA-256, além dos PDFs. Novas imagens armazenam os bytes recebidos em separado da imagem de visualização; imagens antigas só contêm as versões já redimensionadas. Limites de exportação são informados antes de gerar um pacote excessivamente grande. ZIP e PDFs exportados não são cifrados; backups de conta continuam criptografados.
- Timestamps e assinatura desenhada representam o relato e o relógio local; hashes permitem detectar diferenças de bytes, não provar autoria, data, aprovação, envio ou veracidade. Sem isenção de responsabilidade. Não altera dados antigos ou hashes já armazenados.
- Testes isolados incluem comunicações sucessivas, correção/verificação, arquivo PDF real anexado e conferido byte a byte, foto original, ZIP com CRC e manifesto verificado, backup cifrado e restauração. Testes em Chrome e lint/compilação Android executados pelo CI; validação no aparelho continua necessária.

### 2.4.0 — Obsidian Glass
- Tema preto como padrão, com opção de tema claro em Gestão → Conta → Aparência e perfil. Preferência armazenada junto à conta local; sem alteração nos registros existentes.
- Sistema de superfícies translúcidas, verde/azul/laranja/vermelho/violeta, cores semânticas, navegação e modais com desfoque, formulários, catálogo, DDS, Diário e Guia de Campo. O Guia pode manter tema de leitura próprio.
- Barras de sistema Android acompanham o tema; PDFs, fotos originais, ilustrações educativas e assinaturas preservam sua representação.

### 3.0 — experiência de campo

- Navegação por Início, Registros, Agenda e Guia. Perfil concentra equipe, diário, ferramentas, lixeira e configurações.
- Fluxos mais compactos, ação principal fixa nos formulários, retorno por contexto e retomada do item da inspeção.
- Orientações e prazo/responsável propostos no fluxo de desvio, sem certificar correção.
- Tema AMOLED e tema claro; ilustrações de produtos são referências visuais, não identificação técnica nem homologação.
- Lixeira criptografada no mesmo banco: arquivamento reversível dos registros finalizados elegíveis, sem alterar seu conteúdo ou hash. Exclusão permanente somente de rascunhos não vinculados. Compromissos pendentes, colaboradores, registros de estoque e evidências vinculadas continuam disponíveis. Backups anteriores permanecem intactos; o formato anterior é aceito.
