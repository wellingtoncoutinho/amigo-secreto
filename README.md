# Amigo Secreto — Sala Interativa

Slide interativo estilo **ooo.agency** para apresentação de Amigo Secreto.

## Como personalizar com sua foto, respostas e vídeo

1. **Coloque seus arquivos na pasta `assets/`**:
   - Sua foto da sala: ex. `assets/minha-sala.jpg`
   - Seu vídeo engraçado da revelação na TV: ex. `assets/revelacao.mp4`
   - (Opcional) Vídeo/GIF de suspense na TV antes do clique: ex. `assets/tv-suspense.mp4`
   - (Opcional) Fotos ou mini-vídeos para as 4 perguntas!

2. **Edite o arquivo `config.js`**:
   - Troque `roomImage` para `"./assets/minha-sala.jpg"`
   - Edite as 4 perguntas/respostas (`clues`) e a revelação (`tv.revealVideo`, `tv.revealName`, etc.)

3. **Ajuste as posições em cima da sua foto (Modo Editor)**:
   - Com o site aberto, entre na sala e aperte a tecla **`E`** (ou clique em **Ajustar sala** no canto superior direito).
   - Arraste as 4 caixas das pistas e a tela da TV exatamente para cima dos lugares certos da sua foto, e redimensione puxando o canto **`↘`**.
   - As posições ficam salvas automaticamente no navegador; clique em **Copiar coordenadas (JSON)** para colar permanentemente no `config.js` antes de subir no Git/Vercel!

## Atalhos durante a apresentação

- **`Enter`**: Entrar na sala
- **`1` a `4`**: Abrir direto cada uma das 4 perguntas
- **`5`**: Abrir a TV da revelação final
- **`ESC`**: Voltar para a sala
- **`E`**: Ligar/desligar o Modo Editor de posições

## Como subir na Vercel depois

Como é um projeto 100% estático (HTML + CSS + JS), basta subir essa pasta para um repositório no GitHub e importar na Vercel — não precisa de nenhum comando de build!
