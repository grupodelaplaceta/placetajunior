/* Registro compartido de modalidades por etapa educativa. */
(function () {
  'use strict';

  const catalogo = {
    infantil: {
      etiqueta: 'Infantil',
      edades: '3-5',
      tema: 'explora',
      tipos: ['numero_bloques', 'memoria', 'secuencia_visual', 'trazo', 'relacionar', 'series_dibujos', 'intruso', 'parejas', 'cuadricula', 'laberinto']
    },
    primaria: {
      etiqueta: 'Primaria',
      edades: '6-12',
      tema: 'descubre',
      tipos: ['test', 'calculo_mental', 'mapa_mundi', 'mapa_espana', 'code_blocks', 'cazador_errores', 'reloj', 'recta_numerica', 'grafico', 'balanza', 'ahorcado', 'anagrama', 'patrones', 'simetria', 'silabas', 'letras', 'frases', 'lectura', 'vf_rapido', 'ruleta_preguntas', 'geometria', 'dinero', 'vertical', 'abaco', 'horas', 'dados', 'tesoro', 'simetria_dibujo', 'patron_visual', 'batalla', 'tangram']
    },
    secundaria: {
      etiqueta: 'Secundaria',
      edades: '12+',
      tema: 'resuelve',
      tipos: ['code_retos', 'escape_room', 'simulacion', 'debate', 'investigacion', 'cazador_errores']
    }
  };

  function etapaDeEdad(edad) {
    const min = Number(String(edad || '').match(/\d+/)?.[0]);
    if (Number.isFinite(min) && min <= 5) return 'infantil';
    if (Number.isFinite(min) && min >= 12) return 'secundaria';
    return 'primaria';
  }

  window.PJModalidades = { catalogo, etapaDeEdad };
})();
