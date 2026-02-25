import { Roles } from '@backend-shared/models/user/user.model';
import * as bcrypt from 'bcrypt';

/**
 * Factory pour générer des données d'utilisateurs réalistes
 */
export class UserFactory {
    private static readonly DEFAULT_PASSWORD = 'password123';

    /**
     * Hash du mot de passe par défaut (caché pour éviter de le recalculer)
     */
    private static hashedPassword: string | null = null;

    /**
     * Prénoms français communs
     */
    private static readonly FIRST_NAMES = [
        'Jean', 'Marie', 'Pierre', 'Sophie', 'Michel', 'Julie', 'Philippe', 'Isabelle',
        'François', 'Catherine', 'Antoine', 'Anne', 'Laurent', 'Christine', 'Nicolas', 'Valérie',
        'Olivier', 'Sandrine', 'David', 'Nathalie', 'Thomas', 'Céline', 'Sébastien', 'Émilie',
        'Fabien', 'Stéphanie', 'Julien', 'Caroline', 'Vincent', 'Amélie', 'Mathieu', 'Camille',
    ];

    /**
     * Noms de famille français communs
     */
    private static readonly LAST_NAMES = [
        'Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois',
        'Moreau', 'Laurent', 'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Roux', 'David',
        'Bertrand', 'Morel', 'Fournier', 'Girard', 'Bonnet', 'Dupont', 'Lambert', 'Fontaine',
        'Rousseau', 'Vincent', 'Muller', 'Lefevre', 'Faure', 'Andre', 'Mercier', 'Blanc',
    ];

    /**
     * Domaines email communs
     */
    private static readonly EMAIL_DOMAINS = [
        'gmail.com', 'yahoo.fr', 'hotmail.com', 'outlook.fr', 'laposte.net',
        'free.fr', 'orange.fr', 'sfr.fr', 'wanadoo.fr',
    ];

    /**
     * Génère un mot de passe hashé
     */
    private static async getHashedPassword(): Promise<string> {
        if (!this.hashedPassword) {
            this.hashedPassword = await bcrypt.hash(this.DEFAULT_PASSWORD, 10);
        }
        return this.hashedPassword;
    }

    /**
     * Génère un prénom aléatoire
     */
    static getRandomFirstName(): string {
        return this.FIRST_NAMES[Math.floor(Math.random() * this.FIRST_NAMES.length)];
    }

    /**
     * Génère un nom de famille aléatoire
     */
    static getRandomLastName(): string {
        return this.LAST_NAMES[Math.floor(Math.random() * this.LAST_NAMES.length)];
    }

    /**
     * Génère un email aléatoire basé sur un prénom et nom
     */
    static generateEmail(firstName?: string, lastName?: string): string {
        const first = firstName || this.getRandomFirstName().toLowerCase();
        const last = lastName || this.getRandomLastName().toLowerCase();
        const domain = this.EMAIL_DOMAINS[Math.floor(Math.random() * this.EMAIL_DOMAINS.length)];
        const number = Math.floor(Math.random() * 1000);

        // Formats variés pour plus de réalisme
        const formats = [
            `${first}.${last}${number}@${domain}`,
            `${first}${last}${number}@${domain}`,
            `${first}_${last}@${domain}`,
            `${first.charAt(0)}.${last}${number}@${domain}`,
        ];

        return formats[Math.floor(Math.random() * formats.length)];
    }

    /**
     * Crée un utilisateur avec des données réalistes
     */
    static async create(overrides: Partial<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> = {}): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> {
        const firstName = overrides.firstName || this.getRandomFirstName();
        const lastName = overrides.lastName || this.getRandomLastName();
        const email = overrides.email || this.generateEmail(firstName, lastName);
        const password = overrides.password || await this.getHashedPassword();
        const role = overrides.role || Roles.User;

        return {
            firstName,
            lastName,
            email,
            password,
            role,
        };
    }

    /**
     * Crée plusieurs utilisateurs
     */
    static async createMany(count: number, overrides: Partial<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> = {}): Promise<Array<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }>> {
        const users = [];
        const usedEmails = new Set<string>();

        for (let i = 0; i < count; i++) {
            let user;
            let attempts = 0;
            const maxAttempts = 100;

            // Éviter les doublons d'email
            do {
                user = await this.create(overrides);
                attempts++;
            } while (usedEmails.has(user.email) && attempts < maxAttempts);

            if (user && !usedEmails.has(user.email)) {
                usedEmails.add(user.email);
                users.push(user);
            }
        }

        return users;
    }

    /**
     * Crée des utilisateurs spécifiques (admin, superadmin, etc.)
     */
    static async createAdmin(): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> {
        return this.create({
            firstName: 'Admin',
            lastName: 'System',
            email: 'admin@example.com',
            role: Roles.Admin,
        });
    }

    static async createSuperAdmin(): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> {
        return this.create({
            firstName: 'Super',
            lastName: 'Admin',
            email: 'superadmin@example.com',
            role: Roles.Superadmin,
        });
    }

    static async createTestUser(): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: Roles;
    }> {
        return this.create({
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            role: Roles.User,
        });
    }
}

