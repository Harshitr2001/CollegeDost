# College Dost

A web app where college students ask questions, answer each other and share notes and past papers,
inside their own college or with students all over India.

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Chakra UI](https://img.shields.io/badge/Chakra_UI-3-319795?logo=chakraui&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.19+-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)

![Home page](screenshots/home.png)

[Watch the demo on YouTube](https://www.youtube.com/watch?v=j77cHQUXqrM&t=47s). The video shows the first
version, so the design is different now.

## Features

- Sign up with your college and an avatar, verify your email, reset a forgotten password
- Ask questions with formatted text, a photo and hashtags
- Two feeds: one for all students, one only for your own college
- Like, dislike and answer questions, and delete your own questions and answers
- See the top hashtags of each feed and every question that uses one
- Share resources with your college: PDF, PowerPoint, Word or image files, or a link
- Search resources by name and people by name
- Visit profiles, follow students, and block someone to hide their questions and answers
- Report a question to the admins
- Admins review reported questions, delete questions and users, and add colleges

## Screenshots

| College feed | Resources |
| --- | --- |
| ![College feed](screenshots/college.png) | ![Resources](screenshots/resources.png) |

| Profile | Sign up |
| --- | --- |
| ![Profile](screenshots/profile.png) | ![Sign up](screenshots/signup.png) |

| Admin: reported questions | Admin: users |
| --- | --- |
| ![Reported questions](screenshots/admin-reports.png) | ![Users](screenshots/admin-users.png) |

| Home on a phone | Question on a phone |
| --- | --- |
| ![Home on a phone](screenshots/mobile-home.png) | ![Question on a phone](screenshots/mobile-question.png) |

## Tech stack

- **Web app:** React 19, Vite, Redux Toolkit, React Router, Chakra UI and the Tiptap editor
- **API:** Node.js, Express 5, Mongoose 9, JSON Web Tokens, Zod for validation, Multer for uploads
- **Services:** Gmail through Nodemailer for emails and Cloudinary for files. Both are optional locally.

## Run it locally

You need [Node.js](https://nodejs.org) 20.19 or newer and [MongoDB](https://www.mongodb.com/docs/manual/installation/)
running on its usual port, 27017. No other account is needed.

1. Get the code.

   ```bash
   git clone https://github.com/Harshitr2001/CollegeDost.git
   cd CollegeDost
   ```

2. Set up the API and fill the local database with demo data.

   ```bash
   cd backend
   npm install
   cp .env.example .env
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # paste as JWT_SECRET in .env
   npm run seed
   npm run dev
   ```

3. Start the web app in a second terminal, from the `CollegeDost` folder.

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open http://localhost:4182 and log in. The password of every demo account is `demo-pass-123`.

   | Email | Role |
   | --- | --- |
   | `kavya@collegedost.test` | Student at Nilkanthpur Institute of Technology |
   | `farah@collegedost.test` | Student at the same college, with followers and resources |
   | `nisha@collegedost.test` | Student at Suryanagar College of Engineering |
   | `admin@collegedost.test` | Admin |

Without email settings, verification and password links are printed in the API terminal. Without
Cloudinary settings, uploads are saved in `backend/uploads`.

`npm run seed` deletes what is in the local `collegedost` database and the uploads folder first. It refuses
to run outside development, on another database or with Cloudinary keys. All colleges and people in it are
invented.

## Environment variables

The API reads `backend/.env` and stops at startup with a clear message when a value is missing or wrong.

| Name | Needed | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Local | `development` for local work. Means `production` when missing |
| `PORT` | Optional | API port, 4181 by default |
| `DB_URL` | Always | MongoDB address |
| `JWT_SECRET` | Always | Signs login tokens, at least 32 characters |
| `FRONTEND_URL` | Always | Address of the web app, for email links and CORS |
| `SMTP_EMAIL`, `SMTP_PASSWORD` | Production | Gmail address and app password |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production | File storage |

The web app needs no settings locally. To host it on another domain than the API, build it with
`VITE_API_URL` set to the API address ending in `/api`. See `frontend/.env.example`.

## Project layout

```text
backend/
  src/routes/        addresses and the checks in front of them
  src/controllers/   what each request does
  src/services/      email, file storage, account and question removal
  src/models/        MongoDB collections
  src/middleware/    login, admin, feed, upload and validation checks, errors
  src/utils/         input schemas, HTML cleaning, tokens, response shapes
  seed/              demo data
  test/              automated tests
frontend/
  src/pages/         one file per screen, admin screens in admin/
  src/components/    shared parts, question parts in posts/
  src/store/         login session and the question list on screen
  src/api/           calls to the API
```

## Commands

| Command | In | What it does |
| --- | --- | --- |
| `npm run dev` | both | Starts with automatic reload |
| `npm start` | backend | Starts the API without reload |
| `npm run seed` | backend | Replaces the local data with demo data |
| `npm test` | backend | Runs the tests against a separate `collegedost_test` database |
| `npm run build` | frontend | Builds the web app into `frontend/dist` |
| `npm run lint` | both | Checks the code with ESLint |

The tests cover accounts, who may see and delete what, HTML cleaning, votes, uploads and admin rights.

## Make someone an admin

Admins are set in the database. In `mongosh`:

```js
use collegedost
db.users.updateOne({ email: 'someone@example.com' }, { $set: { isAdmin: true } })
```

## Known limits

- Questions, answers and profiles cannot be edited after they are saved.
- Students pick their college themselves. Nothing proves that they study there.
- Photos in a college feed have hard-to-guess addresses, but anyone who has the address can open them.
- Uploaded files are checked by type and size, not for viruses.
- Lists do not update on their own. Reload the page to see what others posted.
