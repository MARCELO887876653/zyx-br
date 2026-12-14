# ZYX BR

Adaptação independente do ZYX 1.4.0 (commit original 82a7f4c).
Copyright (c) 2026 Henry Wizzrd. Licença MIT: veja LICENSE.
Não é uma distribuição oficial do projeto original.

## Código e compilação

- Branch local: pt-br-android
- Android: com.zyxbr.player; nome ZYX BR.
- O arquivo src/i18n/pt-BR.ts contém o catálogo PT-BR, padrão para novas instalações.
- O catálogo foi traduzido automaticamente a partir de textos do repositório público, com revisão manual parcial. Não foi feita revisão visual de todas as telas.
- Atualizações OTA e identificação do projeto EAS original foram desativadas. O destino Sentry original foi removido; diagnósticos não são ativados por padrão.
- O backend Supabase e serviços de conteúdo do original não foram migrados. Textos fornecidos por servidores, nomes de músicas, usuários e mensagens de terceiros podem permanecer em outros idiomas. A identificação de URL zyx:// foi mantida por compatibilidade com o login original, mas instalações simultâneas podem disputar links; login e compartilhamento precisam ser testados.
- Não publique as alterações no repositório original. Utilize um fork/repositório próprio.

## Validação rápida no Termux

    cd ~/zyx
    npm ci
    node scripts/check-pt-br.cjs
    npx tsc --noEmit
    npx expo config --type introspect

Não há script de lint no package.json.

## APK pelo GitHub Actions (sem PC)

1. Envie a branch para seu próprio repositório GitHub. O workflow precisa estar presente na branch padrão para ser disparado manualmente.
2. Abra Actions → ZYX BR - APK Android → Run workflow.
3. O job compila pelo Gradle a partir do prebuild Expo e publica o artefato ZYX-BR-Android-arm64 contendo ZYX-BR-arm64.apk, seu SHA-256 e LICENSE.
4. O job verifica a assinatura e zipalign de 16 KB. A assinatura de teste usa a chave debug se não houver os quatro secrets ANDROID_KEYSTORE_* próprios. Para distribuir atualizações permanentes, configure e preserve uma chave própria.
5. Instale o APK no Galaxy A15 e valide abertura, reprodução autorizada de áudio, navegação, buscas, filas, cache, acessibilidade, login e consumo de memória. Nenhum ganho de FPS está homologado.

O Termux atual não tem Android SDK configurado. A compilação nativa local não foi validada; a rota recomendada é GitHub Actions em Ubuntu. O EAS é uma alternativa que exige configurar um projeto EAS próprio e perfil APK de distribuição interna; não use o projectId do ZYX original.
