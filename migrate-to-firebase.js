const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

// ─── DATA FROM YOUR SUPABASE BACKUP ────────────────────────────────────────

const SUPABASE_USERS = {
    "b995c47e-11a7-4885-8966-315e2c734322": {
        email: "ajaykpm0157@gmail.com",
        username: "Ajay R",
        google: false,
    },
    "c534fde8-8b62-4343-b38d-ab328ff92e07": {
        email: "sam2005550@gmail.com",
        username: "Sam Giftson",
        google: true,
        avatar:
            "https://lh3.googleusercontent.com/a/ACg8ocKuSbf_N2qaizzrcvV5XEKK2QREJrmZ-yGLl1VR4r6tFqGcbszy=s96-c",
    },
    "54a8aee1-269a-4d09-ab7b-29afe22310fe": {
        email: "abkeshan06@gmail.com",
        username: "Moreno",
        google: false,
    },
    "b4a54bc5-e0a9-4f0d-9934-f0e7f9339b8d": {
        email: "247suthan@gmail.com",
        username: "mad",
        google: false,
    },
    "1815cd82-1515-4c45-8be8-dadff62ff974": {
        email: "950323104038@gracecoe.org",
        username: "MADANA SUTHAN N",
        google: true,
    },
    "6ef44ab5-1773-4de3-8a4a-b12985be8eca": {
        email: "jonathlazar@gmail.com",
        username: "Lazar",
        google: false,
    },
    "e4aad45c-0000-0000-0000-000000000000": {
        email: "periyakaruppu777@gmail.com",
        username: "Periya Karuppu",
        google: true,
    },
    "c930c71a-0000-0000-0000-000000000000": {
        email: "abhishekjoygkp@gmail.com",
        username: "Abhishek Joy",
        google: true,
    },
    "76d37d98-2a85-4b7a-9157-718bb03632d3": {
        email: "favourenubuzor17@gmail.com",
        username: "Le favuer",
        google: false,
    },
    "6ade284d-614d-40ca-ad12-73b3da183c6e": {
        email: "rdharshini.official@gmail.com",
        username: "Dharshini R",
        google: true,
    },
    "90b975de-1dc4-41f9-908e-c0a9a2dd0cdc": {
        email: "madnarayanan@gmail.com",
        username: "Narayanan M",
        google: true,
    },
    "933b0142-8ded-43a7-b09c-e13825699db1": {
        email: "tk8558810@gmail.com",
        username: "tiru",
        google: false,
    },
    "c848eb92-fdfd-40ca-af9e-9e0e888631c1": {
        email: "madanasuthan@gmail.com",
        username: "mad",
        google: true,
    },
};

