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

  // 3. OS 4 EASTER EGGS (TRILHA SEQUENCIAL)
  clues: [
    {
      id: "coisas-lembram",
      number: "01",
      shortLabel: "COISAS QUE LEMBRAM",
      question: "Coisas que lembram a pessoa",
      answerHeadline: "",
      answerBody: "",
      tags: [],
      previewMedia: "",
      modalMedia: "",
      layout: "moodboard",
      items: [
        {
          label: "Esporte favorito",
          image: "./assets/moodboard/piscina.jpg",
        },
        {
          label: "Almoço íntimo",
          image: "./assets/moodboard/familia.jpg",
        },
        {
          label: "CEP fixo",
          image: "./assets/moodboard/caca.jpg",
        },
      ],
      // Caneca com a foto do grupo em cima do sofá
      x: 70.6,
      y: 83.4,
      w: 5.2,
      h: 10.5,
    },
    {
      id: "presa",
      number: "02",
      shortLabel: "SE FOSSE PRESA...",
      question: "Se fosse presa, qual seria o motivo?",
      answerHeadline: "Cúmplice por educação (mas chegou atrasada pro crime)",
      answerBody:
        "Aceitou dirigir na fuga porque não conseguiu dizer não, e ainda deixou o comparsa esperando na calçada.",
      tags: [],
      previewMedia: "",
      modalMedia: "./assets/01-presa.mp4",
      layout: "editorial",
      // Cachorrinho natalino embaixo da árvore de Natal
      x: 45.2,
      y: 76.5,
      w: 6.5,
      h: 9.0,
    },
    {
      id: "tiktok",
      number: "03",
      shortLabel: "REPUBLICADOS DO TIKTOK",
      question: "De quem são esses republicados do TikTok?",
      answerHeadline: "O algoritmo nunca mente",
      answerBody:
        "Três republicados direto do perfil — assista e tente descobrir quem deu repost nisso.",
      tags: [],
      previewMedia: "",
      modalMedia: "",
      layout: "tiktok",
      tiktokDurationSec: 6,
      tiktokVideos: [
        "./assets/tiktok/tiktok-1.mp4",
        "./assets/tiktok/tiktok-2.mp4",
        "./assets/tiktok/tiktok-3.mp4",
      ],
      // Rosto lá no vidro / janela no fundo, canto esquerdo
      x: 8.5,
      y: 34.0,
      w: 6.0,
      h: 12.0,
    },
    {
      id: "tipo-homem",
      number: "04",
      shortLabel: "TIPO DE HOMEM",
      question: "Qual é o tipo de homem?",
      answerHeadline: "Realeza exigente (com bioimpedância obrigatória)",
      answerBody:
        "Vibe de herdeiro tradicional e com cobranças bem específicas antes de oficializar algo.",
      tags: [],
      previewMedia: "",
      modalMedia: "./assets/reizinho.mp4",
      layout: "editorial",
      // Borboleta branca iluminada na árvore de Natal
      x: 43.5,
      y: 41.0,
      w: 6.5,
      h: 20.0,
    },
  ],

  // 4. A TELA DO COMPUTADOR NO CENTRO — CHIADINHO DE SUSPENSE → REVELAÇÃO FINAL
  tv: {
    id: "tv-reveal",
    number: "05",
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
    revealCaption: "A maior cabo eleitoral de Anápolis — 33400 é o número dele!",

    // Posição exata do vidro da tela do monitor CRT bege na mesinha (4 cantos exatos)
    x: 36.28,
    y: 73.35,
    w: 3.42,
    h: 9.71,
    clipPath: "polygon(1.5% 0%, 100% 16%, 95.6% 100%, 0% 78.8%)",
  },

  // 5. MODO TRILHA + ELIMINAÇÃO NA FOTO DO GRUPO
  elimination: {
    enabled: true,
    image: "./assets/grupo-montagem.jpg",
    totalSuspects: 9,
    // Quantas pessoas eliminar após cada pista (01 -> 2, 02 -> 2, 03 -> 2, 04 -> 2 = 8 eliminados -> sobra 1!)
    rounds: [2, 2, 2, 2],
    // Posições (%) dos 10 rostos na foto-montagem (640x640)
    faces: [
      { id: "f1", x: 19.5, y: 24.5, size: 15.5 },
      { id: "f2", x: 33.2, y: 18.2, size: 15.5 },
      { id: "f3", x: 50.5, y: 22.8, size: 15.5 },
      { id: "f4", x: 60.5, y: 31.2, size: 13.5 },
      { id: "f5", x: 68.8, y: 23.0, size: 15.5 },
      { id: "f6", x: 81.8, y: 24.5, size: 14.5 },
      { id: "f7", x: 27.2, y: 50.5, size: 14.5 },
      { id: "f8", x: 45.2, y: 54.0, size: 15.5 },
      { id: "f9", x: 62.6, y: 55.2, size: 14.5 },
      { id: "f10", x: 80.5, y: 55.8, size: 15.5 },
    ],
  },
};
