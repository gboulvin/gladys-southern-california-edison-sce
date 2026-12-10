# Southern California Edison

Suit dans Gladys le tarif horaire **TOU-D-PRIME** de SCE : prix actuel, période tarifaire et événements de pointe.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Southern California Edison** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Le calendrier est intégré (heure du Pacifique, tous les jours) : pointe de 16 h à 21 h, très creuses de 8 h à 16 h d'octobre à mai, creuses le reste du temps. SCE modifie souvent ses prix : saisissez vos propres prix ($/kWh) d'après votre grille tarifaire. Les prix par défaut sont approximatifs. Aucun compte SCE n'est nécessaire : l'intégration calcule seulement le calendrier. Réservée aux États-Unis (clients SCE).

## Utilisation

L'appareil **SCE TOU-D-PRIME** affiche le prix, la période (0 très creuses, 1 creuses, 2 pointe), un indicateur de pointe et les minutes avant la prochaine pointe. Le bouton **Afficher le tarif actuel** de la configuration permet de le vérifier.

## Scènes et tableaux de bord

- Déclencheurs **Début de la pointe** / **Fin de la pointe**, filtrables par saison, avec les variables `season` et `price`.
- Action de scène **Obtenir le tarif actuel** : sorties `price`, `period`, `is_peak`, `minutes_to_next_peak`.
- Widget **Tarif SCE** : prix, période, compte à rebours et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-southern-california-edison-sce/issues).
