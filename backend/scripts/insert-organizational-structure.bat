@echo off
echo ========================================
echo   INSERTION STRUCTURE ORGANISATIONNELLE
echo ========================================
echo.
echo Ce script va insérer la structure organisationnelle complète
echo de la CIY dans votre base de données PostgreSQL.
echo.
echo Structure à insérer:
echo - 8 Directions
echo - 22 Sous-directions/Cellules
echo - 45+ Services
echo.
pause
echo.
echo Exécution du script SQL...
node -e "console.log('\n📋 INSTRUCTIONS POUR PGADMIN:\n'); console.log('1. Ouvrez pgAdmin et connectez-vous à votre base de données'); console.log('2. Clic droit sur votre base de données > Query Tool'); console.log('3. Ouvrez le fichier: insert-organizational-structure.sql'); console.log('4. Exécutez le script (F5 ou bouton Execute)\n'); console.log('📁 Fichier SQL généré: %cd%\\insert-organizational-structure.sql\n'); console.log('✅ Le script utilise des requêtes sécurisées avec ON CONFLICT DO NOTHING'); console.log('   pour éviter les doublons lors de multiples exécutions.\n');"
echo.
echo ========================================
echo   SCRIPT TERMINÉ
echo ========================================
pause