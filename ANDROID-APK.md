# Gerar o APK de Operação Zona de Combate

O repositório agora possui um fluxo do GitHub Actions que empacota a versão web atual em um aplicativo Android usando Capacitor.

## Como gerar

1. Abra a aba **Actions** do repositório.
2. Entre em **Gerar APK Android**.
3. Toque em **Run workflow** e confirme em **Run workflow**.
4. Aguarde o trabalho terminar com status verde.
5. Abra a execução concluída e procure **Artifacts**.
6. Baixe `operacao-zona-de-combate-apk` e extraia o arquivo `app-debug.apk).
7. No Android, permita a instalação pelo navegador/gerenciador de arquivos quando solicitado e instale.

Também haverá uma nova compilação automática quando os arquivos principais do jogo forem alterados na branch `main).

## Importante

- Este primeiro APK é um empacotamento Android da versão web existente. Ele não converte o jogo em um projeto Unity nativo nem adiciona modelos 3D, mapas ou recursos AAA.
- O jogo continua carregando a biblioteca Three.js por CDN, então precisa de internet para iniciar corretamente.
- O arquivo gerado é um APK **debug**, adequado para teste e instalação manual. Para publicar na Google Play será necessário configurar assinatura de release e gerar um Android App Bundle (AAB).
- O GitHub Actions compila na nuvem. Não é necessário instalar o Unity no celular para gerar este APK.
