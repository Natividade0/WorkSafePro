# SST Pessoal

Aplicativo Android individual para apoio ao Técnico de Segurança do Trabalho, com ênfase em metalurgia e montagens industriais.

**Estado: desenvolvimento inicial (0.1.0). Não é a versão profissional final.** A base inclui cadastro e seleção de obras, rotina diária por obra/data, anotações, diário e agenda simples com persistência SQLite. O restante está especificado em [PLANEJAMENTO.md](PLANEJAMENTO.md). Não utilizar como autorização de serviço nem como substituto dos procedimentos da empresa.

## Ambiente
JDK 17, Android SDK 35, Gradle 9.6.1, Android Gradle Plugin 9.3.1. Aplicativo nativo Java, minSdk 26, pacote independente br.com.sstpessoal. Não há dependência de servidor ou IA.

```bash
git clone --single-branch --branch sst-pessoal https://github.com/Natividade0/WorkSafePro.git SSTPessoal
cd SSTPessoal
gradle :app:assembleDebug
```

O APK de depuração, quando compilado com sucesso, estará em app/build/outputs/apk/debug/app-debug.apk. Abra a raiz do projeto no Code on the Go. Use a instalação Gradle compatível do IDE ou a linha de comando acima, se disponível. Não há wrapper binário nesta etapa.

Atualização (dentro da pasta SSTPessoal):
```bash
git pull --ff-only origin sst-pessoal
```

A branch main do WorkSafePro permanece intacta. Não faça merge desta branch na main do projeto antigo. Registros pessoais ficam no armazenamento privado do aplicativo e não pertencem ao Git. Não envie registros corporativos ao repositório.
