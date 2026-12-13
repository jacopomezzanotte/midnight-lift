// Domande del questionario iniziale. Usate dalla pagina del cliente (questionario.html),
// dalla pagina coach (riepilogo) e dal programma schede (scheda automatica).
window.Q_GROUPS = ['Glutei','Quadricipiti','Femorali','Petto','Dorsali','Spalle','Bicipiti','Tricipiti','Polpacci','Addome','Adduttori/abduttori','Trapezi'];
window.Q_AREAS = ['Spalla','Gomito','Polso','Collo','Schiena alta','Schiena bassa','Anca','Ginocchio','Caviglia'];
window.QUESTIONS = [
  {k:'sesso', sec:'Su di te', q:'Sei…', t:'one', o:['Donna','Uomo','Preferisco non dirlo']},
  {k:'eta', sec:'Su di te', q:'Quanti anni hai?', t:'one', o:['Meno di 18','18-25','26-35','36-45','46-55','Più di 55']},
  {k:'obiettivo', sec:'Su di te', q:'Qual è il tuo obiettivo principale?', t:'one', o:['Aumentare la massa muscolare','Dimagrire / definirmi','Diventare più forte','Tonificare e rimodellare','Stare bene e in salute']},

  {k:'esperienza', sec:'La tua esperienza', q:'Da quanto ti alleni in palestra con continuità?', t:'one', o:['Non mi sono mai allenato','Meno di 6 mesi','6-12 mesi','1-3 anni','Più di 3 anni']},
  {k:'pausa', sec:'La tua esperienza', q:'Ti stai allenando in questo periodo?', t:'one', o:['Sì, con continuità','Ogni tanto','Sono fermo da 1-3 mesi','Sono fermo da più di 3 mesi']},
  {k:'scheda', sec:'La tua esperienza', q:'Che tipo di scheda seguivi?', t:'one', o:['Full body (tutto il corpo ogni volta)','Upper / Lower (sopra e sotto)','Push / Pull / Legs','Un gruppo muscolare al giorno','Corsi o allenamento funzionale','Senza una scheda precisa']},
  {k:'gg_prima', sec:'La tua esperienza', q:'Quanti giorni a settimana ti allenavi?', t:'one', o:['1','2','3','4','5','6','7']},
  {k:'durata_prima', sec:'La tua esperienza', q:'Quanto duravano i tuoi allenamenti?', t:'one', o:['Meno di 45 minuti','45-60 minuti','60-90 minuti','Più di 90 minuti']},
  {k:'reps', sec:'La tua esperienza', q:'Quante ripetizioni facevi di solito per serie?', t:'one', o:['4-6 (pesante)','6-10','8-12','12-15 o più','Non lo so']},
  {k:'recupero', sec:'La tua esperienza', q:'Quanto recuperavi tra una serie e l\'altra?', t:'one', o:['Meno di 1 minuto','1-2 minuti','2-3 minuti','Più di 3 minuti','Non lo so']},
  {k:'cedimento', sec:'La tua esperienza', q:'Quanto spingevi nelle serie?', t:'one', o:['Mi fermavo lontano dalla fatica','Arrivavo vicino al limite','Arrivavo spesso a cedimento','Non lo so']},
  {k:'tecnica', sec:'La tua esperienza', q:'Come valuti la tua tecnica negli esercizi base (squat, panca, stacco, rematore)?', t:'one', o:['Non li ho mai fatti','Da migliorare','Buona','Molto buona']},
  {k:'piaceva', sec:'La tua esperienza', q:'Cosa ti piaceva di più della tua vecchia scheda?', t:'many', o:['Esercizi con i pesi liberi','Macchinari','Cavi','Allenamenti brevi e intensi','Tanto volume','Varietà di esercizi','Niente in particolare']},

  {k:'gg_ora', sec:'Da adesso', q:'Quanti giorni a settimana vuoi allenarti adesso?', t:'one', o:['2','3','4','5','6']},
  {k:'giorni', sec:'Da adesso', q:'In quali giorni puoi venire in palestra?', h:'Scegli tutti quelli in cui potresti.', t:'many', o:['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'], min:1},
  {k:'durata', sec:'Da adesso', q:'Quanto tempo hai per ogni allenamento?', t:'one', o:['45 minuti','60 minuti','75 minuti','90 minuti o più']},
  {k:'attrezzi', sec:'Da adesso', q:'Dove ti allenerai?', t:'one', o:['Palestra completa','Palestra piccola','A casa con manubri','A casa senza attrezzi']},
  {k:'focus', sec:'Da adesso', q:'Su quali muscoli vuoi concentrarti di più?', h:'Al massimo 3.', t:'many', o:Q_GROUPS, max:3},
  {k:'meno', sec:'Da adesso', q:'Ci sono muscoli che vuoi allenare di meno?', t:'many', o:Q_GROUPS, none:'Nessuno'},
  {k:'cardio', sec:'Da adesso', q:'Vuoi fare anche cardio?', t:'one', o:['No','1-2 volte a settimana','3 o più volte a settimana']},

  {k:'infortuni', sec:'Salute', q:'Hai o hai avuto dolori o infortuni?', h:'Tocca le zone interessate.', t:'many', o:Q_AREAS, none:'Nessuno'},
  {k:'inf_stato', sec:'Salute', q:'Come stanno adesso?', t:'per', of:'infortuni', o:['Guarito, ma faccio attenzione','A volte fa male','Fa male adesso']},
  {k:'evita', sec:'Salute', q:'Ci sono esercizi che non puoi o non vuoi fare?', t:'many', o:['Squat con bilanciere','Stacco da terra','Panca piana con bilanciere','Lento avanti (spinte sopra la testa)','Affondi','Trazioni alla sbarra','Dip alle parallele','Leg press','Hip thrust','Rematore con bilanciere','Salti / pliometria'], none:'Nessuno'},
  {k:'sonno', sec:'Salute', q:'Quante ore dormi di solito?', t:'one', o:['Meno di 6','6-7','7-8','Più di 8']},
  {k:'stress', sec:'Salute', q:'Com\'è il tuo livello di stress in questo periodo?', t:'one', o:['Basso','Medio','Alto']},
  {k:'lavoro', sec:'Salute', q:'Che lavoro fai?', t:'one', o:['Seduto la maggior parte del tempo','In piedi o in movimento','Lavoro fisico pesante']},

  {k:'note', sec:'Ultima cosa', q:'Vuoi aggiungere qualcosa per il tuo coach?', h:'Facoltativo: puoi saltare.', t:'text', opt:true}
];
// Righe di riepilogo [domanda breve, risposta] per la pagina coach
window.qSummary = function(a){
  a = a || {};
  const rows = [];
  for (const q of QUESTIONS){
    let v = a[q.k];
    if (q.t === 'per'){ if (v && Object.keys(v).length) rows.push([q.q, Object.entries(v).map(([z,s])=>z+': '+s.toLowerCase()).join(' · ')]); continue; }
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    rows.push([q.q, Array.isArray(v) ? v.join(', ') : String(v)]);
  }
  return rows;
};
