// Ce que seuls Io et Ia se diraient. Écrit d'après « Krieg Senki », les livres de Keogo.
// Io parle peu et voit les failles : il ne cherche pas à dépasser qui que ce soit. Ia enveloppe,
// taquine, calcule, et dit les choses les plus cruelles avec douceur. Aucune phrase ne vient des livres.
// `pour` : le jumeau que joue le joueur. Ces lignes nomment qui parle, alors que `dialogues.js` ne le fait pas.

export const INTIMES = [
  // On se place
  { pour: "io", quand: "deploiement", main: "plate", texte: [["ia", "Tu ranges tes hommes comme tes couteaux. Du plus court au plus long."], ["io", "C'est plus facile à compter."]] },
  { pour: "io", quand: "deploiement", main: "pointe", texte: [["ia", "J'ai fait parler tes éclaireurs."], ["io", "Je n'en ai pas envoyé."], ["ia", "C'est ce qu'ils m'ont dit."]] },
  { pour: "io", quand: "deploiement", main: "plate", texte: [["ia", "Mets-toi où tu veux. Je te trouverai toujours avant tes messagers."]] },
  { pour: "ia", quand: "deploiement", main: "pointe", texte: [["io", "Tu as changé ta gauche trois fois."], ["ia", "Tu me regardais ?"], ["io", "Je regardais ta gauche."]] },
  { pour: "ia", quand: "deploiement", main: "plate", texte: [["io", "Tu souris. C'est donc à droite."], ["ia", "Ou je souris pour que tu regardes à droite."]] },
  // Les premiers ordres
  { pour: "io", quand: "debut", main: "plate", texte: [["ia", "Dis-moi ton plan. Je promets d'avoir l'air surprise."], ["io", "Avance, tu le sauras."]] },
  { pour: "ia", quand: "debut", main: "poing", texte: [["io", "C'est dit. On ne reprend plus rien."], ["ia", "Tu pourrais me souhaiter bonne chance."], ["io", "Tu n'en as jamais eu besoin."]] },
  // Le calme
  { pour: "io", quand: "calme", main: "plate", texte: [["ia", "Tu ne dis rien."], ["io", "J'écoute."], ["ia", "Quoi ?"], ["io", "L'endroit où tes hommes ne font pas de bruit."]] },
  { pour: "io", quand: "calme", main: "pointe", texte: [["ia", "Une figue ?"], ["io", "Tu viens de déplacer ta cavalerie."], ["ia", "Et toi, tu viens de refuser une figue. Chacun ses torts."]] },
  { pour: "ia", quand: "calme", main: "pointe", texte: [["io", "Il y a un trou entre tes deux lignes."], ["ia", "Pourquoi me le dire ?"], ["io", "Pour voir si tu le bouches."]] },
  { pour: "ia", quand: "calme", main: "plate", texte: [["ia", "À quoi tu penses ?"], ["io", "À toi. À ta place, je n'aurais pas avancé si vite."], ["ia", "J'ai failli être flattée."]] },
  { pour: "io", quand: "attente", main: "plate", texte: [["ia", "Prends ton temps, mon frère. J'ai plusieurs siècles devant moi."]] },
  { pour: "ia", quand: "attente", main: "pointe", texte: [["io", "Tu cherches le coup élégant. Le simple est devant toi."]] },
  // Un ordre n'est pas arrivé
  { pour: "io", quand: "refus", main: "pointe", texte: [["ia", "Ton messager a croisé les miens. Il a été charmant jusqu'à la fin."]] },
  { pour: "ia", quand: "refus", main: "plate", texte: [["io", "Ton ordre était bon. Il est arrivé vieux."]] },
  // Mes troupes fuient
  { pour: "io", quand: "mafuite", main: "pointe", film: true, texte: [["ia", "Ils te quittent, Io. Moi, je reste."]] },
  { pour: "io", quand: "mafuite", main: "plate", texte: [["ia", "Tu leur en veux ?"], ["io", "Non. Je les avais mis trop loin."], ["ia", "Toujours ta faute. C'est pénible, on ne peut même pas te gronder."]] },
  { pour: "ia", quand: "mafuite", main: "pointe", film: true, texte: [["io", "Cette ligne-là, c'est terminé."]] },
  { pour: "ia", quand: "mafuite", main: "pointe", texte: [["io", "Retiens le moment où ils ont couru. Le nombre, on s'en moque."], ["ia", "Tu me donnes des leçons en plus de me battre ?"], ["io", "Seulement quand tu écoutes."]] },
  // Les siennes fuient
  { pour: "io", quand: "safuite", main: "plate", film: true, texte: [["ia", "Garde-les. J'en ai d'autres."]] },
  { pour: "io", quand: "safuite", main: "pointe", texte: [["ia", "Ceux-là me devaient encore de l'argent."], ["io", "Ça explique la vitesse."]] },
  { pour: "ia", quand: "safuite", main: "pointe", texte: [["ia", "Tu vois ? Il suffisait de leur parler."], ["io", "Tu leur as envoyé des lances."], ["ia", "J'ai parlé fort."]] },
  { pour: "ia", quand: "safuite", main: "poing", texte: [["io", "Bien."], ["ia", "C'est tout ?"], ["io", "Très bien."], ["ia", "Je vais faire graver ça quelque part."]] },
  // De flanc
  { pour: "io", quand: "monflanc", main: "pointe", film: true, texte: [["ia", "Par ici, Io. Non. De l'autre côté."]] },
  { pour: "ia", quand: "monflanc", main: "pointe", film: true, texte: [["io", "Pendant que tu parlais, je suis passé."]] },
  { pour: "ia", quand: "monflanc", main: "plate", texte: [["io", "Tu surveillais mon visage. Il fallait surveiller mes chevaux."]] },
  { pour: "io", quand: "sonflanc", main: "pointe", texte: [["ia", "Sur le côté, sans prévenir. Qui t'a appris ces manières ?"], ["io", "Toi."]] },
  { pour: "ia", quand: "sonflanc", main: "pointe", texte: [["ia", "Tu n'as rien vu venir ?"], ["io", "Si. Quarante secondes trop tard."]] },
  // Pris dans la poche
  { pour: "io", quand: "mapoche", main: "poing", film: true, texte: [["ia", "Plus de porte, Io."]] },
  { pour: "io", quand: "mapoche", main: "pointe", texte: [["ia", "Compte les sorties. Je t'aide : zéro."], ["io", "Une."], ["ia", "Où ça ?"], ["io", "Merci d'avoir regardé."]] },
  { pour: "ia", quand: "mapoche", main: "poing", film: true, texte: [["io", "C'est fermé."]] },
  { pour: "ia", quand: "mapoche", main: "poing", texte: [["io", "Il n'y a plus d'issue. Cesse de leur en chercher une."], ["ia", "Tu pourrais ouvrir un peu. Par politesse."], ["io", "Non."]] },
  { pour: "io", quand: "sapoche", main: "poing", film: true, texte: [["io", "Fermé."]] },
  { pour: "io", quand: "sapoche", main: "plate", texte: [["ia", "Tu ne laisses pas une sortie ? Scipion conseillait d'en laisser une."], ["io", "Scipion voulait rentrer chez lui."]] },
  { pour: "ia", quand: "sapoche", main: "plate", film: true, texte: [["ia", "Entrez, entrez. On n'attendait que vous."]] },
  { pour: "ia", quand: "sapoche", main: "plate", texte: [["ia", "Regarde comme ils se serrent les uns contre les autres. C'est presque touchant."], ["io", "Ils ne peuvent plus lever le bras."], ["ia", "C'est ce que je disais."]] },
  // Il n'en reste aucun
  { pour: "io", quand: "maperte", main: "plate", film: true, texte: [["ia", "Il ne reste personne pour te le raconter."]] },
  { pour: "io", quand: "maperte", main: "pointe", texte: [["ia", "Toute une ligne. Tu veux que je te lise les noms ?"], ["io", "Je les connais."], ["ia", "C'est pour ça que je propose."]] },
  { pour: "ia", quand: "maperte", main: "plate", film: true, texte: [["io", "Plus un debout."]] },
  { pour: "ia", quand: "maperte", main: "plate", texte: [["io", "Cette ligne n'existe plus."], ["ia", "Tu pourrais avoir l'air désolé."], ["io", "Je l'étais avant l'ordre. Après, ça ne leur sert à rien."]] },
  { pour: "io", quand: "saperte", main: "plate", texte: [["ia", "Tu les as tous pris."], ["io", "Tu les avais laissés sans sortie."], ["ia", "Je les avais laissés avec toi. C'est pire, visiblement."]] },
  { pour: "ia", quand: "saperte", main: "poing", texte: [["ia", "Jusqu'au dernier. Je n'aime pas les histoires à suivre."], ["io", "Tu aurais pu en garder un, pour qu'il raconte."], ["ia", "J'y ai pensé. Il racontait mal."]] },
  // Le général recule, ou tombe
  { pour: "io", quand: "mongeneral", main: "plate", texte: [["ia", "Ne fais pas cette tête. De dos, on voit enfin ta cape."]] },
  { pour: "ia", quand: "mongeneral", main: "pointe", texte: [["io", "Tu recules."], ["ia", "Je change de point de vue."]] },
  { pour: "io", quand: "songeneral", main: "plate", texte: [["ia", "Je prends l'air."], ["io", "Tu emmènes beaucoup de monde pour ça."]] },
  { pour: "io", quand: "mamort", main: "plate", film: true, texte: [["ia", "Je n'aime pas quand c'est toi."]] },
  { pour: "io", quand: "mamort", main: "pointe", texte: [["ia", "Tu pourrais faire semblant d'avoir mal."], ["io", "Où ?"], ["ia", "Sous les côtes. C'est moi qui ai choisi l'endroit."]] },
  { pour: "ia", quand: "mamort", main: "pointe", texte: [["io", "Tu étais trop devant."], ["ia", "On me voyait mieux."], ["io", "Eux aussi, ils te voyaient mieux."]] },
  { pour: "io", quand: "samort", main: "poing", texte: [["ia", "Tu m'as tuée sans même ralentir."], ["io", "J'ai ralenti."], ["ia", "Menteur."], ["io", "Un peu."]] },
  { pour: "ia", quand: "samort", main: "plate", texte: [["ia", "Io ?"], ["io", "Continue. Je veux voir la suite."]] },
  // Les camps
  { pour: "io", quand: "moncamp", main: "plate", texte: [["ia", "J'ai trouvé ta tente. Un lit, une cape, rien d'autre. Il faudra qu'on parle de tes goûts."]] },
  { pour: "ia", quand: "moncamp", main: "pointe", texte: [["io", "J'ai ton camp. Il y a surtout des coussins."], ["ia", "Ne touche pas aux figues."]] },
  { pour: "io", quand: "soncamp", main: "plate", texte: [["ia", "Les coffres étaient vides, si tu veux tout savoir. Je ne laisse jamais rien à personne."]] },
  { pour: "ia", quand: "soncamp", main: "poing", texte: [["ia", "Tes tentes étaient parfaitement alignées. Ça brûle très bien, en ligne."]] },
  // Dans la mêlée
  { pour: "io", quand: "choc", main: "poing", film: true, texte: [["ia", "Voilà. Enfin du bruit."]] },
  { pour: "ia", quand: "choc", main: "poing", film: true, texte: [["io", "Contact."]] },
  { pour: "io", quand: "melee", main: "plate", texte: [["ia", "Lequel tu regardes ?"], ["io", "Le troisième, à gauche. Il baisse son bouclier depuis le début."], ["ia", "Tu ne l'as pas prévenu."], ["io", "C'est un des tiens."]] },
  { pour: "ia", quand: "melee", main: "plate", texte: [["ia", "Tu t'attaches à eux, avoue."], ["io", "J'observe."], ["ia", "Tu observes les dents serrées."]] },
  { pour: "io", quand: "fatigue", main: "plate", texte: [["ia", "Les miens ont bu ce matin, j'y ai veillé. Ce sont les petites attentions qui tuent."]] },
  { pour: "ia", quand: "fatigue", main: "pointe", texte: [["io", "Ils sont à bout. Tu les fais courir parce que c'est joli."]] },
  { pour: "io", quand: "rallie", main: "plate", texte: [["ia", "Ils reviennent vers toi. Tout le monde revient vers toi, c'est agaçant."]] },
  { pour: "ia", quand: "rallie", main: "plate", texte: [["ia", "Je les ai rappelés par leur nom."], ["io", "Tous ?"], ["ia", "Les trois qui comptent. Les autres suivent."]] },
  // Le cours de la bataille
  { pour: "io", quand: "longue", main: "plate", texte: [["ia", "Ça dure depuis combien de temps ?"], ["io", "Depuis Sparte."], ["ia", "Je parlais de la bataille."], ["io", "Moi aussi."]] },
  { pour: "ia", quand: "longue", main: "plate", texte: [["io", "Tu veux arrêter ?"], ["ia", "Tu arrêterais, toi ?"], ["io", "Si tu le demandais."], ["ia", "Alors je ne demanderai pas."]] },
  { pour: "io", quand: "jeperds", main: "plate", texte: [["ia", "Tu as le droit de perdre. Je ne le dirai à personne. Enfin, à presque personne."]] },
  { pour: "ia", quand: "jeperds", main: "pointe", texte: [["io", "Il te reste deux lignes et ton orgueil. Garde les lignes."]] },
  { pour: "ia", quand: "jeperds", main: "plate", texte: [["io", "Tu peux t'arrêter là."], ["ia", "Et te laisser avec ce calme insupportable ? Continue."]] },
  { pour: "io", quand: "jegagne", main: "pointe", texte: [["ia", "Ne souris pas."], ["io", "Je ne souris pas."], ["ia", "Ton œil gauche sourit."]] },
  { pour: "ia", quand: "jegagne", main: "poing", texte: [["ia", "Dis-le."], ["io", "Tu gagnes."], ["ia", "Avec un peu plus d'entrain."], ["io", "Tu gagnes encore."]] },
];