const MOVIES = [
    {
        id: "e8ebbdd9-ed92-4f58-805f-cc199caff302",
        userId: "b4a54bc5-e0a9-4f0d-9934-f0e7f9339b8d",
        title: "Friends",
        year: 1994,
        poster:
            "https://m.media-amazon.com/images/M/MV5BOTU2YmM5ZjctOGVlMC00YTczLTljM2MtYjhlNGI5YWMyZjFkXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "Follows the personal and professional lives of six twenty to thirty year-old friends living in the Manhattan borough of New York City.",
        genre: "Comedy, Romance",
        runtime: 22,
        rating: 5,
        review: "this is not not a tv series Its is an emotion",
        isFavorite: true,
        createdAt: "2025-06-25T16:58:14.185325+00:00",
    },
    {
        id: "4c74fc9d-46f1-42fc-a889-8cc9995dd5c6",
        userId: "b4a54bc5-e0a9-4f0d-9934-f0e7f9339b8d",
        title: "Master",
        year: 2021,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMjFhM2JhM2MtYmMwNC00M2M1LWExMzUtOGI3MmQxNWRiZGI3XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "An alcoholic professor is sent to a juvenile school, where he clashes with a gangster who uses the school children for criminal activities.",
        genre: "Action, Crime, Drama",
        runtime: 179,
        rating: 4,
        review: "Fav",
        isFavorite: true,
        createdAt: "2025-06-25T17:02:04.610407+00:00",
    },
    {
        id: "3ea54b13-c858-47a2-abb5-bd2ecb70dae9",
        userId: "b4a54bc5-e0a9-4f0d-9934-f0e7f9339b8d",
        title: "True Romance",
        year: 1993,
        poster:
            "https://m.media-amazon.com/images/M/MV5BYzQ5OGMwMDAtMzcyOS00YTA4LWEwM2MtOTA1MDZjZGEyYmI1XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "In Detroit, a pop-culture enthusiast steals cocaine from his new wife's pimp and tries to sell it in Hollywood, prompting the mobsters who own the drugs to pursue the couple.",
        genre: "Crime, Drama, Romance",
        runtime: 119,
        rating: 5,
        review: "best screenplay i ever watched",
        isFavorite: false,
        createdAt: "2025-06-25T17:36:58.670971+00:00",
    },
    {
        id: "959428b5-1da1-4c3e-95e5-05f0c6b1d76a",
        userId: "54a8aee1-269a-4d09-ab7b-29afe22310fe",
        title: "Avengers: Endgame",
        year: 2019,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMTc5MDE2ODcwNV5BMl5BanBnXkFtZTgwMzI2NzQ2NzM@._V1_SX300.jpg",
        plot: "After the devastating events of Avengers: Infinity War (2018), the universe is in ruins. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos' actions and restore balance to the universe.",
        genre: "Action, Adventure, Sci-Fi",
        runtime: 181,
        rating: 4,
        review:
            "It's the end of the beginning and the beginning of the end. Very good movie",
        isFavorite: false,
        createdAt: "2025-06-25T18:59:50.081859+00:00",
    },
    {
        id: "a8d762ed-bae6-4a75-be59-57997c687f28",
        userId: "b4a54bc5-e0a9-4f0d-9934-f0e7f9339b8d",
        title: "Nanban",
        year: 2012,
        poster:
            "https://m.media-amazon.com/images/M/MV5BNWY4YThjYzYtNWVhMC00YzZkLWI2ZDktYzAzYzIwNDM5ZjY3XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "10 years after leaving college, two best friends and their rival go on a search for their third friend, while finding out some truths along the way.",
        genre: "Comedy, Drama",
        runtime: 188,
        rating: 3,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-25T20:28:16.149151+00:00",
    },
    {
        id: "d4e2b63f-8617-40e7-bb62-ccefba950a5f",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Rogue One: A Star Wars Story",
        year: 2016,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMjEwMzMxODIzOV5BMl5BanBnXkFtZTgwNzg3OTAzMDI@._V1_SX300.jpg",
        plot: "In a time of conflict, a group of unlikely heroes band together on a mission to steal the plans to the Death Star, the Empire's ultimate weapon of destruction.",
        genre: "Action, Adventure, Sci-Fi",
        runtime: 133,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T04:57:02.657060+00:00",
    },
    {
        id: "55edeffe-0411-4b6c-932f-b0e017736b78",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Friends",
        year: 1994,
        poster:
            "https://m.media-amazon.com/images/M/MV5BOTU2YmM5ZjctOGVlMC00YTczLTljM2MtYjhlNGI5YWMyZjFkXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "Follows the personal and professional lives of six twenty to thirty year-old friends living in the Manhattan borough of New York City.",
        genre: "Comedy, Romance",
        runtime: 22,
        rating: 5,
        review: null,
        isFavorite: true,
        createdAt: "2025-06-26T04:57:20.030397+00:00",
    },
    {
        id: "e3812dd3-5a75-49e7-acd3-7ac5e4fd053a",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "The Office",
        year: 2005,
        poster:
            "https://m.media-amazon.com/images/M/MV5BZjQwYzBlYzUtZjhhOS00ZDQ0LWE0NzAtYTk4MjgzZTNkZWEzXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A mockumentary on a group of typical office workers, where the workday consists of ego clashes, inappropriate behavior, tedium and romance.",
        genre: "Comedy",
        runtime: 22,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T04:57:44.375987+00:00",
    },
    {
        id: "ebe988f1-0f60-4f64-a6a3-6d47f8e34397",
        userId: "1815cd82-1515-4c45-8be8-dadff62ff974",
        title: "Anbe Sivam",
        year: 2003,
        poster:
            "https://m.media-amazon.com/images/M/MV5BYjY2NDNhOTItNjAwMi00ZjA0LTkzOGYtNWJkZmZiN2FlODU4XkEyXkFqcGdeQXVyMTEzNzg0Mjkx._V1_SX300.jpg",
        plot: "Two men, one young and arrogant, the other damaged - physically but not spiritually - by life, are thrown together by circumstances, and find that they are in some ways bound together by fate.",
        genre: "Adventure, Comedy, Drama",
        runtime: 160,
        rating: 5,
        review: null,
        isFavorite: true,
        createdAt: "2025-06-26T05:48:36.813322+00:00",
    },
    {
        id: "5199aabe-e0c0-4be1-b2a3-a32f1373e292",
        userId: "c534fde8-8b62-4343-b38d-ab328ff92e07",
        title: "Jujutsu Kaisen 0",
        year: 2021,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMzNhZTdmNDYtNTA0NC00MmNmLWIzYjUtNjg5NzNlYWQ0N2E5XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "The prequel to Jujutsu Kaisen (2020), where a high schooler gains control of an extremely powerful cursed spirit and gets enrolled in the Tokyo Prefectural Jujutsu High School by Jujutsu Sorcerers.",
        genre: "Animation, Action, Fantasy",
        runtime: 112,
        rating: 3,
        review: "Good movie but watch one or two time that enough",
        isFavorite: false,
        createdAt: "2025-06-26T05:59:08.136033+00:00",
    },
    {
        id: "d68d8bed-2480-4577-a967-9d3d53452575",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Mouna Ragam",
        year: 1986,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMTczZDI5YWMtMjViZS00YmM3LTg1MWEtMDBlNjI1YTgzZTQzXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "Divya, a woman grieving over the death of her lover, is convinced into an arranged marriage with Chandra Kumar. Over a year the couple attempt to adjust to each other's presence and live with each other.",
        genre: "Drama, Romance",
        runtime: 146,
        rating: 5,
        review: null,
        isFavorite: true,
        createdAt: "2025-06-26T06:15:13.712095+00:00",
    },
    {
        id: "6e2a6212-a655-48f9-beb1-4442ff505ffe",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "The Shining",
        year: 1980,
        poster:
            "https://m.media-amazon.com/images/M/MV5BNmM5ZThhY2ItOGRjOS00NzZiLWEwYTItNDgyMjFkOTgxMmRiXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A family heads to an isolated hotel for the winter, where a sinister presence influences the father into violence. At the same time, his psychic son sees horrifying forebodings from both the past and the future.",
        genre: "Drama, Horror",
        runtime: 146,
        rating: 5,
        review: null,
        isFavorite: true,
        createdAt: "2025-06-26T08:51:06.850881+00:00",
    },
    {
        id: "f52798bb-c590-49ec-905d-adcaf1b1fb04",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "The Fall Guy",
        year: 2024,
        poster:
            "https://m.media-amazon.com/images/M/MV5BM2U0MTJiYTItMjNiZS00MzU4LTkxYTAtYTU0ZGY1ODJhMjRhXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A stuntman, fresh off an almost career-ending accident, has to track down a missing movie star, solve a conspiracy and try to win back the love of his life while still doing his day job.",
        genre: "Action, Comedy, Drama",
        runtime: 126,
        rating: 5,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T08:54:01.990124+00:00",
    },
    {
        id: "5d0f4730-8db7-418f-ae6b-5fd40274da00",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Deep Water",
        year: 2022,
        poster:
            "https://m.media-amazon.com/images/M/MV5BZWNkNGUyZDMtNTk5Ni00NzQ1LTkyNTYtZmY4ZWY5ZjM5NmZmXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A well-to-do husband who allows his wife to have affairs in order to avoid a divorce becomes a prime suspect in the disappearance of her lovers.",
        genre: "Crime, Drama, Mystery",
        runtime: 115,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T11:47:44.404769+00:00",
    },
    {
        id: "57c4500b-8994-4a20-be4a-558c40750186",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Padakkalam",
        year: 2025,
        poster:
            "https://m.media-amazon.com/images/M/MV5BOTVkNjYwNjUtNzMyNC00NGJmLThiN2EtOWI1YTcyMGViZmNhXkEyXkFqcGc@._V1_SX300.jpg",
        plot: null,
        genre: null,
        runtime: null,
        rating: 3,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T11:48:17.348971+00:00",
    },
    {
        id: "f32b1cc6-c495-439f-a810-8dd3756f7c4c",
        userId: "6ef44ab5-1773-4de3-8a4a-b12985be8eca",
        title: "The Avengers",
        year: 2012,
        poster:
            "https://m.media-amazon.com/images/M/MV5BNGE0YTVjNzUtNzJjOS00NGNlLTgxMzctZTY4YTE1Y2Y1ZTU4XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "Earth's mightiest heroes must come together and learn to fight as a team if they are going to stop the mischievous Loki and his alien army from enslaving humanity.",
        genre: "Action, Sci-Fi",
        runtime: 143,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T14:02:37.661386+00:00",
    },
    {
        id: "2a49c6f3-783c-4466-8dde-82e18d7c156b",
        userId: "90b975de-1dc4-41f9-908e-c0a9a2dd0cdc",
        title: "Viduthalai Part 2",
        year: 2024,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMGM4ZDZlMDctYTkwNS00YTc1LWExODgtMjhkZDk0ZGQyNzZjXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "An unassuming school teacher faces extreme circumstances, forcing him to take up arms and lead a fiery rebellion against oppression, becoming an unlikely leader.",
        genre: "Action, Crime, Drama",
        runtime: 170,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T17:26:49.164707+00:00",
    },
    {
        id: "6a2d3c67-94d6-44c6-8c7d-f2de8023ca0f",
        userId: "90b975de-1dc4-41f9-908e-c0a9a2dd0cdc",
        title: "Tourist Family",
        year: 2025,
        poster:
            "https://m.media-amazon.com/images/M/MV5BZGQ3YmVkZWYtNGZiNi00ZmY0LTgwMmMtYWViNzIxOTlmODIxXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A quirky Sri Lankan family seeking a fresh start in India transforms a disconnected neighborhood into a vibrant community with their infectious love and kindness.",
        genre: "Comedy, Drama",
        runtime: 150,
        rating: 5,
        review: null,
        isFavorite: false,
        createdAt: "2025-06-26T17:31:21.077341+00:00",
    },
    {
        id: "59740c1b-a76c-44e4-8180-68e17811f073",
        userId: "6ade284d-614d-40ca-ad12-73b3da183c6e",
        title: "Reign of Judges: Title of Liberty - Concept Short",
        year: 2018,
        poster:
            "https://m.media-amazon.com/images/M/MV5BYWM0MDI1ZmItZTYzNi00ZWVlLTg5MTctNzllNjY2ZTI3NDhhXkEyXkFqcGdeQXVyNDk5MjA2MQ@@._V1_SX300.jpg",
        plot: "73 BC pre-Columbian New World. A humble soldier rises unexpectedly as the protector of a young republic.",
        genre: "Short, Action",
        runtime: 14,
        rating: 1,
        review: "Hi",
        isFavorite: false,
        createdAt: "2025-06-28T21:42:59.977575+00:00",
    },
    {
        id: "9f34a585-2c49-4155-b8a4-9e7f341408a2",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "The Conjuring",
        year: 2013,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMTM3NjA1NDMyMV5BMl5BanBnXkFtZTcwMDQzNDMzOQ@@._V1_SX300.jpg",
        plot: "Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence in their farmhouse.",
        genre: "Horror, Mystery, Thriller",
        runtime: 112,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-07-02T05:00:09.252089+00:00",
    },
    {
        id: "95f4fe49-4a68-4b18-a01b-07735dcc7e17",
        userId: "76d37d98-2a85-4b7a-9157-718bb03632d3",
        title: "The Batman",
        year: 2022,
        poster:
            "https://m.media-amazon.com/images/M/MV5BMmU5NGJlMzAtMGNmOC00YjJjLTgyMzUtNjAyYmE4Njg5YWMyXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "When a sadistic serial killer begins murdering key political figures in Gotham, the Batman is forced to investigate the city's hidden corruption and question his family's involvement.",
        genre: "Action, Crime, Drama",
        runtime: 176,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-07-09T13:02:06.906577+00:00",
    },
    {
        id: "52ac7956-590f-4162-92b2-2ff1e3b0ff9b",
        userId: "76d37d98-2a85-4b7a-9157-718bb03632d3",
        title: "Transformers: Rise of the Beasts",
        year: 2023,
        poster:
            "https://m.media-amazon.com/images/M/MV5BZTVkZWY5MmItYjY3OS00OWY3LTg2NWEtOWE1NmQ4NGMwZGNlXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "During the '90s, a new faction of Transformers - the Maximals - join the Autobots as allies in the battle for Earth.",
        genre: "Action, Adventure, Sci-Fi",
        runtime: 127,
        rating: 4,
        review: null,
        isFavorite: false,
        createdAt: "2025-07-09T13:02:59.776392+00:00",
    },
    {
        id: "a261bcdc-3166-41e7-97e4-c397c565e97b",
        userId: "c848eb92-fdfd-40ca-af9e-9e0e888631c1",
        title: "Madras Matinee",
        year: 2025,
        poster:
            "https://m.media-amazon.com/images/M/MV5BYmUwODM3MWItNGNjNS00ZDdiLTg5ZTItMzYwODMyMTQ2YTE5XkEyXkFqcGc@._V1_SX300.jpg",
        plot: "An aging sci-fi writer is challenged by his caretaker to write about the common man. Reluctantly, he begins the story of Kannan, a TukTuk driver, and his family.",
        genre: "Drama",
        runtime: 135,
        rating: 5,
        review: null,
        isFavorite: true,
        createdAt: "2025-07-20T06:09:52.474442+00:00",
    },
    {
        id: "b5821ae6-347a-41bd-a659-af563cf97724",
        userId: "933b0142-8ded-43a7-b09c-e13825699db1",
        title: "Tourist Family",
        year: 2025,
        poster:
            "https://m.media-amazon.com/images/M/MV5BZGQ3YmVkZWYtNGZiNi00ZmY0LTgwMmMtYWViNzIxOTlmODIxXkEyXkFqcGc@._V1_SX300.jpg",
        plot: "A quirky Sri Lankan family seeking a fresh start in India transforms a disconnected neighborhood into a vibrant community with their infectious love and kindness.",
        genre: "Comedy, Drama",
        runtime: 150,
        rating: 4,
        review: "goodmovie",
        isFavorite: false,
        createdAt: "2025-09-08T06:36:16.823158+00:00",
    },
];

