# 🚀 Flick Journal Mobile - Setup Guide

## Project Scaffolded Successfully! ✅

Your React Native Expo app has been fully scaffolded with:
- ✅ File-based routing with `expo-router`
- ✅ Firebase Auth & Firestore integration
- ✅ All screens implemented (Auth, Dashboard, Add Movie, etc.)
- ✅ NativeWind Tailwind styling
- ✅ React Hook Form for forms
- ✅ React Query for data management

## ⚡ Next Steps

### 1. Install Dependencies
```bash
npm install
```

This will install:
- Expo SDK 51 with TypeScript support
- Firebase (Auth + Firestore)
- React Query, React Hook Form, NativeWind
- Expo Router and other essential libraries

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (or use existing)
3. In **Authentication** → Enable **Email/Password**
4. In **Firestore Database** → Create database → Production mode
5. Apply security rules from README.md
6. Copy your config to `.env` (Firebase Settings → Your apps)

### 3. Run the App

#### Development Server
```bash
npm start
```
Then:
- Press `i` for iOS simulator (macOS only)
- Press `a` for Android emulator
- Scan QR code with **Expo Go** app on your phone
- Press `w` for web preview

#### Direct Commands
```bash
npm run ios     # iOS simulator
npm run android # Android emulator
npm run web     # Web browser
```

## 📁 File Structure

```
flick-journal-mobile/
├── app/                     # Expo Router (file-based routing)
│   ├── _layout.tsx         # Root with providers
│   ├── index.tsx           # Landing page
│   ├── (auth)/             # Protected auth routes
│   ├── (app)/              # Protected app routes with tabs
│   └── movie/              # Dynamic movie detail route
├── components/             # Reusable UI components
├── context/                # React Context (Auth)
├── hooks/                  # Custom hooks (useMovies)
├── lib/                    # Firebase config
├── types/                  # TypeScript types
├── package.json            # Dependencies
├── app.json                # Expo config
├── tailwind.config.js      # Tailwind CSS config
├── babel.config.js         # Babel config
└── README.md               # Full documentation
```

## 🎯 Key Features Ready to Use

### Authentication
- Sign up / Sign in / Forgot password
- Email validation
- Firebase Auth error handling

### Movie Management
- Search OMDB API
- Add movies with ratings (1-5 stars)
- Write reviews
- Mark favorites
- Edit/delete entries

### Dashboard
- 4 stats cards (movies, avg rating, hours, favorites)
- Movie grid with pagination
- Pull-to-refresh
- Filter all/favorites

### Additional Screens
- **Recommendations**: Genre-based suggestions
- **Profile**: User stats and join date
- **Settings**: Email display, notification toggles (UI), sign out

## 🔐 Security

Your app is configured with:
- **Firebase Auth**: Secure password authentication
- **Firestore Rules**: User data isolation (users can only access their own movies)
- **Environment Variables**: Sensitive data in `.env` (not committed)

## 🎨 Styling

Built with **NativeWind v4** (Tailwind CSS for React Native):
- Dark theme with gold accents (#D4AF37)
- Responsive design
- Consistent component styling
- Minimal bundle size

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|------------|
| **Framework** | React Native + Expo SDK 51 |
| **Navigation** | Expo Router (file-based) |
| **Styling** | NativeWind v4 + Tailwind |
| **Backend** | Firebase (Auth + Firestore) |
| **State** | React Query + Context |
| **Forms** | React Hook Form |
| **API** | OMDB (movie search) |

## 🐛 Troubleshooting

### Problem: "Cannot find module 'firebase'"
**Solution**: Run `npm install` to install all dependencies

### Problem: ".env file not loading"
**Solution**: Restart dev server with `npm start` after updating `.env`

### Problem: "Firestore permission denied"
**Solution**: Check Firestore security rules are applied and you're signed in

### Problem: "OMDB search not working"
**Solution**: Verify OMDB API key in `.env` is correct

## 📚 Useful Commands

```bash
npm start          # Start dev server
npm run ios        # Run on iOS
npm run android    # Run on Android
npm run web        # Run on web
npx expo prebuild  # Generate native code
npx expo submit    # Submit to app stores
```

## 🔗 Useful Links

- [Expo Documentation](https://docs.expo.dev)
- [Expo Router](https://docs.expo.dev/routing/introduction/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Query](https://tanstack.com/query/latest)
- [NativeWind](https://www.nativewind.dev)
- [OMDB API](https://www.omdbapi.com)

## 💡 Tips

1. **Hot Reload**: Press `r` in terminal to reload app
2. **Toggle DevMenu**: Shake device or press `Ctrl+M` (Android)
3. **Expo Go**: Test on physical device without building
4. **Testing**: Use Firestore emulator for local development

---

**Happy coding!** 🎬✨

For more details, see `README.md` and check inline code comments.
