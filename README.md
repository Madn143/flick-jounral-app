# Flick Journal Mobile

A personal movie journaling app built with React Native, Expo, and Firebase. Track your movie-watching habits, rate films, write reviews, and get personalized recommendations.

## 🎯 Features

- **User Authentication**: Email/password signup and signin with Firebase Auth
- **Movie Search**: Search OMDB API for movies and add them to your journal
- **Personal Journal**: Store movie details including rating (1-5 stars), custom reviews, and favorite status
- **Dashboard**: View stats (movies watched, average rating, hours watched, favorites count)
- **Movie Details**: Edit ratings and reviews, delete entries
- **Recommendations**: Get personalized movie suggestions based on your favorite genres
- **Profile**: View your stats and member details
- **Settings**: Manage notifications (UI stub) and sign out

## 📋 Prerequisites

- Node.js 16+ and npm
- Expo CLI (`npm install -g expo-cli`)
- Firebase project (create one at [firebase.google.com](https://firebase.google.com))

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Email/Password** authentication:
   - Go to Authentication → Sign-in methods → Enable Email/Password
3. Create a Firestore database:
   - Go to Firestore Database → Create Database → Start in production mode
   - Apply these security rules:
   ```
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        match /users/{userId} {
          allow read: if request.auth != null;
          allow write: if request.auth != null && request.auth.uid == userId;
          
          match /movies/{movieId} {
            allow write: if request.auth != null && request.auth.uid == userId;
            allow read: if request.auth != null && (
              request.auth.uid == userId ||
              get(/databases/$(database)/documents/users/$(userId)).data.visibility == 'PUBLIC' ||
              get(/databases/$(database)/documents/users/$(userId)).data.visibility == 'PROTECTED'
            );
          }
        }
      }
    }
   ```

### 3. Set Environment Variables

Copy `.env.example` to `.env` and fill in your Firebase credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Firebase project details from Firebase Console → Project Settings:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_OMDB_API_KEY=e38636d9
```

## 🏃 Running the App

### iOS (macOS only)
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Web
```bash
npm run web
```

### Expo Go (Any platform)
```bash
npm start
```
Then scan the QR code with Expo Go on your mobile device.

## 📁 Project Structure

```
app/                          # Expo Router file-based routing
├── _layout.tsx               # Root layout with providers
├── index.tsx                 # Landing screen
├── (auth)/
│   ├── _layout.tsx
│   ├── sign-in.tsx
│   ├── sign-up.tsx
│   └── forgot-password.tsx
├── (app)/
│   ├── _layout.tsx           # Tab navigation
│   ├── dashboard.tsx
│   ├── add-movie.tsx
│   ├── recommendations.tsx
│   ├── profile.tsx
│   └── settings.tsx
└── movie/
    └── [id].tsx              # Dynamic route for movie detail

components/                   # Reusable components
├── MovieCard.tsx
├── StarRating.tsx
└── StatsCard.tsx

context/                      # React Context providers
└── AuthContext.tsx

hooks/                        # Custom React hooks
└── useMovies.ts

lib/                          # Library utilities
└── firebase.ts

types/                        # TypeScript types
└── index.ts
```

## 🔐 Security Rules

The app uses Firestore security rules to ensure users can only access their own data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
      
      match /movies/{movieId} {
        allow write: if request.auth != null && request.auth.uid == userId;
        allow read: if request.auth != null && (
          request.auth.uid == userId ||
          get(/databases/$(database)/documents/users/$(userId)).data.visibility == 'PUBLIC' ||
          get(/databases/$(database)/documents/users/$(userId)).data.visibility == 'PROTECTED'
        );
      }
    }
  }
}
```

## 🎨 Tech Stack

| Concern | Package |
|---|---|
| Framework | Expo SDK 51 |
| Navigation | `expo-router` |
| Styling | NativeWind v4 (Tailwind) |
| Auth | Firebase Auth |
| Database | Firebase Firestore |
| Data Fetching | `@tanstack/react-query` |
| Forms | `react-hook-form` |
| Images | `expo-image` |
| Icons | `@expo/vector-icons` |

## 📊 Data Model

Each user's movies are stored in Firestore at `users/{userId}/movies/{movieId}`:

```typescript
{
  id: string;              // Firestore doc ID
  userId: string;
  title: string;
  year: number | null;
  poster: string | null;
  plot: string | null;
  genre: string | null;
  runtime: number | null;  // in minutes
  rating: number | null;   // 1-5 stars
  review: string | null;
  isFavorite: boolean;
  createdAt: string;       // ISO string
  updatedAt: string;
}
```

## 🔗 OMDB API

The app uses the [OMDB API](https://www.omdbapi.com/) to search and fetch movie details.

**API Key**: `e38636d9` (included in `.env`)

**Endpoints**:
- Search: `https://www.omdbapi.com/?s={query}&apikey={key}`
- Detail: `https://www.omdbapi.com/?i={imdbID}&apikey={key}`

## 💡 Usage Tips

1. **Sign Up**: Create an account with your email and password
2. **Add Movies**: Tap the "+" tab to search and add movies to your journal
3. **Rate & Review**: Give movies a 1-5 star rating and write your thoughts
4. **Favorites**: Mark movies as favorites for quick access
5. **Track Stats**: View your progress on the Dashboard
6. **Get Recommendations**: The "For You" tab suggests movies based on your top genres

## 🚨 Common Issues

### Firebase Config Not Loading
- Ensure `.env` file exists and contains all required Firebase credentials
- Restart the dev server after updating `.env`

### Movies Not Syncing
- Check Firestore security rules are correctly applied
- Verify you're signed in with a valid Firebase account
- Check browser console for Firebase errors

### OMDB API Errors
- Verify the API key in `.env` is correct
- Check internet connection
- OMDB free tier has search limits

## 📝 License

This project is open source and available under the MIT License.

## 🙋 Support

For issues or questions, please check the [Expo documentation](https://docs.expo.dev) or [Firebase documentation](https://firebase.google.com/docs).
