import { Hash, Inbox, Send, Sparkles, UserPlus, Users, type LucideIcon } from "lucide-react-native";

type StepTone = "primary" | "warm" | "danger";

export type OnboardingStep = {
  title: string;
  body: string;
  hint: string;
  location: string;
  icon: LucideIcon;
  tone: StepTone;
  previewLabel: string;
  previewTitle: string;
  previewCaption: string;
  showsPublicTag?: boolean;
  captionIsPlace?: boolean;
};

export const onboardingSteps: readonly OnboardingStep[] = [
  {
    title: "Moins de messages.\nPlus de moments.",
    body: "Un café, un verre, un match ? Mates te permet de proposer un rendez-vous pour aujourd’hui et de voir qui te rejoint.",
    hint: "Un lieu + une heure + tes amis. C’est tout.",
    location: "Bienvenue dans Mates",
    icon: Sparkles,
    tone: "warm",
    previewLabel: "Le plan est simple",
    previewTitle: "Un café avec tes amis",
    previewCaption: "Un lieu. Une heure. On y va.",
    captionIsPlace: true
  },
  {
    title: "Ton identifiant,\nton point de rencontre.",
    body: "Chaque compte a un identifiant unique. Partage le tien avec tes amis pour qu’ils puissent te retrouver, même si vous avez le même pseudo.",
    hint: "Tu retrouveras toujours ton identifiant dans Profil.",
    location: "Bouton Profil en haut de l’écran",
    icon: Hash,
    tone: "primary",
    previewLabel: "Ton identifiant public",
    previewTitle: "",
    previewCaption: "",
    showsPublicTag: true
  },
  {
    title: "Commence\npar ton crew.",
    body: "Dans Amis, appuie sur Ajouter un ami. Saisis son identifiant complet, puis envoie la demande. Vous pourrez vous inviter dès qu’il l’aura acceptée.",
    hint: "Tes demandes reçues et en attente sont dans Amis.",
    location: "Amis → Ajouter un ami",
    icon: UserPlus,
    tone: "warm",
    previewLabel: "Exemple",
    previewTitle: "lea#1234",
    previewCaption: "Demande envoyée → Acceptée"
  },
  {
    title: "Les bonnes personnes,\ndans le bon groupe.",
    body: "Dans Amis, ouvre Mes groupes, donne un nom à ton groupe et sélectionne au moins un ami. Retrouve-le ensuite dans Qui invites-tu ? pour sélectionner ses membres.",
    hint: "Tu peux modifier les membres en ouvrant le groupe.",
    location: "Amis → Mes groupes",
    icon: Users,
    tone: "primary",
    previewLabel: "Exemple",
    previewTitle: "Le crew du vendredi",
    previewCaption: "Tes amis, réunis"
  },
  {
    title: "Lance le plan.\nOn se retrouve là-bas.",
    body: "Dans Proposer, choisis un lieu et une heure aujourd’hui. Ouvre Qui invites-tu ?, coche tes amis ou choisis un groupe, puis valide. Tous mes amis reste un choix explicite. Vérifie les noms avant d’envoyer.",
    hint: "Glisse le capot vers la droite, puis maintiens le bouton 1,15 seconde pour inviter tes amis.",
    location: "Proposer → Invités → Valider",
    icon: Send,
    tone: "danger",
    previewLabel: "Exemple",
    previewTitle: "Un café · Aujourd’hui, 18:30",
    previewCaption: "Invités : le crew du vendredi",
    captionIsPlace: true
  },
  {
    title: "Un oui, un non.\nEt tout le monde sait.",
    body: "Dans Sorties, À répondre affiche les invitations qui attendent ta réponse. Tu peux accepter, refuser ou préciser ton retard. Organisées te permet de suivre tes propres rendez-vous.",
    hint: "Tu es prêt. Le prochain bon moment commence avec toi.",
    location: "Sorties → À répondre / Organisées",
    icon: Inbox,
    tone: "warm",
    previewLabel: "Exemple",
    previewTitle: "Léa vient · Sam a 10 min de retard",
    previewCaption: "Les réponses sont au même endroit"
  }
];
