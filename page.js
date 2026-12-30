{
const CFG = window.FT_CONFIG || {}, REEL = !!(CFG.url && CFG.cle);
const CLUBS = { mohammedia: 'Mohammedia', cfc: 'CFC', roudani: 'Roudani' };
// Ce qui ne vient pas du planning : clubs, photo et petite phrase.
// Un coach avec photo reste affiché dans tous ses clubs, même une semaine sans créneau dans l'un d'eux.
const FICHES = {
  'Manuel': { clubs: 'mohammedia', photo: 'manuel', mot: 'Un objectif, un plan, des résultats.', bio: 'Perte de poids, force, remise en forme ou HYROX : chaque programme est construit sur mesure, avec un suivi constant de la première séance à l\'objectif atteint.' },
  'Youssef Tourabi': { clubs: 'mohammedia', photo: 'youssef', mot: 'Perte de poids et condition physique, à ton rythme.' },
  'Mohamed Sibgha': { clubs: 'mohammedia', photo: 'sibgha', mot: 'Prise de muscle et technique, un mouvement après l\'autre.' },
  'Moncef': { clubs: 'mohammedia', mot: 'Cardio et renforcement, pour tenir sur la durée.' },
  'Chaymae': { clubs: 'mohammedia', photo: 'chaymae', f: 1, mot: 'Silhouette, tonus et énergie, dans la bonne humeur.' },
  'Ilyas': { clubs: 'mohammedia', photo: 'ilyas', mot: 'Brûler des calories et gagner en tonus à chaque séance.' },
  'Abuali': { clubs: 'mohammedia roudani', photo: 'abuali', mot: 'Force et technique, pour soulever plus et mieux.' },
  'Mohamed': { clubs: 'cfc mohammedia', photo: 'mohamed', nom: 'Mabkhout', mot: 'Remise en forme ou performance, toujours avec un plan clair.' },
  'Meryem': { clubs: 'cfc roudani', avant: 1, photo: 'meryem', f: 1, mot: 'Posture, renforcement et mobilité, pour mieux bouger.' },
  'Mustapha': { clubs: 'cfc', photo: 'mustapha', mot: 'Force, souplesse et discipline, pour progresser vraiment.' },
  'Othmane Boumlal': { clubs: 'cfc', mot: 'Prise de muscle ou perte de poids, un objectif à la fois.' },
  'Omar Galil': { clubs: 'cfc', photo: 'omar', mot: 'Perte de poids et tonus, avec un cap pour chaque semaine.' },
  'Soufiane': { clubs: 'cfc', photo: 'zalik', nom: 'Zalik', mot: 'Souffle, force et endurance, pour aller plus loin.' },
  'Hasnae': { clubs: 'cfc', f: 1, mot: 'Tonus, mobilité et équilibre, tout en douceur.' },
  'Oussama': { clubs: 'roudani', photo: 'oussama', mot: 'Perte de graisse, prise de muscle et de force, remise en forme.', bio: 'Athlète hybride (muscu, course, HYROX) et coach certifié, je vis avec un diabète de type 1 depuis plus de 15 ans, et ça ne m\'a jamais arrêté. Tu n\'as plus de résultats ou tu n\'oses pas commencer ? Je t\'accompagne pas à pas, à ton rythme, jusqu\'à ton objectif.' },
  'Samir': { clubs: 'roudani', photo: 'samir', mot: 'Force, condition physique et performance athlétique.', bio: 'Je commence par une évaluation individuelle, puis je construis un coaching personnalisé avec un suivi adapté à tes objectifs, du muscle à la perte de graisse.' },
  'Soufiane Boxe': { clubs: 'roudani', photo: 'soufiane', nom: 'Boxe', mot: 'Préparation physique et sports de combat.', bio: 'Un accompagnement personnalisé pour gagner en performance, transformer ton physique et atteindre tes objectifs.' },
  'Kevin': { clubs: 'cfc roudani', photo: 'kevin', mot: 'Prise de muscle et performance, sans perdre de temps.' },
  'Ayat': { clubs: 'roudani', f: 1, mot: 'Reprise du sport et renforcement, pas à pas.' },
  'Chaima': { clubs: 'cfc roudani', f: 1, mot: 'Remise en forme et énergie, semaine après semaine.' },
};
const OBJECTIFS = ['Perte de poids', 'Prise de muscle', 'Remise en forme', 'Performance'];
const PAS = 30, DUREE = 30, DELAI = 30; // minutes : grille des créneaux, durée du bilan, temps minimum avant le rendez-vous
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const app = document.getElementById('app');
const h = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maj = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const cle = (t) => t.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase();
const min = (t) => { const [a, b] = t.split(':'); return +a * 60 + +b; };
const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const garder = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

// Dates en texte AAAA-MM-JJ, à l'heure du Maroc : GMT toute l'année depuis le 20/09/2026.
// On lit l'heure UTC, sans dépendre du fuseau connu par le téléphone.
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const jourDe = (d) => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7;
const maintenant = () => {
  const d = new Date();
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
};
const quand = (d) => { const a = maintenant().date; return d === a ? "aujourd'hui" : d === plus(a, 1) ? 'demain' : `${JOURS[jourDe(d)]} ${+d.slice(8)} ${MOIS[+d.slice(5, 7) - 1]}`; };
const court = (d) => { const a = maintenant().date; return d === a ? "Aujourd'hui" : d === plus(a, 1) ? 'Demain' : `${maj(JOURS[jourDe(d)])} ${+d.slice(8)}`; };

// ---------- Données ----------
async function appel(fonction, corps) {
  const r = await fetch(`${CFG.url}/rest/v1/rpc/${fonction}`, { method: 'POST', headers: { apikey: CFG.cle, 'Content-Type': 'application/json', 'Content-Profile': 'ft' }, body: JSON.stringify(corps) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.message || 'reseau');
  return j;
}
const pris = []; // aperçu : créneaux bloqués pendant la visite
async function charger(club) {
  if (REEL) return appel('page_club', { p_club: CLUBS[club] });
  const A = window.FT_APERCU, a = maintenant().date, lundi = plus(a, -jourDe(a));
  const shifts = [];
  for (const s of [0, 7]) for (const [coach, c, j, debut, fin] of A.shifts) {
    const date = plus(lundi, j + s);
    if (c === CLUBS[club] && date >= a && date <= plus(a, 6) && (s === 0 || lundi > A.lundi)) shifts.push({ coach, date, debut, fin });
  }
  return { shifts, cours: A.cours.map(([coach, , jour, debut, fin]) => ({ coach, jour, debut, fin })), pris: [...pris] };
}
function creneaux(D, coach, date) {
  const n = maintenant(), out = new Set();
  const occupe = [
    ...D.cours.filter((c) => c.coach === coach && (c.date ? c.date === date : c.jour === jourDe(date))).map((c) => [min(c.debut), min(c.fin)]),
    ...D.pris.filter((p) => p.coach === coach && p.date === date).map((p) => [p.debut, p.fin]),
  ];
  for (const s of D.shifts) if (s.coach === coach && s.date === date)
    for (let m = s.debut * 60; m + DUREE <= s.fin * 60; m += PAS)
      if ((date > n.date || m >= n.min + DELAI) && !occupe.some(([d, f]) => m < f && m + DUREE > d)) out.add(m);
  return [...out].sort((x, y) => x - y);
}
function equipe(D, club) {
  const n = maintenant(), noms = [...new Set([...D.shifts.map((s) => s.coach), ...Object.keys(FICHES).filter((k) => FICHES[k].photo && FICHES[k].clubs.split(' ').includes(club))])];
  const L = noms.map((id) => {
    const f = FICHES[id] || {}, [prenom, ...reste] = id.split(' ');
    const jours = [...new Set(D.shifts.filter((s) => s.coach === id).map((s) => s.date))].sort().map((date) => ({ date, heures: creneaux(D, id, date) })).filter((j) => j.heures.length);
    const present = D.shifts.some((s) => s.coach === id && s.date === n.date && n.min >= s.debut * 60 && n.min < s.fin * 60);
    return { id, prenom, reste: f.nom || reste.join(' '), photo: f.photo, f: f.f, mot: f.mot || '', bio: f.bio || '', jours, present, avant: f.avant };
  }).filter((c) => c.jours.length || c.photo);
  for (const c of L.filter((c) => c.reste && L.some((x) => x !== c && x.prenom === c.prenom))) c.prenom += ` ${c.reste[0]}.`;
  for (const c of L) c.cle = cle(c.id);
  const t = (c) => (c.jours[0] ? c.jours[0].date + String(c.jours[0].heures[0]).padStart(4, '0') : '9');
  return L.sort((a, b) => (t(a) < t(b) ? -1 : 1));
}

// ---------- Affichage ----------
const FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', RE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const img = (c, alt = '') => c.photo ? `<img src="photos/${c.photo}.jpg" width="800" height="1000" alt="${h(alt)}">` : `<span class="mono" aria-hidden="true">${h(c.prenom[0])}</span>`;
const mini = (c) => c.photo ? `<img src="photos/${c.photo}-mini.jpg" width="240" height="240" alt="">` : img(c);
const tete = (club) => `<header class="tete"><a class="marque" href="#${club || 'clubs'}"><img src="photos/logo.png" width="493" height="300" alt="Falcon Trainer"></a>${club ? `<a class="club" href="#clubs" aria-label="Changer de club, club actuel ${CLUBS[club]}">${CLUBS[club]}</a>` : ''}</header>`;
const pied = '<footer><img src="photos/logo.png" width="493" height="300" alt="Falcon Trainer">Les coachs de ton club. Une question ? Demande à l\'accueil.</footer>';
let D = null, E = [], clubCharge = null;
const S = Object.assign({ filtre: 'tous', coach: '', date: '', heure: null, prenom: '', nom: '', tel: '', objectif: '' }, window.claude?.hot?.data?.S);
window.claude?.hot?.snapshot?.(() => ({ S }));

function vueClubs() {
  app.innerHTML = `<div class="page">${tete()}<div class="accroche" style="margin:20px 0 24px"><h1 style="font-size:clamp(50px,15vw,96px);line-height:1.16">Tu t'entraînes où ?</h1><p>Choisis ton club pour voir les coachs présents cette semaine.</p></div>
  <nav class="clubs" aria-label="Clubs">${Object.entries(CLUBS).map(([k, n]) => `<a href="#${k}"><img src="photos/equipe-${k}.jpg" alt=""><span class="t">${n}</span><span class="fleche">${FL}</span></a>`).join('')}</nav></div>`;
}
const dispo = (c) => (c.jours[0] ? `${court(c.jours[0].date)} dès ${hm(c.jours[0].heures[0])}` : c.ailleurs ? `À ${CLUBS[c.ailleurs.club]} ${quand(c.ailleurs.date)} dès ${hm(c.ailleurs.heures[0])}` : 'Prochains créneaux bientôt');
function carte(club, c) {
  if (!c.photo) return `<a class="petit" href="#${club}-${c.cle}">${img(c)}<span><span class="t">${h(c.prenom)}</span><small>${h(c.mot)}</small><strong>${dispo(c)}</strong></span><span class="fleche">${FL}</span></a>`;
  return `<a class="coach" href="#${club}-${c.cle}">${img(c, `${c.prenom}, coach Falcon Trainer`)}${c.present ? '<span class="pastille">Sur le plateau</span>' : ''}
  <span class="bas"><span><span class="t">${h(c.prenom)}</span><small>${h(c.mot)}</small><strong>${dispo(c)}</strong></span><span class="fleche">${FL}</span></span></a>`;
}
function vueAccueil(club) {
  const p = E.find((c) => c.jours.length), auj = maintenant().date, liste = [...E].sort((a, b) => (b.avant && b.jours.length ? 1 : 0) - (a.avant && a.jours.length ? 1 : 0));
  const filtres = [['tous', 'Tous', () => true], ['jour', "Dispo aujourd'hui", (c) => c.jours[0]?.date === auj], ['femmes', 'Coachs femmes', (c) => c.f]].filter(([k, , t]) => k === 'tous' || (E.some(t) && !E.every(t)));
  if (!filtres.some(([k]) => k === S.filtre)) S.filtre = 'tous';
  app.innerHTML = `<div class="page">${tete(club)}
  <div class="heros"><img src="photos/equipe-${club}.jpg" width="1200" height="1100" alt="Trois coachs Falcon Trainer du club, en tee-shirt noir">
  <div class="accroche"><h1>Ton bilan offert</h1><p>30 minutes en tête à tête avec le coach de ton choix, dans ton club, pour repartir avec un plan clair.</p>
  ${p ? `<a class="cta" href="#coachs" data-coachs>Choisir mon coach</a><a class="vite" href="#${club}-${p.cle}">${mini(p)}<span><b>Le plus rapide : ${quand(p.jours[0].date)} à ${hm(p.jours[0].heures[0])}</b><span>avec ${h(p.prenom)}</span></span><span class="fleche">${FL}</span></a>` : '<p><b>Aucun créneau libre pour le moment.</b> Passe voir l\'accueil, on te trouve un coach.</p>'}</div></div>
  ${p ? `<section id="liste"><h2>Tes coachs</h2>${filtres.length > 1 ? `<div class="puces" role="group" aria-label="Filtrer les coachs">${filtres.map(([k, n]) => `<button class="puce" data-filtre="${k}" aria-pressed="${k === S.filtre}">${n}</button>`).join('')}</div>` : ''}
  ${[['coachs', (c) => c.photo], ['sans', (c) => !c.photo]].map(([cl, t]) => `<div class="${cl}">${liste.filter(filtres.find(([k]) => k === S.filtre)[2]).filter(t).map((c) => carte(club, c)).join('')}</div>`).join('')}</section>
  <section><h2>Comment ça marche</h2><ol class="etapes"><li><div><b>Tu choisis ton coach</b><span>Celui qui te parle, à l'heure qui t'arrange.</span></div></li><li><div><b>Tu prends ton créneau</b><span>Le jour même s'il est sur le plateau.</span></div></li><li><div><b>Tu repars avec ton plan</b><span>Un point complet et des conseils faits pour toi.</span></div></li></ol></section>` : ''}
  ${pied}</div>`;
}
function vueCoach(club, c) {
  if (S.coach !== c.id) Object.assign(S, { coach: c.id, date: '', heure: null });
  if (!c.jours.length) {
    const a = c.ailleurs;
    app.innerHTML = `<div class="page"><div class="duo"><div class="photo"><a class="rond" href="#${club}" aria-label="Retour aux coachs">${RE}</a>${img(c, `${c.prenom}, coach Falcon Trainer`)}</div>
    <div class="fiche"><div><h1>${h(c.prenom)}</h1><p class="sp">${h(c.mot)}</p>${c.bio ? `<p class="bio">${h(c.bio)}</p>` : ''}</div><div><h2>Pas de créneau à ${CLUBS[club]}</h2><p class="note">${a ? `Ses prochains horaires ici arrivent bientôt. En attendant, tu peux réserver avec ${h(c.prenom)} à ${CLUBS[a.club]}, ${quand(a.date)} dès ${hm(a.heures[0])}.` : 'Ses prochains horaires arrivent bientôt.'}</p></div>
    <div class="pile">${a ? `<a class="cta" href="#${a.club}-${c.cle}">Voir ses créneaux à ${CLUBS[a.club]}</a>` : ''}<a class="cta vide" href="#${club}">Voir les autres coachs</a></div></div></div></div>`;
    return;
  }
  let j = c.jours.find((x) => x.date === S.date);
  if (!j) { j = c.jours[0]; S.date = j.date; S.heure = null; }
  if (!j.heures.includes(S.heure)) S.heure = null;
  app.innerHTML = `<div class="page"><div class="duo"><div class="photo"><a class="rond" href="#${club}" aria-label="Retour aux coachs">${RE}</a>${c.present ? '<span class="pastille">Sur le plateau</span>' : ''}${img(c, `${c.prenom}, coach Falcon Trainer`)}</div>
  <div class="fiche"><div><h1>${h(c.prenom)}</h1><p class="sp">${h(c.mot)}</p>${c.bio ? `<p class="bio">${h(c.bio)}</p>` : ''}</div>
  <div><h2>Choisis ton créneau</h2><div class="jours" role="group" aria-label="Jour">${c.jours.map((x) => `<button class="puce" data-date="${x.date}" aria-pressed="${x === j}">${court(x.date)}</button>`).join('')}</div>
  <div class="heures" role="group" aria-label="Heure">${j.heures.map((m) => `<button data-heure="${m}" aria-pressed="${m === S.heure}">${hm(m)}</button>`).join('')}</div></div>
  <div><h2>Ton bilan</h2><p class="note">Un échange sur ton objectif, quelques tests simples sur le plateau, puis un plan d'entraînement pensé pour toi. 30 minutes, offert.</p></div>
  <div class="barre"><button class="cta" data-suite ${S.heure === null ? 'disabled' : ''}>${S.heure === null ? 'Choisis une heure' : `Réserver ${quand(S.date)} à ${hm(S.heure)}`}</button></div></div></div></div>`;
}
const recap = (club, c, date, m) => `<div class="recap">${mini(c)}<div><b>Bilan avec ${h(c.prenom)}</b><em>${maj(quand(date))} à ${hm(m)}</em><small>Fitness Park ${CLUBS[club]}, 30 min</small></div></div>`;
function vueInfos(club, c) {
  app.innerHTML = `<div class="page"><header class="tete"><a class="rond" href="#${club}-${c.cle}" aria-label="Retour au créneau">${RE}</a></header><div class="etroit"><h1>Presque fini</h1>${recap(club, c, S.date, S.heure)}
  <form novalidate><div><label for="prenom">Ton prénom</label><input id="prenom" autocomplete="given-name" maxlength="40" value="${h(S.prenom)}" aria-describedby="e-prenom"><p class="err" id="e-prenom"></p></div>
  <div><label for="nom">Ton nom</label><input id="nom" autocomplete="family-name" maxlength="60" value="${h(S.nom)}" aria-describedby="e-nom"><p class="err" id="e-nom"></p></div>
  <div><label for="tel">Ton numéro WhatsApp</label><input id="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="06 00 00 00 00" value="${h(S.tel)}" aria-describedby="a-tel e-tel"><p class="aide" id="a-tel">Il sert uniquement à ton coach pour ce rendez-vous.</p><p class="err" id="e-tel"></p></div>
  <div><span class="leg" id="l-obj">Ton objectif</span><div class="choix" role="group" aria-labelledby="l-obj">${OBJECTIFS.map((o) => `<button type="button" class="puce" data-objectif="${o}" aria-pressed="${o === S.objectif}">${o}</button>`).join('')}</div><p class="err" id="e-objectif"></p></div>
  <p class="err" id="e-envoi" role="alert"></p><button class="cta" id="envoi">Confirmer mon bilan</button></form></div></div>`;
}
const lienAgenda = (r) => {
  const z = (m) => r.date.replace(/-/g, '') + 'T' + String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0') + '00Z';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&' + new URLSearchParams({ text: `Bilan Falcon Trainer avec ${r.prenomCoach}`, dates: `${z(r.debut)}/${z(r.debut + DUREE)}`, location: `Fitness Park ${CLUBS[r.club]}` });
};
function vueConfirme(club) {
  const r = lire('ft-bilan') || S.resa;
  if (!r || r.club !== club) { location.hash = club; return; }
  app.innerHTML = `<div class="page">${tete(club)}<div class="etroit"><span class="ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div class="pile"><h1>C'est réservé</h1><p class="note">Ton créneau est bloqué, ${h(r.prenomCoach)} t'attend sur le plateau.</p></div>${recap(club, { prenom: r.prenomCoach, photo: r.photo }, r.date, r.debut)}
  <p class="note">Viens en tenue de sport avec de l'eau, cinq minutes avant l'heure.</p><div class="pile"><a class="cta" target="_blank" rel="noopener" href="${h(lienAgenda(r))}">Ajouter à mon agenda</a><button class="cta vide" data-annuler>Annuler mon bilan</button></div><p class="err" id="e-envoi" role="alert"></p></div></div>`;
}
const message = (t, bouton) => { app.innerHTML = `<div class="page">${tete()}<div class="attente"><p>${t}</p>${bouton || ''}</div></div>`; };

// ---------- Navigation : #club, #club-coach, #club-coach-infos, #club-confirme ----------
let tour = 0, autres = {};
async function route(garderPosition) {
  const [club, coach, etape] = location.hash.slice(1).split('-'), t = ++tour;
  if (!CLUBS[club]) return vueClubs(), scrollTo(0, 0);
  try {
    if (clubCharge !== club || !coach) { const d = await charger(club); if (t !== tour) return; D = d; clubCharge = club; autres = {}; }
  } catch { if (t === tour) message('Impossible de charger les coachs. Vérifie ta connexion.', '<button class="cta" data-recharger>Réessayer</button>'); return; }
  E = equipe(D, club);
  // Coach sans créneau ici : on cherche son prochain créneau dans un autre de ses clubs.
  for (const c of E.filter((x) => !x.jours.length)) for (const k of FICHES[c.id].clubs.split(' ')) if (k !== club && !c.ailleurs) {
    try { autres[k] ||= await charger(k); } catch { continue; }
    if (t !== tour) return;
    const x = equipe(autres[k], k).find((y) => y.id === c.id && y.jours.length);
    if (x) c.ailleurs = { club: k, ...x.jours[0] };
  }
  if (coach === 'confirme') vueConfirme(club);
  else if (!coach) vueAccueil(club);
  else {
    const c = E.find((x) => x.cle === coach);
    if (!c) { location.hash = club; return; }
    if (etape === 'infos' && S.coach === c.id && c.jours.some((j) => j.date === S.date && j.heures.includes(S.heure))) vueInfos(club, c);
    else if (etape === 'infos') { location.hash = `${club}-${coach}`; return; }
    else vueCoach(club, c);
  }
  if (!garderPosition) scrollTo({ top: 0, behavior: 'instant' });
}
function redessiner(sel) {
  const pos = [...document.querySelectorAll('.puces,.jours')].map((x) => x.scrollLeft);
  route(true); document.querySelectorAll('.puces,.jours').forEach((x, i) => { x.scrollLeft = pos[i] || 0; });
  document.querySelector('.page')?.style.setProperty('animation', 'none');
  if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
}
app.addEventListener('click', async (ev) => {
  const b = ev.target.closest('a,button'); if (!b) return;
  const d = b.dataset, club = location.hash.slice(1).split('-')[0];
  if ('coachs' in d) { ev.preventDefault(); document.getElementById('liste').scrollIntoView(); }
  else if (d.filtre) { S.filtre = d.filtre; const y = scrollY; vueAccueil(club); document.querySelector('.page').style.animation = 'none'; scrollTo({ top: y, behavior: 'instant' }); document.querySelector(`[data-filtre=${d.filtre}]`).focus({ preventScroll: true }); }
  else if (d.date) { S.date = d.date; S.heure = null; redessiner(`[data-date="${d.date}"]`); }
  else if (d.heure) { S.heure = +d.heure; redessiner(`[data-heure="${d.heure}"]`); }
  else if ('suite' in d) location.hash += '-infos';
  else if (d.objectif) { S.objectif = d.objectif; document.querySelectorAll('[data-objectif]').forEach((x) => x.setAttribute('aria-pressed', x === b)); document.getElementById('e-objectif').textContent = ''; }
  else if ('recharger' in d) route();
  else if ('annuler' in d) {
    if (!('sur' in d)) { d.sur = ''; b.textContent = 'Toucher encore pour annuler'; return; }
    b.disabled = true; const r = lire('ft-bilan') || S.resa;
    try {
      if (REEL) await appel('annuler_bilan', { p_jeton: r.jeton });
      else { const i = pris.findIndex((p) => p.coach === r.coach && p.date === r.date && p.debut === r.debut); if (i >= 0) pris.splice(i, 1); }
      garder('ft-bilan', null); S.resa = null; S.heure = null;
      message('Ton bilan est annulé, le créneau est de nouveau libre.', `<a class="cta" href="#${club}">Choisir un autre créneau</a>`);
    } catch { b.disabled = false; document.getElementById('e-envoi').textContent = "L'annulation n'est pas passée. Réessaie ou préviens l'accueil."; }
  }
});
app.addEventListener('input', (ev) => { if (ev.target.id in S) { S[ev.target.id] = ev.target.value; ev.target.removeAttribute('aria-invalid'); document.getElementById('e-' + ev.target.id).textContent = ''; } });
const numero = (t) => { let n = t.replace(/[\s.\-()]/g, '').replace(/^00/, '+'); if (/^0[5-7]\d{8}$/.test(n)) n = '+212' + n.slice(1); return /^\+[1-9]\d{8,14}$/.test(n) ? n : null; };
app.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const [club, coach] = location.hash.slice(1).split('-'), c = E.find((x) => x.cle === coach), tel = numero(S.tel);
  const fautes = [['prenom', S.prenom.trim().length > 1, 'Indique ton prénom.'], ['nom', S.nom.trim().length > 1, 'Indique ton nom.'], ['tel', tel, 'Ce numéro ne semble pas complet.'], ['objectif', S.objectif, 'Choisis ton objectif.']].filter(([, ok]) => !ok);
  for (const [k, , m] of fautes) { document.getElementById('e-' + k).textContent = m; document.getElementById(k)?.setAttribute('aria-invalid', 'true'); }
  if (fautes.length) return (document.getElementById(fautes[0][0]) || document.querySelector('[data-objectif]')).focus();
  const b = document.getElementById('envoi'), err = document.getElementById('e-envoi');
  if (b.disabled) return; b.disabled = true; b.textContent = 'Réservation…'; err.textContent = '';
  try {
    let jeton = 'apercu';
    if (REEL) jeton = await appel('reserver_bilan', { p_coach: c.id, p_club: CLUBS[club], p_date: S.date, p_debut: S.heure, p_prenom: S.prenom.trim(), p_nom: S.nom.trim(), p_telephone: tel, p_objectif: S.objectif });
    else pris.push({ coach: c.id, date: S.date, debut: S.heure, fin: S.heure + DUREE });
    S.resa = { club, coach: c.id, prenomCoach: c.prenom, photo: c.photo, date: S.date, debut: S.heure, jeton };
    garder('ft-bilan', S.resa); clubCharge = null; location.replace(`#${club}-confirme`);
  } catch (e) {
    b.disabled = false; b.textContent = 'Confirmer mon bilan';
    err.textContent = { creneau_pris: "Ce créneau vient d'être pris. Reviens en arrière pour en choisir un autre.", creneau_indisponible: "Ce créneau n'est plus disponible. Reviens en arrière pour en choisir un autre.", deja_reserve: 'Tu as déjà un bilan réservé avec ce numéro.' }[e.message] || "La réservation n'est pas passée. Vérifie ta connexion et réessaie.";
    if (/creneau/.test(e.message)) clubCharge = null;
  }
});
if (!REEL) document.getElementById('bandeau').innerHTML = '<div class="apercu">Aperçu : les réservations ne sont pas enregistrées</div>';
addEventListener('hashchange', () => route());
route();
}
