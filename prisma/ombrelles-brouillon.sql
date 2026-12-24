-- Annonce Les Ombrelles : créée en BROUILLON (published = false). À exécuter seulement après accord.
ALTER TABLE public."Property" ALTER COLUMN "pricePerMonth" DROP NOT NULL;
INSERT INTO public."Agency" (id,name,"contactEmail","leadEmail",phone,"commissionRate",verified,"updatedAt")
VALUES ('les-ombrelles','Les Ombrelles Appart’Hôtel','reservation@lesombrellesappart.bj','reservation@lesombrellesappart.bj','+229 01 55 81 81 81',0,false,now());
INSERT INTO public."Property" (id,"agencyId",title,description,type,location,address,latitude,longitude,area,bedrooms,bathrooms,amenities,"pricePerNight",published,"updatedAt")
VALUES ('ombrelles-t3','les-ombrelles','Appartement 2 chambres (T3) aux Ombrelles, Vedoko','Un appartement de 3 pièces (deux chambres et un salon), d''environ 65 m², pour 4 adultes au maximum, aux Ombrelles Appart''Hôtel, à Vedoko.

Pour dormir : deux chambres avec lit double ou trois places et climatisation.
Pour vivre : un salon avec canapé et fauteuils, une table à manger et une cuisine équipée.
Pour se détendre : une douche séparée, avec chauffe-eau.

L''électricité, l''eau, le Wi-Fi et le ménage sont compris dans le tarif. La réception est ouverte 24 h/24.

Les photos montrent des appartements de l''établissement : la décoration peut varier d''un logement à l''autre. Pour un long séjour, demandez à l''établissement ses conditions.','APARTMENT','Cotonou, Vedoko','Îlot 1505, parcelle H, rue 2521A, quartier Vedoko, Cotonou',6.37994,2.39844,65,2,1,ARRAY['Climatisation','Wi-Fi','Télévision','Cuisine équipée','Chauffe-eau','Douche séparée','Table à manger','Canapé et fauteuils','Lit double ou trois places','Plateau de courtoisie','Produits d’accueil'],60000,false,now());
INSERT INTO public."Photo" (id,"propertyId",url,"order") VALUES
('ombrelles-t3-0','ombrelles-t3','/ombrelles/chambre-orange.jpg',0),
('ombrelles-t3-1','ombrelles-t3','/ombrelles/salon.jpg',1),
('ombrelles-t3-2','ombrelles-t3','/ombrelles/chambre-bleue.jpg',2),
('ombrelles-t3-3','ombrelles-t3','/ombrelles/chambre-orange-2.jpg',3),
('ombrelles-t3-4','ombrelles-t3','/ombrelles/cuisine.jpg',4),
('ombrelles-t3-5','ombrelles-t3','/ombrelles/coin-repas.jpg',5),
('ombrelles-t3-6','ombrelles-t3','/ombrelles/rangements.jpg',6),
('ombrelles-t3-7','ombrelles-t3','/ombrelles/salle-de-bain.jpg',7);
