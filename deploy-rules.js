const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const firestoreRules = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && (
        request.auth.uid == userId ||
        request.resource.data.diff(resource.data).affectedKeys().hasOnly(['followers'])
      );
      allow delete: if request.auth != null && request.auth.uid == userId;
      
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
`;

const storageRules = `
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
`;

async function deployRules() {
  try {
    const rules = admin.securityRules();
    console.log("🚀 Deploying Firestore security rules...");
    await rules.releaseFirestoreRulesetFromSource(firestoreRules);
    console.log("✅ Firestore rules deployed successfully!");

    console.log("🔍 Checking if Firebase Storage bucket is initialized...");
    const bucketName = "movie-journal-2117f.firebasestorage.app";
    const bucket = admin.storage().bucket(bucketName);
    
    let bucketExists = false;
    try {
      const [exists] = await bucket.exists();
      bucketExists = exists;
    } catch (e) {
      // If we don't have permission to check or it doesn't exist, we'll try appspot name
    }

    let finalBucket = bucketName;
    if (!bucketExists) {
      const fallbackBucketName = "movie-journal-2117f.appspot.com";
      const fallbackBucket = admin.storage().bucket(fallbackBucketName);
      try {
        const [exists] = await fallbackBucket.exists();
        if (exists) {
          bucketExists = true;
          finalBucket = fallbackBucketName;
        }
      } catch (e) {}
    }

    if (bucketExists) {
      console.log(`🚀 Deploying Storage security rules to bucket: ${finalBucket}...`);
      await rules.releaseStorageRulesetFromSource(storageRules, finalBucket);
      console.log("✅ Storage rules deployed successfully!");
    } else {
      console.log("\n⚠️  Firebase Storage has not been initialized for this project yet.");
      console.log("👉 Please go to the Firebase Console -> Storage and click 'Get Started' to enable it.");
      console.log("   Once Storage is enabled, re-run this script to deploy Storage security rules.\n");
    }
    process.exit(0);
  } catch (error) {
    console.error("❌ Error deploying rules:", error);
    process.exit(1);
  }
}

deployRules();
