# Smart Invitation - Frontend

Application web React pour la gestion complète de mariages et événements.

## 🚀 Technologies

- **React 18** + **Vite** : Framework et build tool
- **Supabase** : Backend (Auth, Database, Storage, RLS)
- **Tailwind CSS** : Styling
- **Framer Motion** : Animations
- **React Router** : Navigation
- **React Hook Form** + **Zod** : Formulaires et validation

## 📦 Installation

```bash
# Installer les dépendances
npm install

# Créer le fichier .env.local avec vos variables d'environnement
cp .env.example .env.local
```

## 🔑 Configuration

Éditez `.env.local` et ajoutez vos clés Supabase :

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_APP_URL=http://localhost:5173
```

## 🏃 Développement

```bash
# Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 🏗️ Build

```bash
# Build pour la production
npm run build

# Preview du build
npm run preview
```

## 📁 Structure du Projet

```
src/
├── components/      # Composants réutilisables
├── contexts/       # Context API (Auth, etc.)
├── hooks/          # Custom hooks
├── lib/            # Configuration Supabase
├── pages/          # Pages de l'application
├── routes/         # Configuration routing
├── services/       # Services API Supabase
├── styles/         # Styles globaux
└── utils/          # Utilitaires et helpers
```

## 🔐 Rôles Utilisateurs

- **super_admin** : Accès total à la plateforme
- **organizer** : Gestion de ses événements
- **protocol** : Service tables et menus
- **security** : Contrôle d'accès
- **guest** : Accès via token (pas de login)

## 📦 Buckets Supabase Storage

- `invitations-images` : Images des mariés
- `events-images` : Images de couverture
- `landing-assets` : Assets landing page
