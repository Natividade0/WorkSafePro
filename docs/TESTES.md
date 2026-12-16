# Plano de testes

Status: testes de dispositivo e compilação ainda não executados.

## Fundação
- Compilar com JDK 17, Gradle 9.6.1 e SDK 35.
- Instalar APK em Android 26+ e versão recente; verificar abertura e navegação.
- Cadastrar duas obras, selecionar cada uma, criar notas e eventos diferentes; nenhum registro da outra obra deve aparecer.
- Marcar rotina em dois dias e duas obras; reiniciar e verificar independência e persistência.
- Criar, editar, concluir e excluir registros de agenda; confirmar exclusão antes da ação.
- Validar títulos vazios, obra repetida, tema persistente, rotação, teclado e fontes ampliadas.
- Modo avião: todas as funções implementadas continuam disponíveis.
- Não inserir dados sensíveis antes de implementar e testar proteção e backup.
- Não marcar os testes acima como aprovados sem evidência.

## Versão final
Executar também migração de banco de dados, restauração protegida, PDF, fotos e áudio, biometria, lembretes, busca, acessibilidade, verificação de conteúdo técnico, inspeções e integração diária. Registrar dispositivo, versão, resultado e evidência de cada teste.
