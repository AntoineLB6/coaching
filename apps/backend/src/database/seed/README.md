# Système de Seed

Système professionnel de seeding de la base de données inspiré des meilleures pratiques des grandes entreprises.

## Architecture

Le système est organisé en plusieurs couches :

### 1. **Factories** (`factories/`)
Génèrent des données réalistes pour chaque modèle :
- `user.factory.ts` - Génère des utilisateurs avec données françaises réalistes
- `appointement.factory.ts` - Génère des rendez-vous avec dates, clients, etc.

### 2. **Seeders** (`seeders/`)
Implémentent la logique de seeding pour chaque modèle :
- `user.seeder.ts` - Seed les utilisateurs (admin, superadmin, test, et aléatoires)
- `appointement.seeder.ts` - Seed les rendez-vous (futurs et passés)

### 3. **Service Principal** (`services/seed.service.ts`)
Orchestre l'exécution des seeders :
- Gestion des dépendances entre seeders
- Résolution de l'ordre d'exécution (tri topologique)
- Logging détaillé
- Gestion des erreurs

### 4. **Commande CLI** (`commands/seed.command.ts`)
Interface en ligne de commande pour exécuter les seeds.

## Utilisation

### Commandes Nx

```bash
# Seed complet (sans supprimer les données existantes)
nx run backend:seed

# Seed avec suppression préalable des données
nx run backend:seed:drop

# Supprimer uniquement les données (sans seed)
nx run backend:seed:drop-only
```

### Commandes Directes

```bash
# Seed complet
TS_NODE_PROJECT=apps/backend/tsconfig.app.json node -r ts-node/register -r tsconfig-paths/register apps/backend/tsconfig.app.json apps/backend/src/database/seed/commands/seed.command.ts

# Seed avec suppression
TS_NODE_PROJECT=apps/backend/tsconfig.app.json node -r ts-node/register -r tsconfig-paths/register apps/backend/tsconfig.app.json apps/backend/src/database/seed/commands/seed.command.ts --drop

# Supprimer uniquement
TS_NODE_PROJECT=apps/backend/tsconfig.app.json node -r ts-node/register -r tsconfig-paths/register apps/backend/tsconfig.app.json apps/backend/src/database/seed/commands/seed.command.ts --drop-only

# Seed spécifique
TS_NODE_PROJECT=apps/backend/tsconfig.app.json node -r ts-node/register -r tsconfig-paths/register apps/backend/tsconfig.app.json apps/backend/src/database/seed/commands/seed.command.ts --seeders=UserSeeder

# Continuer même en cas d'erreur
TS_NODE_PROJECT=apps/backend/tsconfig.app.json node -r ts-node/register -r tsconfig-paths/register apps/backend/tsconfig.app.json apps/backend/src/database/seed/commands/seed.command.ts --continue
```

## Options de la Commande

- `--drop` : Supprime toutes les données avant de seed
- `--seeders` : Liste des seeders à exécuter (séparés par des virgules)
- `--continue` : Continue même en cas d'erreur
- `--drop-only` : Supprime uniquement les données sans seed

## Données Générées

### Utilisateurs
- **Admin** : `admin@example.com` / `password123`
- **Superadmin** : `superadmin@example.com` / `password123`
- **Test** : `test@example.com` / `password123`
- **20 utilisateurs aléatoires** avec prénoms/noms français réalistes

### Rendez-vous
- **15 rendez-vous futurs** (sur les 30 prochains jours)
- **10 rendez-vous passés** (pour l'historique)
- Clients avec noms, emails et téléphones français réalistes

## Ajouter un Nouveau Seeder

1. **Créer une Factory** (si nécessaire) :
```typescript
// factories/my-model.factory.ts
export class MyModelFactory {
    static create(overrides = {}) {
        return { /* données */ };
    }
}
```

2. **Créer un Seeder** :
```typescript
// seeders/my-model.seeder.ts
@Injectable()
export class MyModelSeeder implements ISeeder {
    readonly name = 'MyModelSeeder';
    readonly dependencies = ['UserSeeder']; // Dépendances

    constructor(private readonly myModelDao: MyModelDao) {}

    async seed(): Promise<void> {
        // Logique de seeding
    }

    async drop(): Promise<void> {
        // Logique de suppression
    }
}
```

3. **Enregistrer dans SeedModule** :
```typescript
// seed.module.ts
providers: [
    // ...
    MyModelSeeder,
],
```

4. **Enregistrer dans SeedService** :
```typescript
// services/seed.service.ts
constructor(
    // ...
    private readonly myModelSeeder: MyModelSeeder,
) {
    this.registerSeeder(this.myModelSeeder);
}
```

## Bonnes Pratiques

1. **Dépendances** : Déclarez toujours les dépendances (ex: `AppointementSeeder` dépend de `UserSeeder`)
2. **Idempotence** : Les seeders doivent être idempotents (peuvent être exécutés plusieurs fois)
3. **Production** : En production, ne supprimez jamais les utilisateurs système
4. **Données Réalistes** : Utilisez les factories pour générer des données réalistes
5. **Logging** : Utilisez le logger pour tracer l'exécution

## Sécurité

- Les mots de passe sont hashés avec bcrypt (10 rounds)
- En production, les utilisateurs système ne sont jamais supprimés
- Les données sensibles ne doivent jamais être hardcodées dans les seeders

