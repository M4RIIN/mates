INSERT INTO establishments (name, address, latitude, longitude, country_code, listing_status, photo_url) VALUES
	('Le Comptoir des Ondes', '12 rue Oberkampf, 75011 Paris', 48.8649, 2.3797, 'FR', 'listed', 'https://picsum.photos/seed/comptoir-des-ondes/400/400'),
	('Brasserie du Canal', '34 quai de Valmy, 75010 Paris', 48.8721, 2.3643, 'FR', 'listed', 'https://picsum.photos/seed/brasserie-du-canal/400/400'),
	('Atelier Vinyle', '8 rue des Martyrs, 75009 Paris', 48.8794, 2.3407, 'FR', 'listed', 'https://picsum.photos/seed/atelier-vinyle/400/400'),
	('La Cave aux Lucioles', '5 rue Saint-Antoine, 75004 Paris', 48.8537, 2.3631, 'FR', 'listed', 'https://picsum.photos/seed/cave-aux-lucioles/400/400'),
	('Café des Pentes', '21 montée de la Grande Côte, 69001 Lyon', 45.7714, 4.8318, 'FR', 'listed', 'https://picsum.photos/seed/cafe-des-pentes/400/400'),
	('Le Bouchon Moderne', '17 rue Mercière, 69002 Lyon', 45.7632, 4.8330, 'FR', 'listed', 'https://picsum.photos/seed/bouchon-moderne/400/400'),
	('Les Halles du Rhône', '3 quai Saint-Vincent, 69001 Lyon', 45.7679, 4.8267, 'FR', 'listed', 'https://picsum.photos/seed/halles-du-rhone/400/400'),
	('Le Vieux Port Social Club', '9 quai de Rive Neuve, 13007 Marseille', 43.2937, 5.3737, 'FR', 'listed', 'https://picsum.photos/seed/vieux-port-social/400/400'),
	('Bar des Chartrons', '40 rue Notre-Dame, 33000 Bordeaux', 44.8512, -0.5712, 'FR', 'listed', 'https://picsum.photos/seed/bar-des-chartrons/400/400'),
	('La Péniche Lilloise', '2 quai du Wault, 59800 Lille', 50.6360, 3.0680, 'FR', 'listed', 'https://picsum.photos/seed/peniche-lilloise/400/400'),
	('Le Capitole Café', '6 place du Capitole, 31000 Toulouse', 43.6045, 1.4440, 'FR', 'listed', 'https://picsum.photos/seed/capitole-cafe/400/400'),
	('L''Île Flottante', '14 quai de la Fosse, 44000 Nantes', 47.2138, -1.5560, 'FR', 'listed', 'https://picsum.photos/seed/ile-flottante/400/400')
ON CONFLICT DO NOTHING;
--> statement-breakpoint
WITH parisian_today AS (
	SELECT date_trunc('day', now() AT TIME ZONE 'Europe/Paris') AS midnight
), demo(establishment_name, title, description, day_offset, slot_start, slot_end) AS (VALUES
	('Le Comptoir des Ondes', 'Soirée blind test', 'Équipes de quatre, playlist des années 2000 et un cocktail offert au gagnant.', 0, '19:00', '23:30'),
	('Le Comptoir des Ondes', 'Brunch jazz du dimanche', 'Quartet live, planches à partager et jus pressés minute.', 3, '11:00', '15:00'),
	('Brasserie du Canal', 'Happy hour au bord de l''eau', 'Pintes à moitié prix et terrasse chauffée le long du canal.', 0, '17:00', '21:00'),
	('Brasserie du Canal', 'Tournoi de babyfoot', 'Inscription sur place, finale à 22 h, lots à gagner.', 1, '18:30', '23:00'),
	('Atelier Vinyle', 'Soirée platines ouvertes', 'Apporte tes disques, une platine t''attend. Sélection libre.', 0, '20:00', '23:59'),
	('La Cave aux Lucioles', 'Dégustation de vins nature', 'Cinq vignerons, cinq verres, une planche de fromages.', 2, '18:00', '22:00'),
	('Café des Pentes', 'Concert acoustique', 'Duo guitare-voix dans la salle voûtée, entrée libre.', 0, '19:30', '22:30'),
	('Le Bouchon Moderne', 'Atelier cuisine lyonnaise', 'Quenelles et tarte aux pralines avec le chef, repas compris.', 1, '17:00', '20:30'),
	('Les Halles du Rhône', 'Marché nocturne', 'Producteurs locaux, street food et DJ set sur le quai.', 0, '18:00', '23:00'),
	('Le Vieux Port Social Club', 'Apéro coucher de soleil', 'Planches de la mer, rosé frais et musique douce face au port.', 0, '18:00', '22:00'),
	('Bar des Chartrons', 'Soirée jeux de société', 'Plus de 200 jeux à la carte et un animateur pour vous guider.', 0, '19:00', '23:59'),
	('La Péniche Lilloise', 'Quiz musical sur l''eau', 'Trois manches, des équipes mixtes et des gaufres à la fin.', 0, '19:30', '22:30'),
	('Le Capitole Café', 'Apéro stand-up', 'Cinq humoristes en rotation, deux verres offerts pour les premiers arrivés.', 0, '20:00', '23:00'),
	('L''Île Flottante', 'Dégustation de bières artisanales', 'Brasseurs invités, accords mets et bières, ambiance conviviale.', 1, '18:00', '22:00')
)
INSERT INTO establishment_events (establishment_id, title, description, starts_at, ends_at)
SELECT e.id, d.title, d.description,
	(p.midnight + make_interval(days => d.day_offset) + d.slot_start::time) AT TIME ZONE 'Europe/Paris',
	(p.midnight + make_interval(days => d.day_offset) + d.slot_end::time) AT TIME ZONE 'Europe/Paris'
FROM demo d
CROSS JOIN parisian_today p
JOIN establishments e ON e.name = d.establishment_name AND e.photo_url IS NOT NULL;
