/**
 * ============================================================================
 *  CONFIGURAÇÃO DO AMIGO SECRETO
 *  Edite este arquivo para colocar suas respostas e o vídeo da revelação!
 * ============================================================================
 *
 *  DICA:
 *  Aperte a tecla "E" no site para abrir o MODO EDITOR se quiser ajustar
 *  qualquer posição sobre a foto.
 */

window.AMIGO_CONFIG = {
  // 1. TELA DE ABERTURA (estilo ooo.agency)
  intro: {
    eyebrow: "EDIÇÃO ESPECIAL · 2026",
    title: "AMIGO SECRETO",
    subtitle: "Grupo Férias",
    buttonText: "ENTRAR NA SALA",
  },

  // 2. FOTO DA SALA
  roomImage: "./assets/sala.jpg",

  // 3. OS 3 EASTER EGGS (INVISÍVEIS NA FOTO — APARECE O "+" AO PASSAR O MOUSE)
  clues: [
    {
      id: "presa",
      number: "01",
      shortLabel: "SE FOSSE PRESA...",
      question: "Se fosse presa, qual seria o motivo?",
      answerHeadline: "Cúmplice por educação (mas chegou atrasada pro crime)",
      answerBody:
        "Aceitou dirigir na fuga porque não conseguiu dizer não — e ainda deixou o comparsa esperando na calçada.",
      tags: ["Não sabe dizer não", "Chega atrasada", "Fuga cancelada"],
      previewMedia: "",
      modalMedia: "./assets/01-presa.mp4",
      layout: "editorial",
      // Borboleta branca iluminada na árvore de Natal
      x: 43.5,
      y: 41.0,
      w: 6.5,
      h: 20.0,
    },
    {
      id: "cinco-anos",
      number: "02",
      shortLabel: "EM 5 ANOS",
      question: "Como estará em 5 anos?",
      answerHeadline: "Casa de praia, vista pro mar e um mordomo pro guarda-sol",
      answerBody:
        "Bem casada, milionária e vivendo o auge do conforto — em uma casa com um projeto bem específico.",
      tags: ["2031", "Vista pro mar", "Alto padrão"],
      previewMedia: "",
      modalMedia: "./assets/02-cinco-anos.mp4",
      layout: "editorial",
      // Rosto lá no vidro no fundo, canto esquerdo
      x: 8.5,
      y: 34.0,
      w: 6.0,
      h: 12.0,
    },
    {
      id: "tipo-homem",
      number: "03",
      shortLabel: "TIPO DE HOMEM",
      question: "Qual é o tipo de homem?",
      answerHeadline: "Realeza exigente (com bioimpedância obrigatória)",
      answerBody:
        "Vibe herdeiro de família tradicional, postura de castelo europeu — e uma cobrança bem específica antes de oficializar qualquer coisa.",
      tags: ["Sangue azul", "Bioimpedância", "Padrão específico"],
      previewMedia: "",
      modalMedia: "./assets/reizinho.mp4",
      layout: "editorial",
      // Caneca com a foto do grupo em cima do sofá
      x: 70.6,
      y: 83.4,
      w: 5.2,
      h: 10.5,
    },
  ],

  // 4. A TELA DO COMPUTADOR NO CENTRO — CHIADINHO DE SUSPENSE → REVELAÇÃO FINAL
  tv: {
    id: "tv-reveal",
    number: "04",
    shortLabel: "QUEM SERÁ?",
    suspenseLabel: "SINAL ENCRIPTADO",
    suspenseHint: "CLIQUE PARA REVELAR",
    // Opcional: vídeo/GIF de suspense rodando em loop dentro do monitor
    suspenseMedia: "",

    // REVELAÇÃO FINAL (quando clica no computador):
    // Coloque seu vídeo engraçado na pasta /assets (ex: "./assets/revelacao.mp4")
    revealVideo: "./assets/video-mari-editado.mp4",
    revealImage: "",
    revealName: "MARI",
    revealSubtitle: "É ELA MESMA!! 🎉",
    revealCaption: "A maior cabo eleitoral de Anápolis — 33400 é o número dele! 😂",

    // Posição exata do vidro da tela do monitor CRT bege na mesinha (4 cantos exatos)
    x: 36.28,
    y: 73.35,
    w: 3.42,
    h: 9.71,
    clipPath: "polygon(1.5% 0%, 100% 16%, 95.6% 100%, 0% 78.8%)",
  },
};
