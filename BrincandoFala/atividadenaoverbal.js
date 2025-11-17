// Mapa de correções para pronúncia correta
const correcoes = {
    "sim": "sim",
    "nao": "não",
    "quero": "quero",
    "comer": "comer",
    "beber": "beber",
    "ir": "ir",
    "brincar": "brincar",
    "parar": "parar",
    "fazer": "fazer",
    "eu": "eu",
    "voce": "você",
    "fruta": "fruta",
    "agua": "água",
    "escola": "escola",
    "casa": "casa",
    "ajudar": "ajudar",
    "sentir": "sentir",
    "bravo": "bravo",
    "pai": "pai",
    "mae": "mãe",
    "pao": "pão",
    "carne": "carne",
    "parque": "parque",
    "cinema": "cinema",
    "triste": "triste",
    "cansado": "cansado",
    "medo": "medo",
    "quente": "quente",
    "frio": "frio",
    "refeicao": "refeição",
    "legumes": "legumes",
    "medico": "médico",
    "banheiro": "banheiro",
    "feliz": "feliz",
    "sono": "sono",
    "dor": "dor"
  };
  
  // Seleciona todas as células
  document.querySelectorAll('.celula').forEach(cel => {
    cel.addEventListener('click', () => {
      const img = cel.querySelector('img');
      let palavra = img.getAttribute('src').split('/').pop().split('.')[0].toLowerCase();
  
      // Aplica correção de pronúncia
      if(correcoes[palavra]) {
        palavra = correcoes[palavra];
      }
  
      // Cria a fala em português
      const fala = new SpeechSynthesisUtterance(palavra);
      fala.lang = 'pt-BR';
  
      // Tenta usar uma voz brasileira
      const vozes = speechSynthesis.getVoices();
      fala.voice = vozes.find(v => v.lang === 'pt-BR') || vozes[0];
  
      // Fala a palavra
      speechSynthesis.speak(fala);
    });
  });
  