/** Avant un duel. */
export const DUELS_INTIMES = [
  { pour: "io", texte: [["ia", "Je t'ai laissé la bonne armée."], ["io", "Pourquoi ?"], ["ia", "Pour que tu n'aies aucune excuse."]] },
  { pour: "io", texte: [["ia", "Ils t'aiment, tes hommes ?"], ["io", "Ils me suivent."], ["ia", "Ce n'est pas la même chose. Les miens croient que si. C'est tout l'intérêt."]] },
  { pour: "io", texte: [["ia", "Pour me battre, tu commencerais par où ?"], ["io", "Par ce que tu ne dis pas."], ["ia", "Alors on y sera encore demain."]] },
  { pour: "ia", texte: [["ia", "Tu me laisseras gagner, un jour ?"], ["io", "Tu le verrais tout de suite."], ["ia", "Essaie quand même. Je ferai semblant de ne rien voir."]] },
  { pour: "ia", texte: [["ia", "On dit que je tisse et que tu tranches."], ["io", "On dit beaucoup de choses."], ["ia", "C'est moi qui les fais dire."]] },
  { pour: "ia", texte: [["io", "Assieds-toi. Tes hommes sont déjà debout."], ["ia", "Toujours un mot tendre."]] },
];

/** Après un duel : `victoire` et `defaite` du joueur. */
export const FINS_INTIMES = {
  victoire: [
    { pour: "io", texte: [["ia", "Tu as gagné sans élever la voix. C'est vexant."], ["io", "La prochaine fois, je peux crier."], ["ia", "Surtout pas."]] },
    { pour: "io", texte: [["ia", "Refais-la-moi."], ["io", "Tu as perdu à ton troisième ordre."], ["ia", "Je sais où j'ai perdu. Je veux la revoir, c'est tout."]] },
    { pour: "ia", texte: [["ia", "Regarde-moi ce champ. On dirait que j'ai fait le ménage."], ["io", "Il y en a qui bougent encore."], ["ia", "Je n'ai pas dit que j'avais fini."]] },
    { pour: "ia", texte: [["io", "Tu as gagné."], ["ia", "Et qu'est-ce que je gagne ?"], ["io", "Le droit de choisir la prochaine carte."], ["ia", "Tu appelles ça un prix. Soit."]] },
  ],
  defaite: [
    { pour: "io", texte: [["ia", "Tu regardes encore la carte."], ["io", "Je cherche où je t'ai perdue de vue."], ["ia", "Quand j'ai commencé à te parler."]] },
    { pour: "io", texte: [["ia", "Viens. Ces morts-là ne t'en voudront pas, ils n'ont jamais vécu."], ["io", "Ils avaient l'air d'y croire."]] },
    { pour: "ia", texte: [["ia", "Tu aurais pu faire durer."], ["io", "Ils souffraient."], ["ia", "Ils n'existent pas, Io."], ["io", "Alors ça ne coûtait rien d'aller vite."]] },
    { pour: "ia", texte: [["io", "Tu voulais les deux ailes. Une seule suffisait."], ["ia", "Je voulais le centre aussi."]] },
  ],
};
