BEGIN;

INSERT INTO establishments (name, address, latitude, longitude, country_code, listing_status, photo_url) VALUES
	('Arc de Triomphe et Champs-Élysées', 'Avenue des Champs-Élysées, 75008 Paris', 48.8738, 2.2950, 'FR', 'listed', 'https://picsum.photos/seed/champs-elysees/400/400'),
	('La Magie de Noël – Jardin des Tuileries', 'Jardin des Tuileries, 75001 Paris', 48.8635, 2.3275, 'FR', 'listed', 'https://picsum.photos/seed/magie-de-noel-tuileries/400/400'),
	('Le Sucre', '50 quai Rambaud, 69002 Lyon', 45.7410, 4.8161, 'FR', 'listed', 'https://picsum.photos/seed/le-sucre-lyon/400/400'),
	('Théâtre Comédie Odéon', '6 rue Grolée, 69002 Lyon', 45.7640, 4.8363, 'FR', 'listed', 'https://picsum.photos/seed/comedie-odeon-lyon/400/400'),
	('Halle aux Grains', 'Place Dupuy, 31000 Toulouse', 43.6017, 1.4565, 'FR', 'listed', 'https://picsum.photos/seed/halle-aux-grains/400/400'),
	('Improvidence', 'Rue Camille Godard, 33000 Bordeaux', 44.8467, -0.5757, 'FR', 'listed', 'https://picsum.photos/seed/improvidence-bordeaux/400/400'),
	('La Compagnie du Café-Théâtre', '13 rue des Carmélites, 44000 Nantes', 47.2196, -1.5513, 'FR', 'listed', 'https://picsum.photos/seed/compagnie-cafe-theatre/400/400')
ON CONFLICT DO NOTHING;

WITH public_events(establishment_name, title, description, starts_local, ends_local) AS (VALUES
	('Arc de Triomphe et Champs-Élysées', 'Réveillon sur les Champs-Élysées', 'Avenue ouverte au public dès 19 h, entrée gratuite sans réservation. Projections vidéo sur l''Arc de Triomphe à 23 h 50, compte à rebours à 23 h 59 puis feu d''artifice à minuit.', '2026-12-31 19:00', '2027-01-01 00:20'),
	('Le Sucre', 'Nuit du Nouvel An au Sucre', 'Réveillon sur le toit de la Confluence, de 22 h 30 jusqu''à 5 h du matin.', '2026-12-31 22:30', '2027-01-01 05:00'),
	('Théâtre Comédie Odéon', 'Spectacle du samedi soir à la Comédie Odéon', 'Soirée théâtre au cœur de la Presqu''île lyonnaise.', '2026-12-26 21:00', '2026-12-26 23:00'),
	('Halle aux Grains', 'Concert du Nouvel An', 'Concert de la Saint-Sylvestre à la Halle aux Grains, la grande salle de concert toulousaine.', '2026-12-31 20:00', '2026-12-31 22:00'),
	('Improvidence', 'Café-théâtre de la Saint-Sylvestre', 'Soirée café-théâtre pour finir l''année en riant au centre de Bordeaux.', '2026-12-31 21:30', '2026-12-31 23:30'),
	('La Compagnie du Café-Théâtre', 'Spectacle de réveillon', 'Spectacle de réveillon en début de soirée, avant de rejoindre les fêtes nantaises.', '2026-12-31 18:00', '2026-12-31 20:00')
), christmas_market_days(day) AS (
	SELECT generate_series('2026-12-26'::date, '2027-01-01'::date, interval '1 day')::date
), all_events AS (
	SELECT establishment_name, title, description, starts_local::timestamp AS starts_local, ends_local::timestamp AS ends_local
	FROM public_events
	UNION ALL
	SELECT 'La Magie de Noël – Jardin des Tuileries', 'Marché de Noël des Tuileries',
		'Chalets, grande roue et attractions foraines dans le jardin, tous les jours jusqu''au 3 janvier.',
		day + time '11:00', day + time '23:30'
	FROM christmas_market_days
)
INSERT INTO establishment_events (establishment_id, title, description, starts_at, ends_at)
SELECT e.id, a.title, a.description,
	a.starts_local AT TIME ZONE 'Europe/Paris',
	a.ends_local AT TIME ZONE 'Europe/Paris'
FROM all_events a
JOIN establishments e ON e.name = a.establishment_name
WHERE NOT EXISTS (
	SELECT 1 FROM establishment_events existing
	WHERE existing.establishment_id = e.id
		AND existing.title = a.title
		AND existing.starts_at = a.starts_local AT TIME ZONE 'Europe/Paris'
);

COMMIT;
