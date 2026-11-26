# cloud-todo

## Run locally
1. Install Node.js LTS.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local` and enter your Firebase web-app configuration.
4. In Firebase Console create a project, add a Web App, enable **Authentication > Email/Password**, and create **Cloud Firestore**.
5. Run `npm run dev` and open the local URL shown by Vite.
6. For production run `npm run build`; deploy the `dist` folder using Firebase Hosting or another static host.

Never publish service-account keys or admin credentials in frontend code. Configure Firestore security rules before using real accounts.
