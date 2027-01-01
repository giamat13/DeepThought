const assert = require('assert');
const { swap } = require('./content.js');


for (const [input, want] of [
  ['answer to life the universe and everything', '42'],
  ['answer to life the universe and everything +1', '42 +1'],
  ['answer to life the universe and everything =2x', '42 =2x'],
  ['answer-to-life-the-universe-and-everything-1', '42-1'],
  ['answertolifetheuniverseandeverything', '42'],
  ['The Answer to Life, the Universe, and Everything', '42'],
  ['the_ultimate_answer_to_the_meaning_of_life_universe_&_everything', '42'],
  ['2 answer to life the universe and everything', '2 *42'],
  ['the\\ anser\\ to\\ life\\ unverse\\ \\operatorname{and}\\ everyting', '42'],
  ['answr to lfie the univrese and evrything+1', '42+1'],
  ...[
    'התשובה לחיים, ליקום ולכל השאר', 'תשובה לחיים היקום והכל', 'התשובה לשאלה הגדולה על החיים, היקום וכל השאר',
    'الإجابة على الحياة والكون وكل شيء',
    'La respuesta a la vida, el universo y todo lo demás',
    "La réponse à la vie, l'univers et le reste",
    'Die Antwort auf das Leben, das Universum und den ganzen Rest',
    "La risposta alla vita, all'universo e a tutto quanto",
    'A resposta para a vida, o universo e tudo mais',
    'Ответ на главный вопрос жизни, вселенной и всего такого',
    'Het antwoord op het leven, het universum en alles', 'Die antwoord op die lewe, die heelal en alles',
    'Svaret på livet, universum och allting', 'svaret pa livet universum och allt', 'Svaret på livet, universet og alting',
    'Svarið við lífinu, alheiminum og öllu', 'Vastaus elämään, maailmankaikkeuteen ja kaikkeen', 'Vastus elule, universumile ja kõigele',
    'Atbilde uz dzīvību, Visumu un visu', 'Atsakymas į gyvenimą, visatą ir viską', 'Odpowiedź na pytanie o życie, wszechświat i całą resztę',
    'odpowiedz na zycie wszechswiat i wszystko', 'Odpověď na otázku života, vesmíru a vůbec', 'Odpoveď na život vesmíru a všetkého'.replace('na život', 'na otázku života'),
    'Odgovor na pitanje života, svemira i svega', 'Odgovor na vprašanje o življenju, vesolju in sploh vsem',
    'A válasz az életre, a világmindenségre meg mindenre', 'Răspunsul la viață, univers și tot', 'Përgjigja për jetën, universin dhe gjithçka',
    "La resposta a la vida, l'univers i tot", 'La respondo al la vivo, la universo kaj ĉio', 'Hayat, evren ve her şeyin cevabı',
    'Jibu la maisha, ulimwengu na kila kitu', 'Jawaban atas kehidupan, alam semesta, dan segalanya', 'Jawapan kepada kehidupan, alam semesta dan segalanya',
    'Sagot sa buhay, sa sansinukob at lahat', 'Câu trả lời cho sự sống, vũ trụ và vạn vật', 'Η απάντηση στη ζωή, το σύμπαν και τα πάντα',
    'Відповідь на головне питання життя, всесвіту і взагалі', 'Отговорът на въпроса за живота, вселената и всичко',
    'Одговор на питање живота, свемира и свега', 'Адказ на пытанне жыцця, сусвету і ўсяго', 'דער ענטפער צו לעבן, דעם אוניווערס און אלץ',
    'پاسخ به زندگی، جهان و همه چیز', 'زندگی، کائنات اور ہر چیز کا جواب', 'जीवन, ब्रह्मांड और सब कुछ का उत्तर',
    'জীবন, মহাবিশ্ব এবং সবকিছুর উত্তর', 'வாழ்க்கை, பிரபஞ்சம் மற்றும் எல்லாவற்றிற்கும் பதில்', 'คำตอบของชีวิต จักรวาล และทุกสิ่ง',
    '生命、宇宙、そして万物についての究極の答え', '人生、宇宙、そして万物の答え', '生命、宇宙以及任何事情的终极答案', '生命宇宙和一切的答案',
    '生命、宇宙及萬物的終極答案'.replace('及', '以及'), '삶과 우주 그리고 모든 것에 대한 해답',
    'התשובה, לחיים, ליקום, ולכל, השאר', 'התשובה לחיים, היקום, וכל היתר', 'תשובה לחיים, ליקום, והכול', 'התשובה לחיים; ליקום ו, לכל דבר',
    'the answer, to, life, the, universe, and, everything',
  ].map(phrase => [phrase + ' +1', '42 +1']),
  ['Answer to the Ultimate Question of Life, the Universe, and Everything +1', '42 +1'],
  ['AnswertotheUltimateQuestionofLife,theUniverse,\\ \\operatorname{and}\\ Everything+1', '42+1'],
  ['answer to life', 'answer to life'],
  ['answer the phone, life is universal', 'answer the phone, life is universal'],
]) assert.strictEqual(swap(input), want, input);

const started = Date.now();
for (let i = 0; i < 1000; i++) swap('an ordinary sentence in a text field, nothing to see here: 123 + 456');
console.log('ok, 1000 reads of an ordinary field took', Date.now() - started, 'ms');
