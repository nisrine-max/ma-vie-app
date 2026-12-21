// Contenu de départ : rubriques, listes et exemples (x:1 = exemple effaçable, y:1 = montant d'exemple)
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const NOW=iso(new Date());
// id, nom, photo, couleur de fond, couleur du texte, accroche
const VIEWS=[
['jour','Aujourd’hui','r-appli'],
['semaine','Ma semaine','r-semaine','#c4bf7d','#3a0a16','Tes cours, tes tâches et tes séances au même endroit, à la semaine ou au mois.'],
['objectifs','Objectifs 2027','r-objectifs','#4b0f1e','#fff','Tes trois priorités du moment, puis ton année, objectif par objectif.'],
['sante','Santé','r-sante','#f7d6dc','#4b0f1e','Ton cycle, tes compléments, ton sommeil et ce que tu veux signaler.'],
['glow','Glow up','r-glow','#f1e8dd','#4b0f1e','Silhouette, visage, cheveux, laser : ta progression à ton rythme.'],
['deen','Mon deen','r-deen','#4b0f1e','#fff','Prières, sourates et un thème à apprendre chaque mois.'],
['projets','Mes projets','r-projets','#c4bf7d','#3a0a16','Une prochaine étape claire pour chacun.'],
['argent','Mon argent','r-argent','#6d1d32','#fff','Ton épargne, ton appartement et tes projets.'],
['culture','Culture','r-culture','#f7d6dc','#4b0f1e','Ta bibliothèque et ton carnet de culture générale.'],
['voyages','Voyages','r-voyages','#f0efd9','#3a0a16','Les départs prévus et ceux dont tu rêves.'],
['vision','Vision board','r-vision','#f1e8dd','#4b0f1e','Ta vie de rêve : en images, et en objectifs de vie.'],
['tete','Vide ta tête','r-tete','#6d1d32','#fff','Tes pensées, tes poèmes, et tout ce qui déborde.'],
['sport','Sport','r-sport','#c4bf7d','#3a0a16','Ton programme sur 20 semaines et ton suivi, séance par séance.'],
['cours','Cours','r-cours','#4b0f1e','#fff','Ton emploi du temps, tes rendus et tes examens.'],
['anglais','Anglais','r-anglais','#f7d6dc','#4b0f1e','Entraîner ton oreille un peu chaque jour, jusqu’à comprendre sans lire.'],
['recettes','Recettes','r-recettes','#f0efd9','#3a0a16','Ton carnet de cuisine, avec tes photos et ta liste de courses.']];
const REPS=[['','Une seule fois'],['j','Tous les jours'],['s','Chaque semaine, ce jour-là'],['l','Du lundi au vendredi, semaines sans cours']];
const QUICK=[['Apprendre ma sourate','Deen'],['Lire sur le thème du mois','Deen'],['Cours d’islam','Deen'],['Anglais, 20 min','Études'],['Réviser un cours','Études'],['Avancer un projet','Projets'],['Lire','Culture'],['Appeler ma famille','Perso']];
// programme sport : exercice, zone, séries en phase 1, 2, 3, départ, geste
const PROG={A:['Fessiers et cuisses','60 min, puis tapis incliné',[['Hip thrust','Fessiers','4×12','4×10','5×8','Barre 20 kg ou machine','Pousse dans les talons, serre 1 s en haut, menton rentré.'],['Presse à cuisses pieds hauts','Fessiers, ischios','4×12','4×10','4×10','40 à 60 kg','Pieds hauts et écartés, bas du dos collé.'],['Fentes arrière','Fessiers, cuisses','3×10 par jambe','3×12 par jambe','4×10 par jambe','2 × 4 à 6 kg','Grand pas en arrière, buste légèrement penché.'],['Soulevé de terre roumain','Ischios, fessiers','3×12','3×10','4×8','2 × 8 à 10 kg','Fesses en arrière, dos plat, genoux souples.'],['Abduction machine','Hanches','3×15','3×15','3×20','20 à 30 kg','Ouvre, tiens 1 s, reviens lentement.'],['Mollets debout','Mollets','3×15','3×15','3×20','Poids du corps','Monte haut, redescends en 3 s.'],['Dead bug','Ventre profond','3×8 par côté','3×10 par côté','3×12 par côté','Poids du corps','Dos collé au sol, expire en tendant.']]],
B:['Dos, posture et gainage','50 min, puis tapis incliné',[['Tirage vertical','Dos','3×12','4×10','4×8','25 à 30 kg','Barre vers le haut de la poitrine, jamais derrière la nuque.'],['Rowing assis à la poulie','Milieu du dos','3×12','4×10','4×10','20 à 25 kg','Coudes le long du corps, épaules basses.'],['Face pull','Posture','3×15','3×15','3×15','7 à 10 kg','Corde vers le front, reste léger.'],['Pompes inclinées','Poitrine, bras','3×8','3×10','3×12','Mains sur un banc','Corps gainé comme une planche.'],['Chest press machine','Poitrine','3×12','3×12','3×10','15 à 20 kg','Dos collé, coudes non verrouillés.'],['Extension lombaire','Bas du dos','3×12','3×12','3×15','Poids du corps','Jusqu’à l’alignement, pas au-delà.'],['Planche','Ventre','3×20 s','3×35 s','3×45 s','Poids du corps','Coudes sous les épaules, respire.'],['Pallof press','Taille','3×10 par côté','3×12 par côté','3×12 par côté','Élastique ou 5 kg','Pousse devant sans laisser le buste tourner.']]],
C:['Cuisses et souffle','50 min, puis tapis incliné',[['Goblet squat','Cuisses','3×12','4×12','4×10','8 à 14 kg','Descends entre tes talons.'],['Step-up sur banc','Fessiers','3×10 par jambe','3×12 par jambe','4×12 par jambe','2 × 4 à 6 kg','Tout le pied sur le banc, pousse dans le talon.'],['Leg curl','Arrière des cuisses','3×12','3×12','4×10','15 à 25 kg','Contrôle la descente en 3 s.'],['Kickback à la poulie','Fessiers','3×12 par jambe','3×15 par jambe','4×15 par jambe','5 à 10 kg','Buste penché, sans cambrer.'],['Pont fessier une jambe','Fessiers','2×12 par jambe','3×12 par jambe','3×15 par jambe','Poids du corps','Pousse dans le talon d’appui.'],['Rameur ou vélo','Cardio','Rameur 8 min facile','Vélo 8 × 30 s','Vélo 10 × 40 s','Résistance moyenne','Tu dois pouvoir parler en phase 1.']]]};
const SENT=['I’m going to call you back later.','What are you working on today?','She’s been waiting for an hour.','Could you say that again, please?','I don’t know what you mean.','We’ve got a lot of things to do.','Do you want to grab a coffee?','It depends on what you’re looking for.','He told me he couldn’t come.','Are you the only one working on this project?','I should have asked him earlier.','How long have you been living here?','Let me know if you need anything.','They’re thinking about launching it next year.','What would you do if you were me?','I’d rather talk about it tomorrow.','We need to figure out who our customers are.','There’s no point in waiting any longer.','Who came up with this idea?','It turned out to be easier than I thought.','You might want to check the numbers first.','I’m not used to speaking in front of people.','What made you choose this market?','We’re running out of time, so let’s move on.'];
const METHOD=[['Dictée','Écoute une phrase, écris-la, compare. Une dizaine suffit.'],['Écoute en deux fois','Le même extrait avec sous-titres anglais, puis sans.'],['Shadowing','Répète en même temps que la voix, en copiant le rythme.'],['Conversation','Un vrai échange, avec un prof en visio ou une amie.']];
const CATS=['Perso','Santé','Deen','Études','Projets','Argent','Culture','Maison'];
const AXES=['Santé','Glow up','Deen','Famille & cœur','Études','Projets','Argent','Culture'];
const MOODS=[['Dure',-7],['Bof',-3],['Calme',0],['Bien',5],['Rayonnante',9]];
const PRAY=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const SYMP=['Migraine','Souffle court','Crampes','Fatigue','Ballonnements','Peau','Irritable','Mal de dos','Rien à signaler'];
const DATES=[['2027-02-08','Début du Ramadan, environ'],['2027-03-09','Aïd al-Fitr, environ'],['2027-05-16','Aïd al-Adha, environ']];
const SOU=[['Al-Fatiha',7],['An-Nas',6],['Al-Falaq',5],['Al-Ikhlas',4],['Al-Masad',5],['An-Nasr',3],['Al-Kafirun',6],['Al-Kawthar',3],['Al-Ma’un',7],['Quraysh',4],['Al-Fil',5],['Al-Humaza',9],['Al-Asr',3],['At-Takathur',8],['Al-Qari’a',11],['Al-Adiyat',11],['Az-Zalzala',8],['Al-Bayyina',8],['Al-Qadr',5],['Al-Alaq',19],['At-Tin',8],['Ash-Sharh',8],['Ad-Duha',11],['Al-Layl',21],['Ash-Shams',15],['Al-Balad',20],['Al-Fajr',30],['Al-Ghashiya',26],['Al-A’la',19],['At-Tariq',17],['Al-Buruj',22],['Al-Inshiqaq',25],['Al-Mutaffifin',36],['Al-Infitar',19],['At-Takwir',29],['Abasa',42],['An-Nazi’at',46],['An-Naba',40]];
const THEMES=[['Janvier','Ablutions et prière','Revoir chaque geste, chaque parole et leur sens.'],['Février','Ramadan','Jeûne, règles, invocations et lecture du Coran.'],['Mars','Garder le rythme','Jours à rattraper, six jours de Chawwal, petites habitudes durables.'],['Avril','Le sens des sourates courtes','Lire le tafsir de celles que tu récites déjà.'],['Mai','Hajj et Dhul Hijja','Les dix jours, Arafat, l’histoire d’Ibrahim.'],['Juin','La sîra à La Mecque','Naissance, révélation, premières épreuves.'],['Juillet','La sîra à Médine','L’Hégire, la communauté, les dernières années.'],['Août','Les noms d’Allah','Trois ou quatre noms par jour, avec leur sens.'],['Septembre','Lire l’arabe','Lettres, liaisons et premières règles de tajwid.'],['Octobre','Invocations du quotidien','Matin, soir, repas, voyage, sommeil.'],['Novembre','Les grandes femmes de l’islam','Khadija, Aïcha, Fatima, Maryam, Assia.'],['Décembre','Bilan et révision','Tout réviser, choisir le programme 2028.']];
const TOPICS=['L’art de l’Alhambra','La route de la soie','Ibn Battuta','Le romantisme en poésie','La Renaissance à Florence','Ibn Sina et la médecine','Les échecs, de l’Inde à l’Europe','La naissance du roman','Frida Kahlo','L’empire du Mali et Mansa Moussa','La pénicilline','La bibliothèque d’Alexandrie','Les zelliges marocains','L’effet placebo','La crise de 1929','Le Bauhaus','Fatima al-Fihri et la Qarawiyyin','Les aurores boréales','La Révolution haïtienne','Camille Claudel','La mémoire et l’oubli','Les jardins persans','L’histoire du parfum','Rosalind Franklin','Le théâtre grec','La calligraphie arabe','L’expérience de Milgram','Les volcans d’Auvergne','Émilie du Châtelet','La guerre froide','L’opéra','Averroès','Les haïkus','La photographie de rue','Le microbiote','Mahmoud Darwich','L’architecture d’adobe','La tulipomanie','Simone Veil','Les marées'];
const st=(...a)=>a.map(t=>({t,d:0}));
const SEED={
demo:true,mot:'',
nom:'',recueil:'Mon recueil',
tasks:[{id:'t1',t:'Trier les rubriques : ce que je garde, ce que je change',day:NOW,h:'',cat:'Perso',d:0},{id:'t2',t:'Marquer les sourates que je connais déjà',day:NOW,h:'',cat:'Deen',d:0},{id:'t3',t:'Lister mes charges fixes',day:add(NOW,1),h:'',cat:'Argent',d:0}],
habits:[{id:'h1',n:'Bouger'},{id:'h2',n:'Lire'},{id:'h3',n:'Coran'},{id:'h4',n:'Anglais à l’oral'},{id:'h5',n:'Soin du visage'}],
wheel:{0:5,1:5,2:5,3:5,4:5,5:5,6:5,7:5},
goals:[{id:'g1',t:'Retrouver une silhouette où je me sens bien',axe:'Glow up',w:'2027-06',steps:st('Trois séances de sport par semaine')},{id:'g4',t:'Apprendre de nouvelles sourates',axe:'Deen',w:'2027-12',steps:st('Marquer celles que je connais','Choisir mon rythme')},{id:'g12',t:'Lire douze livres',axe:'Culture',w:'2027-12',steps:st('Choisir les trois premiers')}],
suppl:[{id:'s1',n:'Magnésium',h:'21:00',x:1},{id:'s2',n:'Vitamine D',h:'08:00',x:1},{id:'s3',n:'Oméga-3',h:'13:00',x:1}],
cycle:{days:[...[48,47,46,45,44],...[20,19,18,17,16]].map(n=>({d:add(NOW,-n),x:1}))},
rdv:[],signal:[],
poids:{but:0,l:[]},
laser:[{id:'l1',n:'Aisselles',f:0,tot:8,nx:''},{id:'l2',n:'Jambes',f:0,tot:8,nx:''},{id:'l3',n:'Maillot',f:0,tot:8,nx:''}],
rout:[{id:'r1',n:'Visage, matin',steps:st('Nettoyer','Hydrater','Protection solaire')},{id:'r2',n:'Visage, soir',steps:st('Démaquiller','Nettoyer','Soin','Massage du visage')},{id:'r3',n:'Cheveux, chaque semaine',steps:st('Bain d’huile','Shampoing doux','Masque','Massage du cuir chevelu')}],
photos:[],
sou:{},rythme:{v:3,j:5},themes:{},ratt:0,
projets:[{id:'p1',n:'Mon premier projet',s:'En une phrase',img:'salon',w:'2027-06',note:'',steps:st('Première étape')}],
budget:{rev:[{id:'a1',n:'Revenus du mois',m:1500,x:1}],fix:[{id:'f1',n:'Téléphone',m:15,x:1},{id:'f2',n:'Assurance voiture',m:60,x:1},{id:'f3',n:'Salle de sport',m:30,x:1},{id:'f4',n:'Abonnements',m:35,x:1}],
env:[{id:'e1',n:'Courses et repas',p:180,y:1},{id:'e2',n:'Essence',p:90,y:1},{id:'e3',n:'Beauté et soins',p:80,y:1},{id:'e4',n:'Sorties',p:100,y:1},{id:'e5',n:'Shopping',p:100,y:1}],
dep:[{id:'d1',d:NOW,n:'Courses',m:46,env:'e1',x:1},{id:'d2',d:NOW,n:'Plein',m:55,env:'e2',x:1},{id:'d3',d:NOW,n:'Masque cheveux',m:22,env:'e3',x:1},{id:'d4',d:NOW,n:'Restaurant',m:34,env:'e4',x:1},{id:'d5',d:NOW,n:'Cadeaux',m:112,env:'e5',x:1}]},
epar:[{id:'k1',n:'Appartement',but:10000,a:3500,y:1},{id:'k2',n:'Voiture',but:8000,a:1600,y:1},{id:'k3',n:'Voyages',but:2000,a:700,y:1},{id:'k4',n:'Sécurité',but:3000,a:900,y:1}],
livres:[{id:'b1',n:'Orgueil et préjugés',a:'Jane Austen',p:400,lu:400},{id:'b2',n:'Le nectar cacheté',a:'Al-Mubarakfuri',p:500,lu:0,x:1},{id:'b3',n:'Les Nuits blanches',a:'Dostoïevski',p:120,lu:0,x:1},{id:'b4',n:'Belle du Seigneur',a:'Albert Cohen',p:1100,lu:0,x:1},{id:'b5',n:'La Promesse de l’aube',a:'Romain Gary',p:390,lu:80,x:1},{id:'b6',n:'L’Alchimiste',a:'Paulo Coelho',p:190,lu:0,x:1}],
pj:15,carnet:[],poemes:[],pensees:[],
voyages:[],
cours:[],devoirs:[],vie:[],pargent:[],vocab:[],sport:{start:'2027-01-04',feu:0,ch:{}},
vision:[{id:'i1',src:'bureau',c:'Travailler chez moi, au calme'},{id:'i2',src:'montagne',c:'Les grands espaces'},{id:'i3',src:'fleurs',c:'Féminine et soignée'},{id:'i4',src:'cerveau',c:'Cultiver mon esprit (œuvre de Greg Dunn)'},{id:'i5',src:'salon',c:'Un intérieur à moi'},{id:'i6',src:'lune',c:'La paix intérieure'}],
covers:{},prio:['','',''],taw:{},hist:{},thm:{},lnote:{},pr:{},fvj:[],cult:{},idees:[],immo:{},plan27:[],t4:{prix:0,av:[],ech:[]},contrat:{},contratp:[],recettes:[],courses:[],prod:[],devis:[],mes:[],long:[],en:{min:30,ok:{}},fav:[]};
const DEMO=[[7,3,5],[6.5,2,4],[8,4,7],[7.5,3,6],[6,1,4],[7,3,5],[8,4,8],[7,2,6],[5.5,1,3],[7.5,3,6],[8.5,4,7],[7,3,5],[6.5,2,6]];
DEMO.forEach(([so,hu,eau],i)=>{const d=add(NOW,-13+i),k='log-'+d.slice(0,7);(SEED[k]??={})[d]={so,hu,eau,x:1,hab:{h1:i%2,h2:+(i%3>0),h3:+(i%4>0),h4:+(i%5==0),h5:1},pr:{}}});
