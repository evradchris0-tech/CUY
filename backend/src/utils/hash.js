import bcryptjs from 'bcryptjs';

// Fonction pour hacher un mot de passe
export const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcryptjs.hash(password, saltRounds);
};

// Fonction pour comparer un mot de passe avec un hash
export const comparePassword = async (password, hash) => {
  return await bcryptjs.compare(password, hash);
};

// Script pour hacher un mot de passe depuis la ligne de commande
if (process.argv[1].includes('hash.js')) {
  const password = process.argv[2];
  const saltRounds = 10;

  if (!password) {
    console.error('❌ Veuillez fournir un mot de passe à hasher.');
    console.error('Exemple : node hash.js "monMotDePasse"');
    process.exit(1);
  }

  try {
    const hash = await bcryptjs.hash(password, saltRounds);
    // Hash generated successfully
  } catch (err) {
    console.error('Erreur lors du hash:', err);
    process.exit(1);
  }
}