// ─── MIGRATION ──────────────────────────────────────────────────────────────

async function migrateUsers() {
    console.log("\n📦 Creating Firebase Auth accounts...");
    const uidMap = {}; // supabaseUid → firebaseUid

    for (const [supabaseUid, user] of Object.entries(SUPABASE_USERS)) {
        try {
            // Check if already exists
            let fbUser;
            try {
                fbUser = await auth.getUserByEmail(user.email);
                console.log(`  ✓ Already exists: ${user.email}`);
            } catch {
                // Create new user
                fbUser = await auth.createUser({
                    email: user.email,
                    displayName: user.username,
                    photoURL: user.avatar || undefined,
                    // NOTE: We cannot migrate hashed passwords from Supabase (bcrypt) to Firebase.
                    // Users with email/password login will need to use "Forgot Password" to set a new one.
                    // Google-linked users can just sign in with Google as normal.
                });
                console.log(`  ✅ Created: ${user.email} (${user.google ? "Google user" : "email user — needs password reset"})`);
            }
            uidMap[supabaseUid] = fbUser.uid;
        } catch (err) {
            console.error(`  ❌ Failed for ${user.email}:`, err.message);
            uidMap[supabaseUid] = null;
        }
    }

    return uidMap;
}

async function migrateMovies(uidMap) {
    console.log("\n🎬 Importing movies into Firestore...");
    let success = 0;
    let skipped = 0;

    for (const movie of MOVIES) {
        const firebaseUid = uidMap[movie.userId];
        if (!firebaseUid) {
            console.warn(`  ⚠️  Skipping "${movie.title}" — user not migrated`);
            skipped++;
            continue;
        }

        try {
            const moviesRef = db.collection("users").doc(firebaseUid).collection("movies");

            // Use old Supabase UUID as doc ID to keep things traceable
            await moviesRef.doc(movie.id).set({
                userId: firebaseUid,
                title: movie.title,
                year: movie.year,
                poster: movie.poster,
                plot: movie.plot,
                genre: movie.genre,
                runtime: movie.runtime,
                rating: movie.rating,
                review: movie.review,
                isFavorite: movie.isFavorite,
                createdAt: movie.createdAt,
                updatedAt: movie.createdAt,
            });

            console.log(`  ✅ "${movie.title}" → ${movie.userId.slice(0, 8)}...`);
            success++;
        } catch (err) {
            console.error(`  ❌ Failed "${movie.title}":`, err.message);
        }
    }

    console.log(`\n  Imported: ${success} movies, Skipped: ${skipped}`);
}

async function run() {
    console.log("🚀 Flick Journal — Supabase → Firebase Migration");
    console.log("=".repeat(50));
    console.log(`  Users to migrate: ${Object.keys(SUPABASE_USERS).length}`);
    console.log(`  Movies to import: ${MOVIES.length}`);

    const uidMap = await migrateUsers();
    await migrateMovies(uidMap);

    console.log("\n✅ Migration complete!");
    console.log("\n⚠️  IMPORTANT — Password reset required:");
    console.log("   Email/password users cannot have their passwords migrated");
    console.log("   (Supabase uses bcrypt, incompatible with Firebase).");
    console.log("   These users must reset their password on first login:");
    Object.entries(SUPABASE_USERS)
        .filter(([, u]) => !u.google)
        .forEach(([, u]) => console.log(`     • ${u.email}`));
    console.log("\n   Google users can sign in with Google immediately:");
    Object.entries(SUPABASE_USERS)
        .filter(([, u]) => u.google)
        .forEach(([, u]) => console.log(`     • ${u.email}`));

    process.exit(0);
}

run().catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
});