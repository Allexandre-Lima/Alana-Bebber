// Os 14 trabalhos do anel (seleção aprovada no documento de identidade).
// avg = cor média da foto, mostrada até a textura carregar.
export const WHATSAPP = '5541997507119';
export const INSTAGRAM = 'https://www.instagram.com/alana.bebber/';

export const WORKS = [
  { code: 'DXE6ByqESlf', title: 'Onça e filhote “Yuri”', cat: 'Realismo pontilhado', local: 'Braço', year: '2026', tech: 'Pontilhismo e fine line', note: 'Uma homenagem de mãe para filho: a onça e o filhote em pontilhado, com lírios e o nome em letra cursiva. Um dos trabalhos favoritos da Alana.', thumbs: 4, avg: '#815a54', video: false },
  { code: 'DEtLX5ev-OV', title: 'Rosas e borboletas', cat: 'Floral', local: 'Antebraço', year: '2025', tech: 'Fine line', note: 'Rosas abertas e borboletas acompanhando o desenho do antebraço, do pulso até perto do cotovelo, em traço fino e sombra suave.', thumbs: 4, avg: '#92847e', video: true },
  { code: 'DPBt_9IDa-Q', title: 'Lírios no braço', cat: 'Floral', local: 'Braço e ombro', year: '2025', tech: 'Fine line', note: 'Lírios subindo pelo braço até o ombro, com a frase “Pra quem tem fé a vida nunca tem fim” na lateral. O trabalho preferido da Alana.', thumbs: 4, avg: '#938687', video: true },
  { code: 'DWO4m6QEX31', title: 'Ramo de lírios', cat: 'Floral', local: 'Costas', year: '2026', tech: 'Fine line', note: 'Um ramo de lírios que acompanha a linha das costas, leve e alongado, pensado para o movimento do corpo.', thumbs: 3, avg: '#957e73', video: false },
  { code: 'DCFrppSP0CF', title: 'Borboleta', cat: 'Minimalista', local: 'Braço', year: '2024', tech: 'Fine line', note: 'Uma borboleta pequena e delicada na parte de trás do braço. Prova de que um traço simples também pede mão firme e leve.', thumbs: 4, avg: '#8c6d5c', video: true },
  { code: 'DLBbG5pPpeE', title: 'Floral com mandala', cat: 'Pontilhismo', local: 'Ombro e braço', year: '2025', tech: 'Pontilhismo e fine line', note: 'Flores com mandalas em pontilhismo, o estilo que a Alana passou a acrescentar ao portfólio floral em 2025.', thumbs: 4, avg: '#695458', video: true },
  { code: 'DCU6MPjvHV6', title: 'Que seja infinito', cat: 'Lettering', local: 'Coxa', year: '2024', tech: 'Script fino', note: '“Que seja infinito tudo aquilo que me faz bem”: uma frase contínua em letra cursiva, contornando a coxa.', thumbs: 4, avg: '#9e7c66', video: true },
  { code: 'C2mtZzEuPj-', title: 'Gatinho com flores', cat: 'Floral', local: 'Antebraço', year: '2024', tech: 'Fine line e sombreado', note: 'Um gatinho entre flores, em fine line com sombreado. Foi a primeira tatuagem da cliente.', thumbs: 2, avg: '#938c91', video: false },
  { code: 'CxgOEuoJssL', title: 'Tigre com flores', cat: 'Sombreado', local: 'Coxa', year: '2023', tech: 'Fine line e sombreado', note: 'O rosto de um tigre de olhos azuis entre lírios e peônias, um trabalho grande e cheio de detalhe na coxa.', thumbs: 4, avg: '#7b6c65', video: true },
  { code: 'DgJQtu6Kd3U', title: 'Fênix com lírios', cat: 'Fechamento', local: 'Costas', year: '2026', tech: 'Fine line e sombreado', note: 'Uma fênix de asas abertas nas costas, com lírios e pingentes. Do decalque ao resultado, em sessões.', thumbs: 4, avg: '#9b806f', video: true },
  { code: 'DfbJr6GkWJj', title: 'Lírios nas costas', cat: 'Floral', local: 'Costas', year: '2026', tech: 'Fine line', note: 'Um ramo de lírios descendo pelas costas, com folhas longas e traço contínuo.', thumbs: 3, avg: '#947d87', video: false },
  { code: 'DgBrZWAGmx2', title: 'Floral no antebraço', cat: 'Floral', local: 'Antebraço', year: '2026', tech: 'Fine line e sombreado', note: 'Flores e uma borboleta ao longo do antebraço, com sombreado suave para dar volume sem pesar.', thumbs: 2, avg: '#92827e', video: false },
  { code: 'DCuCPSjvXpy', title: 'Flores que acolhem', cat: 'Floral', local: 'Lombar', year: '2024', tech: 'Fine line e sombreado', note: 'A cliente queria disfarçar uma mancha que a incomodava. O desenho foi escolhido para se encaixar no local e virar outra coisa.', thumbs: 4, avg: '#6a5b54', video: true },
  { code: 'DgOf-N0qmn2', title: 'Lírio e frase na coluna', cat: 'Floral e lettering', local: 'Costas', year: '2026', tech: 'Fine line', note: 'Um lírio grande nas costas com uma frase em letra cursiva acompanhando a coluna.', thumbs: 4, avg: '#ac8466', video: true },
];

export const START_INDEX = 2; // 03, lírios no braço, abre sob o marcador
export const pad = (n) => String(n).padStart(2, '0');
export const igLink = (w) => `https://www.instagram.com/p/${w.code}/`;
export const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
