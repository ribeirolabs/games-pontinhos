const TEXTS: Record<string, string> = {
  'no-room': 'Essa sala não existe ou já fechou',
  full: 'Essa sala já tem dois jogadores',
  playing: 'O jogo dessa sala já começou',
  removed: 'Você saiu dessa sala',
  elsewhere: 'O jogo está aberto em outra aba',
  'old-version': 'O jogo mudou. Atualize a página',
  'too-many-tries': 'Muitas tentativas. Espere um minuto',
  'no-signal': 'Sem conexão. Tente de novo',
}

export const problemText = (code: string) => TEXTS[code] ?? 'Algo deu errado. Tente de novo'
