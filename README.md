# Bibliothèque : API REST Laravel et interface Web

Application de gestion du catalogue d'une bibliothèque.

- `backend/` : API REST développée avec Laravel et MariaDB
- `frontend/` : interface Web en HTML, Bootstrap et JavaScript (fetch)

## Prérequis

- PHP 8.2 ou supérieur et Composer
- XAMPP (Apache et MariaDB) ou un serveur MariaDB équivalent
- Visual Studio Code avec l'extension Live Server
- Postman pour tester l'API

## Lancer le backend

1. Démarrer MariaDB (XAMPP) et créer une base de données nommée `bibliotheque` depuis phpMyAdmin.
2. Ouvrir un terminal dans le dossier `backend` puis exécuter :

```
composer install
copy .env.example .env
php artisan key:generate
```

3. Dans le fichier `.env`, renseigner la connexion à la base :

```
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bibliotheque
DB_USERNAME=root
DB_PASSWORD=
```

4. Créer les tables puis démarrer le serveur :

```
php artisan migrate
php artisan serve
```

L'API est disponible sur `http://127.0.0.1:8000/api/livres`.

## Lancer le frontend

Ouvrir le dossier `frontend` dans Visual Studio Code, faire un clic droit sur `index.html` puis choisir Open with Live Server. L'interface est servie sur `http://127.0.0.1:5500`, adresse autorisée par la configuration CORS du backend (`backend/config/cors.php`).

## Routes de l'API

| Méthode | URL | Description | Statut |
|---|---|---|---|
| GET | /api/livres | Liste des livres | 200 |
| GET | /api/livres/{id} | Détail d'un livre | 200, 404 |
| POST | /api/livres | Ajout d'un livre | 201, 422 |
| PUT | /api/livres/{id} | Modification complète | 200, 404, 422 |
| PATCH | /api/livres/{id} | Modification partielle | 200, 404, 422 |
| DELETE | /api/livres/{id} | Suppression | 204, 404 |

Toutes les requêtes doivent envoyer l'en-tête `Accept: application/json`. Les requêtes avec un corps JSON envoient aussi `Content-Type: application/json`.

## Organisation du backend

- `routes/api/livres.php` : déclaration des routes
- `app/Http/Controllers/Api/LivreController.php` : coordination de la requête et de la réponse HTTP
- `app/Services/LivreService.php` : traitements métier
- `app/Models/Livre.php` : accès aux données avec Eloquent
- `app/DTOs/Livre/` : objets de transport des données
- `app/Http/Requests/Livre/` : validation des données entrantes
- `app/Http/Resources/LivreResource.php` : format de la réponse JSON

Le fichier `.env` n'est pas versionné.
